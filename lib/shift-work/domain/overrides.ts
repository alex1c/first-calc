/**
 * Assignment-date-scoped overrides (Architecture §7).
 *
 * Intentional web adaptation vs mobile day-cell `getEffectiveDay`:
 * an Off override on Tuesday does not cancel Monday's overnight shift.
 *
 * Provenance: concepts from mobile src/domain/overrides.ts @ b75d5cd… — ADAPT.
 */

import { MAX_OVERRIDE_ENTRIES } from './constants'
import { assertPublicCivilDate } from './dates'
import { ShiftWorkDomainError } from './errors'
import type {
	AssignmentOverride,
	AssignmentOverrideMap,
} from './types'

export function emptyOverrideMap (): AssignmentOverrideMap {
	return {}
}

export function assertAssignmentOverride (
	override: AssignmentOverride,
): AssignmentOverride {
	if (!override || typeof override !== 'object') {
		throw new ShiftWorkDomainError(
			'INVALID_OVERRIDE',
			'Override must be an object',
		)
	}
	assertPublicCivilDate(override.assignmentDate)
	if (override.kind !== 'replace' && override.kind !== 'cancel') {
		throw new ShiftWorkDomainError(
			'INVALID_OVERRIDE',
			`Unknown override kind: ${String((override as { kind?: unknown }).kind)}`,
		)
	}
	if (override.kind === 'replace') {
		if (
			typeof override.shiftDefinitionId !== 'string' ||
			override.shiftDefinitionId.length === 0
		) {
			throw new ShiftWorkDomainError(
				'INVALID_OVERRIDE',
				`Replace override on ${override.assignmentDate} requires shiftDefinitionId`,
			)
		}
		if (
			override.breakMinutes !== undefined &&
			(!Number.isInteger(override.breakMinutes) ||
				override.breakMinutes < 0 ||
				!Number.isFinite(override.breakMinutes))
		) {
			throw new ShiftWorkDomainError(
				'INVALID_OVERRIDE',
				`Invalid breakMinutes on override ${override.assignmentDate}`,
			)
		}
		if (
			override.nominalDurationMinutes !== undefined &&
			override.nominalDurationMinutes !== null &&
			(!Number.isInteger(override.nominalDurationMinutes) ||
				override.nominalDurationMinutes <= 0 ||
				!Number.isFinite(override.nominalDurationMinutes))
		) {
			throw new ShiftWorkDomainError(
				'INVALID_OVERRIDE',
				`Invalid nominalDurationMinutes on override ${override.assignmentDate}`,
			)
		}
	}
	return override
}

/**
 * Validate an override map shape: max 2000 entries, key/date consistency,
 * known discriminants only.
 */
export function assertOverrideMap (
	overrides: AssignmentOverrideMap,
): AssignmentOverrideMap {
	if (!overrides || typeof overrides !== 'object' || Array.isArray(overrides)) {
		throw new ShiftWorkDomainError(
			'INVALID_OVERRIDE',
			'Override map must be a plain object',
		)
	}
	const keys = Object.keys(overrides)
	if (keys.length > MAX_OVERRIDE_ENTRIES) {
		throw new ShiftWorkDomainError(
			'INVALID_OVERRIDE',
			`Override map exceeds maximum of ${MAX_OVERRIDE_ENTRIES} entries`,
		)
	}
	for (const key of keys) {
		const override = overrides[key]
		if (override == null) {
			throw new ShiftWorkDomainError(
				'INVALID_OVERRIDE',
				`Override map has null entry for key ${key}`,
			)
		}
		assertAssignmentOverride(override)
		if (override.assignmentDate !== key) {
			throw new ShiftWorkDomainError(
				'INVALID_OVERRIDE',
				`Override key ${key} does not match assignmentDate ${override.assignmentDate}`,
			)
		}
	}
	return overrides
}

/**
 * Raw upsert without schedule conflict validation.
 * Prefer applyValidatedOverride from validate-schedule for public mutations.
 * @internal
 */
export function upsertOverride (
	overrides: AssignmentOverrideMap,
	override: AssignmentOverride,
): AssignmentOverrideMap {
	assertOverrideMap(overrides)
	assertAssignmentOverride(override)
	const next = {
		...overrides,
		[override.assignmentDate]: override,
	}
	assertOverrideMap(next)
	return next
}

/**
 * Raw remove without schedule conflict validation.
 * Prefer removeValidatedOverride from validate-schedule for public mutations.
 * @internal
 */
export function removeOverride (
	overrides: AssignmentOverrideMap,
	assignmentDate: string,
): AssignmentOverrideMap {
	assertOverrideMap(overrides)
	assertPublicCivilDate(assignmentDate)
	if (overrides[assignmentDate] == null) {
		return overrides
	}
	const next = { ...overrides }
	delete next[assignmentDate]
	return next
}

export function cancelAssignmentOverride (
	assignmentDate: string,
): AssignmentOverride {
	return assertAssignmentOverride({
		assignmentDate,
		kind: 'cancel',
	})
}

export function replaceAssignmentOverride (input: {
	assignmentDate: string
	shiftDefinitionId: string
	startTime?: string | null
	nominalDurationMinutes?: number | null
	breakMinutes?: number
	note?: string | null
}): AssignmentOverride {
	return assertAssignmentOverride({
		assignmentDate: input.assignmentDate,
		kind: 'replace',
		shiftDefinitionId: input.shiftDefinitionId,
		startTime: input.startTime,
		nominalDurationMinutes: input.nominalDurationMinutes,
		breakMinutes: input.breakMinutes,
		note: input.note,
	})
}
