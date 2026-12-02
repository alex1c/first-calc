/**
 * Assignment identity and effective assignment resolution.
 *
 * assignmentId is stable per (scheduleId, assignmentDate) and does not embed
 * mutable shiftDefinitionId (Architecture ICS/UID guidance).
 *
 * Provenance: web-native + cycle REUSE from mobile cycle.ts @ b75d5cd…
 */

import { getCycleIndex } from './cycle'
import { assertInternalCivilDate } from './dates'
import { ShiftWorkDomainError } from './errors'
import { getShiftDefinition } from './schedule'
import { assertShiftDefinition } from './shift-definition'
import type {
	AssignmentOverride,
	AssignmentOverrideMap,
	ShiftDefinition,
	WorkSchedule,
} from './types'

export type EffectiveAssignment = {
	assignmentId: string
	assignmentDate: string
	shiftDefinition: ShiftDefinition
	isOverridden: boolean
	/** False when cancelled / off with no work. */
	createsWorkInterval: boolean
}

export function buildAssignmentId (
	scheduleId: string,
	assignmentDate: string,
): string {
	assertInternalCivilDate(assignmentDate)
	return `${scheduleId}__${assignmentDate}`
}

function cycleShiftForDate (
	schedule: WorkSchedule,
	assignmentDate: string,
): ShiftDefinition {
	const index = getCycleIndex(
		schedule.anchorDate,
		schedule.cycle.length,
		assignmentDate,
		schedule.cycleOffset,
	)
	const shiftId = schedule.cycle[index]
	if (shiftId == null) {
		throw new ShiftWorkDomainError(
			'INVALID_SCHEDULE',
			`Missing cycle slot at index ${index}`,
		)
	}
	return getShiftDefinition(schedule, shiftId)
}

function shiftFromReplaceOverride (
	schedule: WorkSchedule,
	override: AssignmentOverride,
): ShiftDefinition {
	if (!override.shiftDefinitionId) {
		throw new ShiftWorkDomainError(
			'INVALID_OVERRIDE',
			`Replace override on ${override.assignmentDate} requires shiftDefinitionId`,
		)
	}
	const base = getShiftDefinition(schedule, override.shiftDefinitionId)
	const merged: ShiftDefinition = {
		...base,
		startTime:
			override.startTime !== undefined ? override.startTime : base.startTime,
		nominalDurationMinutes:
			override.nominalDurationMinutes !== undefined
				? override.nominalDurationMinutes
				: base.nominalDurationMinutes,
		breakMinutes:
			override.breakMinutes !== undefined
				? override.breakMinutes
				: base.breakMinutes,
		countsAsWork: true,
		kind: base.kind === 'off' ? 'work' : base.kind,
	}
	return assertShiftDefinition(merged)
}

/**
 * Resolve the effective assignment that **starts** on `assignmentDate`.
 * Does not describe carry-in occupancy from earlier assignments.
 */
export function resolveEffectiveAssignment (
	schedule: WorkSchedule,
	assignmentDate: string,
	overrides: AssignmentOverrideMap = {},
): EffectiveAssignment {
	assertInternalCivilDate(assignmentDate)
	const assignmentId = buildAssignmentId(schedule.id, assignmentDate)
	const override = overrides[assignmentDate]

	if (override?.kind === 'cancel') {
		return {
			assignmentId,
			assignmentDate,
			shiftDefinition: {
				id: `${schedule.id}__cancelled`,
				shortName: 'Off',
				kind: 'off',
				startTime: null,
				nominalDurationMinutes: null,
				breakMinutes: 0,
				colorToken: 'off',
				countsAsWork: false,
			},
			isOverridden: true,
			createsWorkInterval: false,
		}
	}

	if (override?.kind === 'replace') {
		const shiftDefinition = shiftFromReplaceOverride(schedule, override)
		return {
			assignmentId,
			assignmentDate,
			shiftDefinition,
			isOverridden: true,
			createsWorkInterval: shiftDefinition.countsAsWork,
		}
	}

	const shiftDefinition = cycleShiftForDate(schedule, assignmentDate)
	return {
		assignmentId,
		assignmentDate,
		shiftDefinition,
		isOverridden: false,
		createsWorkInterval: shiftDefinition.countsAsWork,
	}
}
