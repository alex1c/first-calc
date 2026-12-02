/**
 * Work schedule validation and helpers (Phase 1B).
 *
 * Provenance: adapted from mobile src/domain/schedule.ts
 * @ b75d5cdeb091d64eca396b158c62482d1fe91e5f — ADAPT (timezone, offset, revision).
 */

import { assertCycleLength, assertCycleOffset } from './cycle'
import { assertPublicCivilDate } from './dates'
import { ShiftWorkDomainError } from './errors'
import { assertShiftDefinition } from './shift-definition'
import { assertTimeZone } from './timezone'
import type { ShiftDefinition, WorkSchedule } from './types'

export function indexShiftDefinitions (
	definitions: readonly ShiftDefinition[],
): Map<string, ShiftDefinition> {
	const map = new Map<string, ShiftDefinition>()
	for (const definition of definitions) {
		assertShiftDefinition(definition)
		if (map.has(definition.id)) {
			throw new ShiftWorkDomainError(
				'INVALID_SCHEDULE',
				`Duplicate shift definition id: ${definition.id}`,
			)
		}
		map.set(definition.id, definition)
	}
	return map
}

export function assertWorkSchedule (schedule: WorkSchedule): WorkSchedule {
	if (!schedule || typeof schedule.id !== 'string' || schedule.id.length === 0) {
		throw new ShiftWorkDomainError(
			'INVALID_SCHEDULE',
			'Schedule requires a non-empty id',
		)
	}
	assertPublicCivilDate(schedule.anchorDate)
	assertCycleOffset(schedule.cycleOffset)
	assertCycleLength(schedule.cycle.length)
	assertTimeZone(schedule.timezone)
	if (schedule.weekStart !== 0 && schedule.weekStart !== 1) {
		throw new ShiftWorkDomainError(
			'INVALID_SCHEDULE',
			'weekStart must be 0 (Sunday) or 1 (Monday)',
		)
	}
	const byId = indexShiftDefinitions(schedule.shiftDefinitions)
	for (const shiftId of schedule.cycle) {
		if (!byId.has(shiftId)) {
			throw new ShiftWorkDomainError(
				'INVALID_SCHEDULE',
				`Cycle references unknown shift definition: ${shiftId}`,
			)
		}
	}
	return schedule
}

export function getShiftDefinition (
	schedule: WorkSchedule,
	shiftDefinitionId: string,
): ShiftDefinition {
	const found = schedule.shiftDefinitions.find((item) => item.id === shiftDefinitionId)
	if (!found) {
		throw new ShiftWorkDomainError(
			'INVALID_SCHEDULE',
			`Unknown shift definition: ${shiftDefinitionId}`,
		)
	}
	return found
}
