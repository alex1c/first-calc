/**
 * Shift definition validation (Phase 1B).
 *
 * Provenance: web contract + concepts from mobile shift-types
 * @ b75d5cdeb091d64eca396b158c62482d1fe91e5f — ADAPT.
 */

import { isValidClockTime } from './clock'
import { MAX_NOMINAL_DURATION_MINUTES } from './constants'
import { ShiftWorkDomainError } from './errors'
import type { ShiftDefinition, ShiftKind } from './types'

const KINDS: ReadonlySet<string> = new Set([
	'day',
	'evening',
	'night',
	'work',
	'off',
	'custom',
])

export function isShiftKind (value: string): value is ShiftKind {
	return KINDS.has(value)
}

export function assertShiftDefinition (
	definition: ShiftDefinition,
): ShiftDefinition {
	if (!definition || typeof definition.id !== 'string' || definition.id.length === 0) {
		throw new ShiftWorkDomainError(
			'INVALID_SHIFT_DEFINITION',
			'Shift definition requires a non-empty id',
		)
	}
	if (
		typeof definition.shortName !== 'string' ||
		definition.shortName.length < 1 ||
		definition.shortName.length > 8
	) {
		throw new ShiftWorkDomainError(
			'INVALID_SHIFT_DEFINITION',
			`Invalid shortName for shift ${definition.id}`,
		)
	}
	if (!isShiftKind(definition.kind)) {
		throw new ShiftWorkDomainError(
			'INVALID_SHIFT_DEFINITION',
			`Invalid kind for shift ${definition.id}`,
		)
	}
	if (typeof definition.countsAsWork !== 'boolean') {
		throw new ShiftWorkDomainError(
			'INVALID_SHIFT_DEFINITION',
			`Shift ${definition.id} requires boolean countsAsWork`,
		)
	}
	if (
		!Number.isInteger(definition.breakMinutes) ||
		definition.breakMinutes < 0 ||
		definition.breakMinutes > MAX_NOMINAL_DURATION_MINUTES
	) {
		throw new ShiftWorkDomainError(
			'INVALID_SHIFT_DEFINITION',
			`Invalid breakMinutes for shift ${definition.id}`,
		)
	}

	if (!definition.countsAsWork) {
		if (definition.startTime != null) {
			throw new ShiftWorkDomainError(
				'INVALID_SHIFT_DEFINITION',
				`Off shift ${definition.id} must not set startTime`,
			)
		}
		if (
			definition.nominalDurationMinutes != null &&
			definition.nominalDurationMinutes !== 0
		) {
			throw new ShiftWorkDomainError(
				'INVALID_SHIFT_DEFINITION',
				`Off shift ${definition.id} must not set a positive nominal duration`,
			)
		}
		return definition
	}

	if (definition.startTime == null || !isValidClockTime(definition.startTime)) {
		throw new ShiftWorkDomainError(
			'INVALID_SHIFT_DEFINITION',
			`Work shift ${definition.id} requires valid startTime HH:mm`,
		)
	}
	if (
		definition.nominalDurationMinutes == null ||
		!Number.isInteger(definition.nominalDurationMinutes) ||
		definition.nominalDurationMinutes <= 0 ||
		definition.nominalDurationMinutes > MAX_NOMINAL_DURATION_MINUTES
	) {
		throw new ShiftWorkDomainError(
			'INVALID_SHIFT_DEFINITION',
			`Work shift ${definition.id} requires nominalDurationMinutes in 1…${MAX_NOMINAL_DURATION_MINUTES}`,
		)
	}
	if (definition.breakMinutes >= definition.nominalDurationMinutes) {
		throw new ShiftWorkDomainError(
			'INVALID_SHIFT_DEFINITION',
			`breakMinutes must be less than nominalDurationMinutes for ${definition.id}`,
		)
	}
	return definition
}

export function netScheduledDurationMinutes (
	definition: ShiftDefinition,
): number {
	if (!definition.countsAsWork || definition.nominalDurationMinutes == null) {
		return 0
	}
	return Math.max(0, definition.nominalDurationMinutes - definition.breakMinutes)
}

/** Build a standard work shift definition. */
export function createWorkShiftDefinition (input: {
	id: string
	shortName: string
	kind: ShiftKind
	startTime: string
	nominalDurationMinutes: number
	breakMinutes?: number
	colorToken?: string
	name?: string
}): ShiftDefinition {
	return assertShiftDefinition({
		id: input.id,
		name: input.name,
		shortName: input.shortName,
		kind: input.kind,
		startTime: input.startTime,
		nominalDurationMinutes: input.nominalDurationMinutes,
		breakMinutes: input.breakMinutes ?? 0,
		colorToken: input.colorToken ?? input.kind,
		countsAsWork: true,
	})
}

export function createOffShiftDefinition (input: {
	id: string
	shortName?: string
	colorToken?: string
}): ShiftDefinition {
	return assertShiftDefinition({
		id: input.id,
		shortName: input.shortName ?? 'Off',
		kind: 'off',
		startTime: null,
		nominalDurationMinutes: null,
		breakMinutes: 0,
		colorToken: input.colorToken ?? 'off',
		countsAsWork: false,
	})
}
