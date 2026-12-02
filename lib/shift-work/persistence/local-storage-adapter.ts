/**
 * localStorage adapter for ShiftWorkStorage (Architecture §9.2–9.3).
 *
 * Revision checks are best-effort only — localStorage does not provide
 * atomic compare-and-swap across tabs. Conflict strategy is fail-closed
 * with a user-visible banner (see DECISIONS / Phase 5A report).
 */

import {
	STORAGE_ENVELOPE_VERSION,
	WORKSPACE_STORAGE_KEY,
} from './constants'
import { sanitizeJsonValue } from './sanitize'
import {
	cloneWorkspace,
	parsePersistedWorkspace,
} from './validate-workspace'
import type {
	LoadResult,
	PersistedWorkspace,
	SaveResult,
	ShiftWorkStorage,
	StorageEnvelope,
} from './types'

export type BrowserStorageLike = {
	getItem (key: string): string | null
	setItem (key: string, value: string): void
	removeItem (key: string): void
}

function isQuotaError (err: unknown): boolean {
	if (!err || typeof err !== 'object') return false
	const name = 'name' in err ? String((err as { name: unknown }).name) : ''
	const code = 'code' in err ? (err as { code: unknown }).code : null
	return (
		name === 'QuotaExceededError' ||
		name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
		code === 22 ||
		code === 1014
	)
}

function readRaw (
	storage: BrowserStorageLike,
	key: string,
): { ok: true; raw: string | null } | { ok: false; reason: string } {
	try {
		return { ok: true, raw: storage.getItem(key) }
	} catch (err) {
		return {
			ok: false,
			reason: err instanceof Error ? err.message : 'storage_read_failed',
		}
	}
}

function writeRaw (
	storage: BrowserStorageLike,
	key: string,
	value: string,
): SaveResult | null {
	try {
		storage.setItem(key, value)
		return null
	} catch (err) {
		if (isQuotaError(err)) {
			return { status: 'quota_failure' }
		}
		return {
			status: 'write_failure',
			reason: err instanceof Error ? err.message : 'storage_write_failed',
		}
	}
}

function parseEnvelope (
	raw: string,
):
	| { status: 'valid'; envelope: StorageEnvelope }
	| { status: 'corrupt' }
	| { status: 'unsupported_version'; version: number } {
	let parsed: unknown
	try {
		parsed = JSON.parse(raw)
	} catch {
		return { status: 'corrupt' }
	}
	const sanitized = sanitizeJsonValue(parsed)
	if (!sanitized.ok) {
		return { status: 'corrupt' }
	}
	const value = sanitized.value
	if (!value || typeof value !== 'object' || Array.isArray(value)) {
		return { status: 'corrupt' }
	}
	const record = value as Record<string, unknown>
	const version = record.storageVersion
	if (typeof version !== 'number' || !Number.isInteger(version)) {
		return { status: 'corrupt' }
	}
	if (version !== STORAGE_ENVELOPE_VERSION) {
		return { status: 'unsupported_version', version }
	}
	if (
		typeof record.revision !== 'number' ||
		!Number.isInteger(record.revision) ||
		record.revision < 0 ||
		typeof record.updatedAt !== 'string' ||
		!record.workspace
	) {
		return { status: 'corrupt' }
	}
	const workspaceResult = parsePersistedWorkspace(record.workspace)
	if (!workspaceResult.ok) {
		return { status: 'corrupt' }
	}
	return {
		status: 'valid',
		envelope: {
			storageVersion: 1,
			revision: record.revision,
			updatedAt: record.updatedAt,
			workspace: workspaceResult.workspace,
		},
	}
}

/**
 * Create a Promise-based storage repository backed by browser localStorage
 * (or an injected storage shim for tests).
 */
export function createLocalStorageAdapter (
	getStorage: () => BrowserStorageLike | null = defaultGetLocalStorage,
): ShiftWorkStorage {
	return {
		async loadWorkspace (): Promise<LoadResult> {
			const storage = getStorage()
			if (!storage) {
				return { status: 'unavailable', reason: 'localStorage unavailable' }
			}
			const read = readRaw(storage, WORKSPACE_STORAGE_KEY)
			if (!read.ok) {
				return { status: 'unavailable', reason: read.reason }
			}
			if (read.raw === null || read.raw === '') {
				return { status: 'missing' }
			}
			const parsed = parseEnvelope(read.raw)
			if (parsed.status === 'corrupt') {
				return { status: 'corrupt', rawPreserved: true }
			}
			if (parsed.status === 'unsupported_version') {
				return {
					status: 'unsupported_version',
					version: parsed.version,
					rawPreserved: true,
				}
			}
			return {
				status: 'valid',
				workspace: cloneWorkspace(parsed.envelope.workspace),
				revision: parsed.envelope.revision,
			}
		},

		async saveWorkspace (
			workspace: PersistedWorkspace,
			expectedRevision: number | null,
		): Promise<SaveResult> {
			const storage = getStorage()
			if (!storage) {
				return { status: 'storage_unavailable' }
			}

			const validated = parsePersistedWorkspace(workspace)
			if (!validated.ok) {
				return { status: 'validation_failure', errors: validated.errors }
			}

			const read = readRaw(storage, WORKSPACE_STORAGE_KEY)
			if (!read.ok) {
				return { status: 'storage_unavailable' }
			}

			let currentRevision = 0
			if (read.raw !== null && read.raw !== '') {
				const parsed = parseEnvelope(read.raw)
				if (parsed.status === 'corrupt') {
					// Never overwrite corrupt payloads with a new workspace.
					return {
						status: 'write_failure',
						reason: 'corrupt_payload_preserved',
					}
				}
				if (parsed.status === 'unsupported_version') {
					return {
						status: 'write_failure',
						reason: 'unsupported_version_preserved',
					}
				}
				currentRevision = parsed.envelope.revision
				if (
					expectedRevision !== null &&
					currentRevision !== expectedRevision
				) {
					return {
						status: 'revision_conflict',
						currentRevision,
					}
				}
			} else if (expectedRevision !== null && expectedRevision !== 0) {
				// Expected an existing revision but storage is empty.
				return { status: 'revision_conflict', currentRevision: 0 }
			}

			const nextRevision = currentRevision + 1
			const envelope: StorageEnvelope = {
				storageVersion: 1,
				revision: nextRevision,
				updatedAt: new Date().toISOString(),
				workspace: cloneWorkspace(validated.workspace),
			}
			const serialized = JSON.stringify(envelope)
			const writeError = writeRaw(storage, WORKSPACE_STORAGE_KEY, serialized)
			if (writeError) {
				return writeError
			}

			// Verify the write landed before reporting success.
			const verify = readRaw(storage, WORKSPACE_STORAGE_KEY)
			if (!verify.ok || verify.raw !== serialized) {
				return {
					status: 'write_failure',
					reason: 'write_verify_mismatch',
				}
			}
			return { status: 'success', revision: nextRevision }
		},

		async clearWorkspace (): Promise<SaveResult> {
			const storage = getStorage()
			if (!storage) {
				return { status: 'storage_unavailable' }
			}
			try {
				storage.removeItem(WORKSPACE_STORAGE_KEY)
			} catch (err) {
				return {
					status: 'write_failure',
					reason: err instanceof Error ? err.message : 'clear_failed',
				}
			}
			// Confirm removal.
			const verify = readRaw(storage, WORKSPACE_STORAGE_KEY)
			if (!verify.ok) {
				return { status: 'storage_unavailable' }
			}
			if (verify.raw !== null && verify.raw !== '') {
				return { status: 'write_failure', reason: 'clear_verify_failed' }
			}
			return { status: 'success', revision: 0 }
		},
	}
}

function defaultGetLocalStorage (): BrowserStorageLike | null {
	if (typeof window === 'undefined') return null
	try {
		const storage = window.localStorage
		const probeKey = '__first_calc_shift_work_probe__'
		storage.setItem(probeKey, '1')
		storage.removeItem(probeKey)
		return storage
	} catch {
		return null
	}
}

/** In-memory storage shim for unit tests (no browser required). */
export function createMemoryStorage (): BrowserStorageLike {
	const map = new Map<string, string>()
	return {
		getItem (key) {
			return map.has(key) ? map.get(key)! : null
		},
		setItem (key, value) {
			map.set(key, String(value))
		},
		removeItem (key) {
			map.delete(key)
		},
	}
}
