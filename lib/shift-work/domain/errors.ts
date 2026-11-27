/**
 * Typed domain errors for Shift Work foundations.
 *
 * Provenance: web-native. No mobile counterpart.
 * Mobile pin reference: b75d5cdeb091d64eca396b158c62482d1fe91e5f
 */

export type ShiftWorkErrorCode =
	| 'INVALID_CIVIL_DATE'
	| 'PUBLIC_DATE_OUT_OF_RANGE'
	| 'INTERNAL_DATE_OUT_OF_RANGE'
	| 'INVALID_CYCLE_LENGTH'
	| 'INVALID_CYCLE_OFFSET'
	| 'INVALID_CLOCK_TIME'
	| 'INVALID_ARGUMENT'
	| 'INVALID_TIMEZONE'
	| 'UNRESOLVABLE_LOCAL_TIME'
	| 'INVALID_SHIFT_DEFINITION'
	| 'INVALID_SCHEDULE'
	| 'INVALID_OVERRIDE'
	| 'INVALID_INTERVAL'
	| 'OVERLAPPING_ASSIGNMENTS'
	| 'EXPANSION_LIMIT_EXCEEDED'
	| 'INVALID_REPORTING_RANGE'
	| 'NONEXISTENT_REPORTING_DATE'

export class ShiftWorkDomainError extends Error {
	readonly code: ShiftWorkErrorCode

	constructor (code: ShiftWorkErrorCode, message: string) {
		super(message)
		this.name = 'ShiftWorkDomainError'
		this.code = code
	}
}

export function isShiftWorkDomainError (
	value: unknown,
): value is ShiftWorkDomainError {
	return value instanceof ShiftWorkDomainError
}
