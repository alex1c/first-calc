/**
 * Deterministic cycle-index foundations.
 *
 * Approved convention (Architecture):
 * index = positiveModulo(daysBetween(anchor, target) + cycleOffset, cycleLength)
 *
 * Provenance:
 * - Mobile source: src/domain/cycle.ts (getCycleIndex without offset)
 * - Immutable SHA: b75d5cdeb091d64eca396b158c62482d1fe91e5f
 * - Classification: REUSE (day-diff + positive modulo) + ADAPT (explicit
 *   cycleOffset; cycle length bounds MIN/MAX_CYCLE_LENGTH; typed errors)
 */

import { MAX_CYCLE_LENGTH, MIN_CYCLE_LENGTH } from './constants'
import {
	assertInternalCivilDate,
	calendarDaysBetween,
	positiveModulo,
} from './dates'
import { ShiftWorkDomainError } from './errors'

/**
 * Validate cycle length against approved web bounds (1…366).
 */
export function assertCycleLength (cycleLength: number): number {
	if (
		!Number.isInteger(cycleLength) ||
		cycleLength < MIN_CYCLE_LENGTH ||
		cycleLength > MAX_CYCLE_LENGTH
	) {
		throw new ShiftWorkDomainError(
			'INVALID_CYCLE_LENGTH',
			`Cycle length must be an integer from ${MIN_CYCLE_LENGTH} to ${MAX_CYCLE_LENGTH}, got ${cycleLength}`,
		)
	}
	return cycleLength
}

/**
 * Validate cycle offset. Any integer is allowed; it is normalized via
 * positiveModulo when computing the index.
 */
export function assertCycleOffset (cycleOffset: number): number {
	if (!Number.isInteger(cycleOffset) || !Number.isFinite(cycleOffset)) {
		throw new ShiftWorkDomainError(
			'INVALID_CYCLE_OFFSET',
			`Cycle offset must be a finite integer, got ${cycleOffset}`,
		)
	}
	return cycleOffset
}

/**
 * Index into a repeating cycle for `targetDate`.
 *
 * @param anchorDate - Cycle origin (internal-representable civil date)
 * @param cycleLength - Number of daily positions (1…366)
 * @param targetDate - Civil date to resolve
 * @param cycleOffset - Added before modulo (crew / position); default 0
 */
export function getCycleIndex (
	anchorDate: string,
	cycleLength: number,
	targetDate: string,
	cycleOffset: number = 0,
): number {
	const length = assertCycleLength(cycleLength)
	const offset = assertCycleOffset(cycleOffset)
	const anchor = assertInternalCivilDate(anchorDate)
	const target = assertInternalCivilDate(targetDate)
	const dayDiff = calendarDaysBetween(anchor, target)
	return positiveModulo(dayDiff + offset, length)
}

/**
 * Resolve the cycle slot value (e.g. shift definition id) for a date.
 * Pure array lookup — does not know shift semantics.
 */
export function resolveCycleSlot <T>(
	anchorDate: string,
	cycle: readonly T[],
	targetDate: string,
	cycleOffset: number = 0,
): T {
	if (cycle.length === 0) {
		throw new ShiftWorkDomainError(
			'INVALID_CYCLE_LENGTH',
			'Cycle must contain at least one position',
		)
	}
	const index = getCycleIndex(
		anchorDate,
		cycle.length,
		targetDate,
		cycleOffset,
	)
	return cycle[index] as T
}
