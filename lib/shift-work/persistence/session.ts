/**
 * Client-side persistence session helpers.
 *
 * Encodes anti-loss rules (late-load ignore, dirty gating) without React.
 */

import type { LoadResult, PersistedWorkspace } from './types'

export type PersistenceUiStatus =
	| 'idle'
	| 'loading'
	| 'saved'
	| 'saving'
	| 'missing'
	| 'unavailable'
	| 'corrupt'
	| 'unsupported'
	| 'quota'
	| 'conflict'
	| 'validation'
	| 'write_error'

/**
 * Decide whether an async load result may be applied to the live session.
 * Returns false when the session already advanced (dirty / newer generation).
 */
export function shouldApplyLoadResult (input: {
	loadGeneration: number
	currentGeneration: number
	sessionDirty: boolean
	result: LoadResult
}): boolean {
	if (input.loadGeneration !== input.currentGeneration) return false
	if (input.sessionDirty) return false
	return (
		input.result.status === 'valid' ||
		input.result.status === 'missing' ||
		input.result.status === 'unavailable' ||
		input.result.status === 'corrupt' ||
		input.result.status === 'unsupported_version'
	)
}

/** Map a LoadResult to a concise UI status (before user edits). */
export function statusFromLoadResult (result: LoadResult): PersistenceUiStatus {
	switch (result.status) {
		case 'valid':
			return 'saved'
		case 'missing':
			return 'missing'
		case 'unavailable':
			return 'unavailable'
		case 'corrupt':
			return 'corrupt'
		case 'unsupported_version':
			return 'unsupported'
		default:
			return 'idle'
	}
}

/**
 * Build the default seed workspace fingerprint used to detect whether the
 * user has changed anything since hydration (avoids saving untouched landings).
 */
export function fingerprintWorkspace (workspace: PersistedWorkspace): string {
	return JSON.stringify(workspace)
}
