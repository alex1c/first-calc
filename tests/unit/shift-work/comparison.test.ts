/**
 * Phase 5C — independent-expectation comparison vectors.
 */

import { describe, expect, it } from 'vitest'
import {
	cancelAssignmentOverride,
	createIncrementalIdFactory,
	createScheduleFromPreset,
	emptyOverrideMap,
	type AssignmentOverrideMap,
	type WorkSchedule,
} from '@/lib/shift-work/domain'
import {
	buildDotDemoJanuaryComparison,
	compareSchedules,
	createNightOffDraft,
	DOT_DEMO,
} from '@/lib/shift-work/comparison'
import { buildScheduleFromCustomDraft } from '@/lib/shift-work/ui-custom-cycle'
import { buildScheduleFromUiConfig } from '@/lib/shift-work/ui-schedule-config'
import {
	buildComparisonSharePayload,
	buildPublicToolSourceUrl,
} from '@/lib/share'
import {
	cloneWorkspace,
	createLocalStorageAdapter,
	createMemoryStorage,
	workspaceFromUiState,
} from '@/lib/shift-work/persistence'

const clock = () => new Date('2026-06-15T12:00:00.000Z')

function presetSchedule (
	presetId: string,
	opts: {
		anchorDate?: string
		timezone?: string
		cycleOffset?: number
		name?: string
		idPrefix?: string
	} = {},
): WorkSchedule {
	return createScheduleFromPreset({
		presetId,
		anchorDate: opts.anchorDate ?? '2026-01-01',
		timezone: opts.timezone ?? 'UTC',
		cycleOffset: opts.cycleOffset ?? 0,
		idFactory: createIncrementalIdFactory(opts.idPrefix ?? 'cmp'),
		clock,
		name: opts.name ?? presetId,
	})
}

describe('Phase 5C compareSchedules', () => {
	it('identical schedules: common free equals each free set', () => {
		const a = presetSchedule('2-on-2-off', { idPrefix: 'a' })
		const b = presetSchedule('2-on-2-off', { idPrefix: 'b' })
		const result = compareSchedules({
			scheduleA: a,
			scheduleB: b,
			range: {
				from: '2026-01-01',
				to: '2026-01-08',
				reportingTimezone: 'UTC',
			},
		})
		expect(result.ok).toBe(true)
		if (!result.ok) return
		expect(result.commonFree).toEqual(result.freeA)
		expect(result.commonFree).toEqual(result.freeB)
		expect(result.occupiedAOnly).toEqual([])
		expect(result.occupiedBOnly).toEqual([])
	})

	it('opposite 2-on-2-off offsets share no common free days in range', () => {
		const a = presetSchedule('2-on-2-off', {
			cycleOffset: 0,
			idPrefix: 'opp-a',
		})
		const b = presetSchedule('2-on-2-off', {
			cycleOffset: 2,
			idPrefix: 'opp-b',
		})
		const result = compareSchedules({
			scheduleA: a,
			scheduleB: b,
			range: {
				from: '2026-01-01',
				to: '2026-01-08',
				reportingTimezone: 'UTC',
			},
		})
		expect(result.ok).toBe(true)
		if (!result.ok) return
		expect(result.commonFree).toEqual([])
		expect(result.completeCommonFreeWeekends).toEqual([])
		expect(result.longestCommonFreeStretch).toBeNull()
	})

	it('different cycle lengths still compute common free dates', () => {
		const a = presetSchedule('2-on-2-off', { idPrefix: 'len-a' })
		const b = presetSchedule('5-on-2-off', { idPrefix: 'len-b' })
		const result = compareSchedules({
			scheduleA: a,
			scheduleB: b,
			range: {
				from: '2026-02-01',
				to: '2026-02-28',
				reportingTimezone: 'UTC',
			},
		})
		expect(result.ok).toBe(true)
		if (!result.ok) return
		expect(result.commonFree.length).toBeGreaterThan(0)
		for (const date of result.commonFree) {
			expect(result.freeA).toContain(date)
			expect(result.freeB).toContain(date)
		}
	})

	it('all-off custom cycles mark every day common free', () => {
		const offDef = {
			id: 'off',
			shortName: 'Off',
			kind: 'off' as const,
			startTime: null,
			nominalDurationMinutes: null,
			breakMinutes: 0,
			colorToken: 'off',
			countsAsWork: false,
		}
		const mk = (id: string): WorkSchedule => ({
			id,
			name: 'All off',
			patternId: 'custom',
			anchorDate: '2026-01-01',
			cycleOffset: 0,
			cycle: ['off'],
			shiftDefinitions: [offDef],
			timezone: 'UTC',
			weekStart: 1,
			schemaVersion: 1,
			revision: 1,
			updatedAt: clock().toISOString(),
		})
		const result = compareSchedules({
			scheduleA: mk('all-a'),
			scheduleB: mk('all-b'),
			range: {
				from: '2026-03-01',
				to: '2026-03-07',
				reportingTimezone: 'UTC',
			},
		})
		expect(result.ok).toBe(true)
		if (!result.ok) return
		expect(result.commonFree).toHaveLength(7)
		expect(result.bothOccupied).toEqual([])
		expect(result.longestCommonFreeStretch).toEqual({
			from: '2026-03-01',
			to: '2026-03-07',
			lengthDays: 7,
		})
	})

	it('overnight 24/48 occupy carry-in days; common free excludes them', () => {
		const a = presetSchedule('24-on-48-off', {
			anchorDate: '2026-03-01',
			timezone: 'America/New_York',
			idPrefix: 'night-a',
		})
		const b = presetSchedule('2-on-2-off', {
			anchorDate: '2026-03-01',
			timezone: 'America/New_York',
			idPrefix: 'night-b',
		})
		const result = compareSchedules({
			scheduleA: a,
			scheduleB: b,
			range: {
				from: '2026-03-01',
				to: '2026-03-10',
				reportingTimezone: 'America/New_York',
			},
		})
		expect(result.ok).toBe(true)
		if (!result.ok) return
		expect(result.occupiedA.length).toBeGreaterThan(0)
		for (const date of result.commonFree) {
			expect(result.occupiedA).not.toContain(date)
			expect(result.occupiedB).not.toContain(date)
		}
	})

	it('uses explicit reporting TZ distinct from schedule timezones', () => {
		const a = presetSchedule('2-on-2-off', {
			timezone: 'Pacific/Auckland',
			idPrefix: 'tz-a',
		})
		const b = presetSchedule('2-on-2-off', {
			timezone: 'America/Los_Angeles',
			cycleOffset: 0,
			idPrefix: 'tz-b',
		})
		const result = compareSchedules({
			scheduleA: a,
			scheduleB: b,
			range: {
				from: '2026-06-01',
				to: '2026-06-14',
				reportingTimezone: 'UTC',
			},
		})
		expect(result.ok).toBe(true)
		if (!result.ok) return
		expect(result.range.reportingTimezone).toBe('UTC')
		expect(result.dayStates['2026-06-01']).toBeTruthy()
	})

	it('handles DST spring-forward reporting window without partial stats', () => {
		const a = presetSchedule('24-on-48-off', {
			anchorDate: '2026-03-01',
			timezone: 'America/New_York',
			idPrefix: 'dst-a',
		})
		const b = presetSchedule('24-on-48-off', {
			anchorDate: '2026-03-01',
			timezone: 'America/New_York',
			cycleOffset: 1,
			idPrefix: 'dst-b',
		})
		const result = compareSchedules({
			scheduleA: a,
			scheduleB: b,
			range: {
				from: '2026-03-07',
				to: '2026-03-09',
				reportingTimezone: 'America/New_York',
			},
		})
		expect(result.ok).toBe(true)
		if (!result.ok) return
		expect(
			result.commonFree.length +
				result.bothOccupied.length +
				result.occupiedAOnly.length +
				result.occupiedBOnly.length,
		).toBe(3)
	})

	it('leap-day 2024-02-29 participates in enumeration', () => {
		const a = presetSchedule('2-on-2-off', {
			anchorDate: '2024-02-01',
			idPrefix: 'leap-a',
		})
		const b = presetSchedule('2-on-2-off', {
			anchorDate: '2024-02-01',
			idPrefix: 'leap-b',
		})
		const result = compareSchedules({
			scheduleA: a,
			scheduleB: b,
			range: {
				from: '2024-02-28',
				to: '2024-03-01',
				reportingTimezone: 'UTC',
			},
		})
		expect(result.ok).toBe(true)
		if (!result.ok) return
		expect(result.dayStates['2024-02-29']).toBeTruthy()
	})

	it('complete weekend pairs require both Sat and Sun common free in range', () => {
		const a = presetSchedule('5-on-2-off', {
			anchorDate: '2026-01-05', // Mon
			idPrefix: 'wk-a',
		})
		const b = presetSchedule('5-on-2-off', {
			anchorDate: '2026-01-05',
			idPrefix: 'wk-b',
		})
		const result = compareSchedules({
			scheduleA: a,
			scheduleB: b,
			range: {
				from: '2026-01-05',
				to: '2026-01-18',
				reportingTimezone: 'UTC',
			},
		})
		expect(result.ok).toBe(true)
		if (!result.ok) return
		for (const pair of result.completeCommonFreeWeekends) {
			expect(result.commonFree).toContain(pair.saturday)
			expect(result.commonFree).toContain(pair.sunday)
			expect(pair.sunday > pair.saturday).toBe(true)
		}
		// Truncated range ending on Saturday cannot form a complete pair that day.
		const truncated = compareSchedules({
			scheduleA: a,
			scheduleB: b,
			range: {
				from: '2026-01-10',
				to: '2026-01-10',
				reportingTimezone: 'UTC',
			},
		})
		expect(truncated.ok).toBe(true)
		if (!truncated.ok) return
		expect(truncated.completeCommonFreeWeekends).toEqual([])
	})

	it('longest common free stretch uses earliest period on ties', () => {
		const offDef = {
			id: 'off',
			shortName: 'Off',
			kind: 'off' as const,
			startTime: null,
			nominalDurationMinutes: null,
			breakMinutes: 0,
			colorToken: 'off',
			countsAsWork: false,
		}
		const workDef = {
			id: 'work',
			shortName: 'W',
			kind: 'work' as const,
			startTime: '08:00',
			nominalDurationMinutes: 8 * 60,
			breakMinutes: 0,
			colorToken: 'work',
			countsAsWork: true,
		}
		// Cycle: free free work free free work … → two equal free stretches of 2.
		const mk = (id: string): WorkSchedule => ({
			id,
			name: 'Tie',
			patternId: 'custom',
			anchorDate: '2026-01-01',
			cycleOffset: 0,
			cycle: ['off', 'off', 'work'],
			shiftDefinitions: [offDef, workDef],
			timezone: 'UTC',
			weekStart: 1,
			schemaVersion: 1,
			revision: 1,
			updatedAt: clock().toISOString(),
		})
		const result = compareSchedules({
			scheduleA: mk('tie-a'),
			scheduleB: mk('tie-b'),
			range: {
				from: '2026-01-01',
				to: '2026-01-06',
				reportingTimezone: 'UTC',
			},
		})
		expect(result.ok).toBe(true)
		if (!result.ok) return
		expect(result.longestCommonFreeStretch).toEqual({
			from: '2026-01-01',
			to: '2026-01-02',
			lengthDays: 2,
		})
	})

	it('honors cancel overrides when computing common free', () => {
		const a = presetSchedule('2-on-2-off', {
			anchorDate: '2026-01-01',
			idPrefix: 'ov-a',
		})
		const b = presetSchedule('2-on-2-off', {
			anchorDate: '2026-01-01',
			cycleOffset: 2,
			idPrefix: 'ov-b',
		})
		const overridesA: AssignmentOverrideMap = emptyOverrideMap()
		overridesA['2026-01-01'] = cancelAssignmentOverride('2026-01-01')
		overridesA['2026-01-02'] = cancelAssignmentOverride('2026-01-02')
		const result = compareSchedules({
			scheduleA: a,
			scheduleB: b,
			overridesA,
			range: {
				from: '2026-01-01',
				to: '2026-01-04',
				reportingTimezone: 'UTC',
			},
		})
		expect(result.ok).toBe(true)
		if (!result.ok) return
		// With A cancelled on 1–2 and B free on 1–2 (offset 2), those become common free.
		expect(result.commonFree).toEqual(
			expect.arrayContaining(['2026-01-01', '2026-01-02']),
		)
	})

	it('returns explicit failure (no partial stats) for invalid range', () => {
		const a = presetSchedule('2-on-2-off', { idPrefix: 'bad-a' })
		const b = presetSchedule('2-on-2-off', { idPrefix: 'bad-b' })
		const result = compareSchedules({
			scheduleA: a,
			scheduleB: b,
			range: {
				from: '2026-01-10',
				to: '2026-01-01',
				reportingTimezone: 'UTC',
			},
		})
		expect(result.ok).toBe(false)
		if (result.ok) return
		expect(result.error.code).toBeTruthy()
		expect(result).not.toHaveProperty('commonFree')
	})

	it('saved-schedule workspace clone isolation does not mutate original', async () => {
		const memory = createMemoryStorage()
		const adapter = createLocalStorageAdapter(() => memory)
		const workspace = workspaceFromUiState({
			scheduleId: 'sch_cmp_iso',
			config: {
				presetId: '3-on-3-off',
				anchorDate: '2026-01-01',
				cycleOffset: 0,
				startTime: '08:00',
				durationHours: 12,
				timezone: 'UTC',
			},
			customDraft: null,
			nurseTemplateId: null,
			fifoTemplateId: null,
			overrides: emptyOverrideMap(),
			preferences: { view: 'month', year: 2026, month: 1 },
		})
		const saved = await adapter.saveWorkspace(workspace, null)
		expect(saved.status).toBe('success')
		const loaded = await adapter.loadWorkspace()
		expect(loaded.status).toBe('valid')
		if (loaded.status !== 'valid') return
		const copy = cloneWorkspace(loaded.workspace)
		copy.config.presetId = '2-on-2-off'
		copy.overrides['2026-01-01'] = cancelAssignmentOverride('2026-01-01')
		const again = await adapter.loadWorkspace()
		expect(again.status).toBe('valid')
		if (again.status !== 'valid') return
		expect(again.workspace.config.presetId).toBe('3-on-3-off')
		expect(again.workspace.overrides['2026-01-01']).toBeUndefined()
		expect(copy.scheduleId).toBe(again.workspace.scheduleId)
	})

	it('comparison share payload keeps public-only source URL', () => {
		const payload = buildComparisonSharePayload({
			toolName: 'Days Off Together',
			periodLabel: '2026-06',
			reportingTimezone: 'UTC',
			labelA: '2 on / 2 off',
			labelB: '5 on / 2 off',
			commonFreeCount: 4,
			completeWeekendCount: 1,
			longestStretchLabel: '2026-06-07 to 2026-06-08 (2 days)',
			commonFreePreview: ['2026-06-07', '2026-06-08'],
			sourceUrl: buildPublicToolSourceUrl(
				'en',
				'/shift-work/tools/days-off-together',
			),
		})
		expect(payload.containsPersonalData).toBe(true)
		expect(payload.sourceUrl).toBe(
			'https://first-calc.com/shift-work/tools/days-off-together',
		)
		expect(payload.sourceUrl).not.toContain('?')
		expect(payload.summaryText).toContain('Common free days: 4')
		expect(payload.summaryText).toContain('Full weekends together: 1')
		expect(payload.summaryText).toContain('Longest shared break:')
	})

	it('custom night/off duty edit changes effective intervals and common free count', () => {
		const nightDraft = createNightOffDraft()
		const scheduleA = buildScheduleFromCustomDraft({
			draft: nightDraft,
			anchorDate: '2027-01-01',
			timezone: 'UTC',
			cycleOffset: 0,
			clock,
		})
		const scheduleB = buildScheduleFromUiConfig(
			{
				presetId: '3-on-3-off',
				anchorDate: '2027-01-01',
				cycleOffset: 0,
				startTime: '08:00',
				durationHours: 12,
				timezone: 'UTC',
			},
			clock,
		)
		const before = compareSchedules({
			scheduleA,
			scheduleB,
			range: {
				from: '2027-01-01',
				to: '2027-01-31',
				reportingTimezone: 'UTC',
			},
		})
		expect(before.ok).toBe(true)
		if (!before.ok) return
		expect(before.commonFree.length).toBe(0)

		const shortened = {
			...nightDraft,
			slots: nightDraft.slots.map((slot, index) =>
				index === 0
					? { ...slot, startTime: '08:00', durationHours: 1 }
					: slot,
			),
		}
		const scheduleA2 = buildScheduleFromCustomDraft({
			draft: shortened,
			anchorDate: '2027-01-01',
			timezone: 'UTC',
			cycleOffset: 0,
			clock,
		})
		expect(scheduleA2.shiftDefinitions.some((d) => d.startTime === '08:00')).toBe(
			true,
		)
		expect(
			scheduleA2.shiftDefinitions.some(
				(d) => d.countsAsWork && d.nominalDurationMinutes === 60,
			),
		).toBe(true)

		const after = compareSchedules({
			scheduleA: scheduleA2,
			scheduleB,
			range: {
				from: '2027-01-01',
				to: '2027-01-31',
				reportingTimezone: 'UTC',
			},
		})
		expect(after.ok).toBe(true)
		if (!after.ok) return
		expect(after.commonFree.length).toBe(10)
	})

	it('canonical Jan 2027 2/2 vs 3/3 demo is engine-derived and illustrative', () => {
		const demo = buildDotDemoJanuaryComparison()
		expect(DOT_DEMO.presetA).toBe('2-on-2-off')
		expect(DOT_DEMO.presetB).toBe('3-on-3-off')
		expect(DOT_DEMO.anchorDate).toBe('2027-01-01')
		expect(demo.ok).toBe(true)
		expect(demo.range.from).toBe('2027-01-01')
		expect(demo.range.to).toBe('2027-01-31')
		expect(demo.range.reportingTimezone).toBe('UTC')
		// Opposite-offset identical patterns would share zero free days;
		// 2/2 vs 3/3 with matching anchors must share at least one free day.
		expect(demo.commonFree.length).toBeGreaterThan(0)
		expect(demo.longestCommonFreeStretch).not.toBeNull()
		expect(demo.commonFree).toEqual(
			Object.entries(demo.dayStates)
				.filter(([, state]) => state === 'common_free')
				.map(([date]) => date)
				.sort(),
		)
	})
})
