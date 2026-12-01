/**
 * Phase 5A persistence — repository, backup interchange, anti-loss helpers.
 */

import { describe, expect, it, vi } from 'vitest'
import {
	BACKUP_FORMAT_ID,
	BACKUP_FORMAT_VERSION,
	CONFLICT_STRATEGY,
	MAX_BACKUP_BYTES,
	WORKSPACE_STORAGE_KEY,
	createBackupDocument,
	createLocalStorageAdapter,
	createMemoryStorage,
	createScheduleId,
	fingerprintWorkspace,
	formatRestorePatternLabel,
	isResolvedPresetLabel,
	parseBackupDocument,
	parsePersistedWorkspace,
	serializeBackupDocument,
	shouldApplyLoadResult,
	statusFromLoadResult,
	workspaceFromUiState,
} from '@/lib/shift-work/persistence'
import type { PersistedWorkspace } from '@/lib/shift-work/persistence'

function sampleWorkspace (
	overrides: Partial<PersistedWorkspace> = {},
): PersistedWorkspace {
	const base = workspaceFromUiState({
		scheduleId: 'sch_test_1',
		config: {
			presetId: '2-on-2-off',
			anchorDate: '2026-01-01',
			cycleOffset: 0,
			startTime: '08:00',
			durationHours: 12,
			timezone: 'UTC',
		},
		customDraft: null,
		nurseTemplateId: null,
		fifoTemplateId: null,
		overrides: {},
		preferences: { view: 'month', year: 2026, month: 1 },
	})
	return { ...base, ...overrides }
}

describe('Phase 5A persistence repository', () => {
	it('documents fail-closed conflict strategy without claiming CAS', () => {
		expect(CONFLICT_STRATEGY).toBe('fail_closed_banner')
	})

	it('round-trips save and reload through the memory adapter', async () => {
		const memory = createMemoryStorage()
		const storage = createLocalStorageAdapter(() => memory)
		const workspace = sampleWorkspace()

		const missing = await storage.loadWorkspace()
		expect(missing.status).toBe('missing')

		const saved = await storage.saveWorkspace(workspace, null)
		expect(saved.status).toBe('success')
		if (saved.status !== 'success') return

		const loaded = await storage.loadWorkspace()
		expect(loaded.status).toBe('valid')
		if (loaded.status !== 'valid') return
		expect(loaded.revision).toBe(saved.revision)
		expect(loaded.workspace.scheduleId).toBe('sch_test_1')
		expect(loaded.workspace.config.presetId).toBe('2-on-2-off')
	})

	it('persists custom cycles and assignment overrides', async () => {
		const memory = createMemoryStorage()
		const storage = createLocalStorageAdapter(() => memory)
		const workspace = sampleWorkspace({
			customDraft: {
				slots: [
					{
						uiId: 'slot-1',
						kind: 'day',
						shortName: 'Day',
						name: 'Day',
						startTime: '07:00',
						durationHours: 12,
						breakMinutes: 30,
						colorToken: 'day',
					},
					{
						uiId: 'slot-2',
						kind: 'off',
						shortName: 'Off',
						name: 'Off',
						startTime: '08:00',
						durationHours: 0,
						breakMinutes: 0,
						colorToken: 'off',
					},
				],
				basedOnPresetId: '2-on-2-off',
			},
			overrides: {
				'2026-01-05': {
					assignmentDate: '2026-01-05',
					kind: 'cancel',
				},
			},
		})

		const saved = await storage.saveWorkspace(workspace, null)
		expect(saved.status).toBe('success')
		const loaded = await storage.loadWorkspace()
		expect(loaded.status).toBe('valid')
		if (loaded.status !== 'valid') return
		expect(loaded.workspace.customDraft?.slots).toHaveLength(2)
		expect(loaded.workspace.overrides['2026-01-05']?.kind).toBe('cancel')
	})

	it('reports revision_conflict when expected revision mismatches', async () => {
		const memory = createMemoryStorage()
		const storage = createLocalStorageAdapter(() => memory)
		const workspace = sampleWorkspace()
		const first = await storage.saveWorkspace(workspace, null)
		expect(first.status).toBe('success')

		const conflict = await storage.saveWorkspace(
			sampleWorkspace({ scheduleId: 'sch_other' }),
			0,
		)
		expect(conflict.status).toBe('revision_conflict')
		if (conflict.status !== 'revision_conflict') return
		expect(conflict.currentRevision).toBe(1)

		const stillFirst = await storage.loadWorkspace()
		expect(stillFirst.status).toBe('valid')
		if (stillFirst.status !== 'valid') return
		expect(stillFirst.workspace.scheduleId).toBe('sch_test_1')
	})

	it('preserves corrupt payloads and refuses overwrite', async () => {
		const memory = createMemoryStorage()
		memory.setItem(WORKSPACE_STORAGE_KEY, '{not-json')
		const storage = createLocalStorageAdapter(() => memory)

		const loaded = await storage.loadWorkspace()
		expect(loaded).toEqual({ status: 'corrupt', rawPreserved: true })

		const save = await storage.saveWorkspace(sampleWorkspace(), null)
		expect(save.status).toBe('write_failure')
		expect(memory.getItem(WORKSPACE_STORAGE_KEY)).toBe('{not-json')
	})

	it('preserves unsupported storage versions', async () => {
		const memory = createMemoryStorage()
		memory.setItem(
			WORKSPACE_STORAGE_KEY,
			JSON.stringify({
				storageVersion: 99,
				revision: 3,
				updatedAt: '2026-01-01T00:00:00.000Z',
				workspace: sampleWorkspace(),
			}),
		)
		const storage = createLocalStorageAdapter(() => memory)
		const loaded = await storage.loadWorkspace()
		expect(loaded.status).toBe('unsupported_version')
		if (loaded.status !== 'unsupported_version') return
		expect(loaded.version).toBe(99)
		expect(loaded.rawPreserved).toBe(true)

		const save = await storage.saveWorkspace(sampleWorkspace(), 3)
		expect(save.status).toBe('write_failure')
	})

	it('reports quota_failure without claiming success', async () => {
		const memory = createMemoryStorage()
		memory.setItem = () => {
			const err = new Error('quota')
			;(err as Error & { name: string }).name = 'QuotaExceededError'
			throw err
		}
		const storage = createLocalStorageAdapter(() => memory)
		const result = await storage.saveWorkspace(sampleWorkspace(), null)
		expect(result.status).toBe('quota_failure')
	})

	it('reports unavailable when storage cannot be opened', async () => {
		const storage = createLocalStorageAdapter(() => null)
		const loaded = await storage.loadWorkspace()
		expect(loaded.status).toBe('unavailable')
		const saved = await storage.saveWorkspace(sampleWorkspace(), null)
		expect(saved.status).toBe('storage_unavailable')
	})

	it('simulates two-tab concurrent writes with fail-closed conflict', async () => {
		const shared = createMemoryStorage()
		const tabA = createLocalStorageAdapter(() => shared)
		const tabB = createLocalStorageAdapter(() => shared)

		const first = await tabA.saveWorkspace(sampleWorkspace(), null)
		expect(first.status).toBe('success')
		if (first.status !== 'success') return

		const fromA = await tabA.saveWorkspace(
			sampleWorkspace({ scheduleId: 'sch_tab_a' }),
			first.revision,
		)
		expect(fromA.status).toBe('success')
		if (fromA.status !== 'success') return

		// Tab B still holds the stale expected revision → conflict, no clobber.
		const fromB = await tabB.saveWorkspace(
			sampleWorkspace({ scheduleId: 'sch_tab_b' }),
			first.revision,
		)
		expect(fromB.status).toBe('revision_conflict')

		const loaded = await tabA.loadWorkspace()
		expect(loaded.status).toBe('valid')
		if (loaded.status !== 'valid') return
		expect(loaded.workspace.scheduleId).toBe('sch_tab_a')
	})
})

describe('Phase 5A late-load / session helpers', () => {
	it('ignores stale async loads when the session is dirty', () => {
		expect(
			shouldApplyLoadResult({
				loadGeneration: 1,
				currentGeneration: 1,
				sessionDirty: true,
				result: { status: 'valid', workspace: sampleWorkspace(), revision: 1 },
			}),
		).toBe(false)
	})

	it('ignores loads from a superseded generation', () => {
		expect(
			shouldApplyLoadResult({
				loadGeneration: 1,
				currentGeneration: 2,
				sessionDirty: false,
				result: { status: 'missing' },
			}),
		).toBe(false)
	})

	it('maps load results to UI statuses', () => {
		expect(statusFromLoadResult({ status: 'missing' })).toBe('missing')
		expect(
			statusFromLoadResult({ status: 'corrupt', rawPreserved: true }),
		).toBe('corrupt')
		expect(
			statusFromLoadResult({
				status: 'unsupported_version',
				version: 9,
				rawPreserved: true,
			}),
		).toBe('unsupported')
	})

	it('fingerprints workspaces stably', () => {
		const a = sampleWorkspace()
		const b = sampleWorkspace()
		expect(fingerprintWorkspace(a)).toBe(fingerprintWorkspace(b))
	})
})

describe('Phase 5A JSON backup interchange', () => {
	it('exports and re-imports a backup round-trip', () => {
		const workspace = sampleWorkspace({
			overrides: {
				'2026-02-01': {
					assignmentDate: '2026-02-01',
					kind: 'cancel',
				},
			},
		})
		const document = createBackupDocument(
			workspace,
			'2026-03-01T12:00:00.000Z',
		)
		expect(document.formatId).toBe(BACKUP_FORMAT_ID)
		expect(document.formatVersion).toBe(BACKUP_FORMAT_VERSION)
		const text = serializeBackupDocument(document)
		const parsed = parseBackupDocument(text)
		expect(parsed.status).toBe('ok')
		if (parsed.status !== 'ok') return
		expect(parsed.document.schedule.scheduleId).toBe('sch_test_1')
		expect(parsed.preview.overrideCount).toBe(1)
		expect(parsed.preview.exportedAt).toBe('2026-03-01T12:00:00.000Z')
	})

	it('rejects malformed, oversized, and unsupported backups', () => {
		expect(parseBackupDocument('not-json').status).toBe('invalid')
		expect(
			parseBackupDocument(
				JSON.stringify({
					formatId: BACKUP_FORMAT_ID,
					formatVersion: 99,
					exportedAt: '2026-01-01T00:00:00.000Z',
					schedule: sampleWorkspace(),
					overrides: {},
				}),
			).status,
		).toBe('unsupported_version')

		const huge = 'x'.repeat(MAX_BACKUP_BYTES + 10)
		expect(parseBackupDocument(huge).status).toBe('too_large')

		expect(
			parseBackupDocument(
				JSON.stringify({
					formatId: 'other.format',
					formatVersion: 1,
					exportedAt: '2026-01-01T00:00:00.000Z',
					schedule: sampleWorkspace(),
					overrides: {},
				}),
			).status,
		).toBe('invalid')
	})

	it('rejects backups whose schedule semantics fail domain validation', () => {
		const bad = sampleWorkspace({
			config: {
				presetId: '2-on-2-off',
				anchorDate: 'not-a-date',
				cycleOffset: 0,
				startTime: '08:00',
				durationHours: 12,
				timezone: 'UTC',
			},
		})
		const parsed = parseBackupDocument(
			serializeBackupDocument(createBackupDocument(bad)),
		)
		expect(parsed.status).toBe('invalid')
	})

	it('rejects dangerous keys during sanitization', () => {
		const raw = JSON.stringify({
			formatId: BACKUP_FORMAT_ID,
			formatVersion: 1,
			exportedAt: '2026-01-01T00:00:00.000Z',
			schedule: {
				...sampleWorkspace(),
				__proto__: { polluted: true },
			},
			overrides: {},
		})
		// JSON.stringify drops __proto__ assignment quirks; craft manually.
		const crafted = raw.replace(
			'"schedule":{',
			'"schedule":{"__proto__":{"polluted":true},',
		)
		const parsed = parseBackupDocument(crafted)
		expect(parsed.status).toBe('invalid')
	})

	it('rejects invalid workspace schema versions', () => {
		const result = parsePersistedWorkspace({
			...sampleWorkspace(),
			schemaVersion: 99,
		})
		expect(result.ok).toBe(false)
	})

	it('rejects unknown shift definition overrides (Phase 5D audited reproduction)', () => {
		const raw = {
			...sampleWorkspace({
				scheduleId: 'QA5D_PRIVATE_A',
				config: {
					presetId: '2-on-2-off',
					anchorDate: '2027-01-01',
					cycleOffset: 0,
					startTime: '08:00',
					durationHours: 12,
					timezone: 'UTC',
				},
				preferences: { view: 'month' as const, year: 2027, month: 1 },
			}),
			overrides: {
				'2027-01-01': {
					assignmentDate: '2027-01-01',
					kind: 'replace',
					shiftDefinitionId: 'DOES_NOT_EXIST',
				},
			},
		}
		const parsed = parsePersistedWorkspace(raw)
		expect(parsed.ok).toBe(false)
		if (parsed.ok) return
		expect(parsed.errors.join(' ')).toMatch(/DOES_NOT_EXIST|Unknown shift/i)

		const backup = parseBackupDocument(
			JSON.stringify({
				formatId: BACKUP_FORMAT_ID,
				formatVersion: BACKUP_FORMAT_VERSION,
				exportedAt: '2026-12-01T15:40:29.712Z',
				schedule: raw,
				overrides: raw.overrides,
			}),
		)
		expect(backup.status).toBe('invalid')
	})

	it('rejects overrides supplied as a string (no silent empty-map coercion)', () => {
		const parsed = parsePersistedWorkspace({
			...sampleWorkspace(),
			overrides: 'not-an-override-map',
		})
		expect(parsed.ok).toBe(false)
		if (parsed.ok) return
		expect(parsed.errors.join(' ')).toMatch(/plain object/i)

		const backup = parseBackupDocument(
			JSON.stringify({
				formatId: BACKUP_FORMAT_ID,
				formatVersion: BACKUP_FORMAT_VERSION,
				exportedAt: '2026-12-01T15:40:29.747Z',
				schedule: {
					...sampleWorkspace({ scheduleId: 'QA5D_PRIVATE_A' }),
					overrides: 'not-an-override-map',
				},
				overrides: 'not-an-override-map',
			}),
		)
		expect(backup.status).toBe('invalid')
	})

	it('rejects overlapping / invalid replacement override semantics', () => {
		const parsed = parsePersistedWorkspace({
			...sampleWorkspace({
				config: {
					presetId: '2-on-2-off',
					anchorDate: '2027-01-01',
					cycleOffset: 0,
					startTime: '08:00',
					durationHours: 12,
					timezone: 'UTC',
				},
			}),
			overrides: {
				'2027-01-01': {
					assignmentDate: '2027-01-01',
					kind: 'replace',
					shiftDefinitionId: 'day',
					nominalDurationMinutes: 4320,
				},
			},
		})
		expect(parsed.ok).toBe(false)
	})

	it('does not treat late dirty sessions as applyable load results', () => {
		expect(
			shouldApplyLoadResult({
				loadGeneration: 1,
				currentGeneration: 1,
				sessionDirty: true,
				result: {
					status: 'valid',
					workspace: sampleWorkspace(),
					revision: 1,
				},
			}),
		).toBe(false)
	})

	it('creates unique schedule ids', () => {
		expect(createScheduleId()).not.toBe(createScheduleId())
	})
})

describe('Checkpoint #13 restore preview labels', () => {
	it('uses human-readable catalog names instead of raw preset ids', () => {
		expect(
			formatRestorePatternLabel({
				presetId: '5-on-2-off',
				hasCustomDraft: false,
				presetLabel: '5 on / 2 off',
			}),
		).toBe('5 on / 2 off')
		expect(
			formatRestorePatternLabel({
				presetId: '5-on-2-off',
				hasCustomDraft: true,
				presetLabel: '5 on / 2 off',
			}),
		).toBe('Customized from 5 on / 2 off')
		expect(
			isResolvedPresetLabel(
				'5-on-2-off',
				'5 on / 2 off',
				'shift-work/ui.presets.5-on-2-off',
			),
		).toBe(true)
		expect(
			isResolvedPresetLabel(
				'5-on-2-off',
				'shift-work/ui.presets.5-on-2-off',
				'shift-work/ui.presets.5-on-2-off',
			),
		).toBe(false)
	})
})

describe('Phase 5A clear workspace', () => {
	it('clears saved data after explicit reset', async () => {
		const memory = createMemoryStorage()
		const storage = createLocalStorageAdapter(() => memory)
		await storage.saveWorkspace(sampleWorkspace(), null)
		const cleared = await storage.clearWorkspace()
		expect(cleared.status).toBe('success')
		expect(await storage.loadWorkspace()).toEqual({ status: 'missing' })
	})
})

describe('Phase 5A save never false-success', () => {
	it('fails closed when write verify mismatches', async () => {
		const memory = createMemoryStorage()
		let reads = 0
		const flaky: typeof memory = {
			getItem (key) {
				reads += 1
				// After the write, lie about contents to trip verify.
				if (reads > 1) return 'tampered'
				return memory.getItem(key)
			},
			setItem (key, value) {
				memory.setItem(key, value)
			},
			removeItem (key) {
				memory.removeItem(key)
			},
		}
		const storage = createLocalStorageAdapter(() => flaky)
		const result = await storage.saveWorkspace(sampleWorkspace(), null)
		expect(result.status).toBe('write_failure')
		vi.clearAllMocks()
	})
})
