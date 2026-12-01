/**
 * Map live calendar UI state ↔ PersistedWorkspace without touching domain math.
 */

import type { AssignmentOverrideMap } from '@/lib/shift-work/domain'
import type { CustomCycleDraft } from '@/lib/shift-work/ui-custom-cycle'
import type { ShiftCalendarConfig } from '@/lib/shift-work/ui-schedule-config'
import { WORKSPACE_SCHEMA_VERSION } from './constants'
import { cloneWorkspace } from './validate-workspace'
import type { PersistedPreferences, PersistedWorkspace } from './types'

export type CalendarPersistableState = {
	scheduleId: string
	config: ShiftCalendarConfig
	customDraft: CustomCycleDraft | null
	nurseTemplateId: string | null
	fifoTemplateId: string | null
	overrides: AssignmentOverrideMap
	preferences: PersistedPreferences
}

/** Build a versioned workspace snapshot from calendar React state. */
export function workspaceFromUiState (
	state: CalendarPersistableState,
): PersistedWorkspace {
	return cloneWorkspace({
		schemaVersion: WORKSPACE_SCHEMA_VERSION,
		scheduleId: state.scheduleId,
		config: { ...state.config },
		customDraft: state.customDraft
			? (JSON.parse(JSON.stringify(state.customDraft)) as CustomCycleDraft)
			: null,
		nurseTemplateId: state.nurseTemplateId,
		fifoTemplateId: state.fifoTemplateId,
		overrides: JSON.parse(
			JSON.stringify(state.overrides),
		) as AssignmentOverrideMap,
		preferences: { ...state.preferences },
	})
}

/** Create a fresh schedule id for a newly seeded workspace. */
export function createScheduleId (): string {
	if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
		return `sch_${crypto.randomUUID()}`
	}
	return `sch_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`
}

/**
 * Deep equality for workspace payloads used to skip no-op saves and to detect
 * whether landing defaults differ from a restored schedule.
 */
export function workspacesEqual (
	a: PersistedWorkspace,
	b: PersistedWorkspace,
): boolean {
	return JSON.stringify(a) === JSON.stringify(b)
}
