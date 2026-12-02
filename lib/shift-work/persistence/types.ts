/**
 * Phase 5A persistence types — Architecture §9 repository contracts.
 *
 * Independent of React and domain math. Domain validation happens when
 * mapping a PersistedWorkspace into a live WorkSchedule.
 */

import type { AssignmentOverrideMap } from '@/lib/shift-work/domain'
import type { CustomCycleDraft } from '@/lib/shift-work/ui-custom-cycle'
import type { ShiftCalendarConfig } from '@/lib/shift-work/ui-schedule-config'

/** Lightweight UI preferences stored alongside the workspace. */
export type PersistedPreferences = {
	view?: 'month' | 'year'
	year?: number
	month?: number
	/**
	 * Calendar week-start preference (0 = Sunday, 1 = Monday).
	 * Locale-independent storage — language switches must not clobber an
	 * explicit user choice (see weekStartSource).
	 */
	weekStart?: 0 | 1
	/** Whether weekStart was chosen explicitly or seeded from locale default. */
	weekStartSource?: 'explicit' | 'locale-default'
}

/**
 * Versioned schedule workspace persisted in the browser.
 * Pure data — no WorkSchedule instances or domain clocks.
 */
export type PersistedWorkspace = {
	schemaVersion: 1
	/** Stable schedule identity preserved across backup round-trips. */
	scheduleId: string
	config: ShiftCalendarConfig
	customDraft: CustomCycleDraft | null
	nurseTemplateId: string | null
	fifoTemplateId: string | null
	overrides: AssignmentOverrideMap
	preferences: PersistedPreferences
}

/** Versioned localStorage envelope wrapping a workspace. */
export type StorageEnvelope = {
	storageVersion: 1
	revision: number
	updatedAt: string
	workspace: PersistedWorkspace
}

export type LoadResult =
	| { status: 'missing' }
	| { status: 'valid'; workspace: PersistedWorkspace; revision: number }
	| { status: 'unavailable'; reason: string }
	| { status: 'corrupt'; rawPreserved: true }
	| { status: 'unsupported_version'; version: number; rawPreserved: true }

export type SaveResult =
	| { status: 'success'; revision: number }
	| { status: 'validation_failure'; errors: string[] }
	| { status: 'quota_failure' }
	| { status: 'storage_unavailable' }
	| { status: 'write_failure'; reason: string }
	| { status: 'revision_conflict'; currentRevision: number }

/**
 * Asynchronous schedule repository (Architecture §9.2).
 * Implementations must never report success after a failed write.
 */
export interface ShiftWorkStorage {
	loadWorkspace (): Promise<LoadResult>
	saveWorkspace (
		workspace: PersistedWorkspace,
		expectedRevision: number | null,
	): Promise<SaveResult>
	clearWorkspace (): Promise<SaveResult>
}

/** Public backup interchange document (distinct from StorageEnvelope). */
export type BackupDocument = {
	formatId: typeof import('./constants').BACKUP_FORMAT_ID
	formatVersion: number
	exportedAt: string
	schedule: PersistedWorkspace
	overrides: AssignmentOverrideMap
}

export type BackupParseResult =
	| { status: 'ok'; document: BackupDocument; preview: BackupPreview }
	| { status: 'invalid'; errors: string[] }
	| { status: 'unsupported_version'; version: number }
	| { status: 'too_large' }

/** User-facing restore preview before explicit confirmation. */
export type BackupPreview = {
	scheduleId: string
	presetId: string
	anchorDate: string
	timezone: string
	cycleOffset: number
	hasCustomDraft: boolean
	customSlotCount: number
	overrideCount: number
	nurseTemplateId: string | null
	fifoTemplateId: string | null
	exportedAt: string
}

/**
 * Conflict-handling strategy (Architecture §9.3.1).
 *
 * Fail-closed with a user-visible banner. We do **not** claim atomic
 * compare-and-swap from localStorage — revision checks are best-effort.
 */
export type ConflictStrategy = 'fail_closed_banner'
