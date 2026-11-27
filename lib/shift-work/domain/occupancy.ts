/**
 * Civil-date occupancy from half-open WorkIntervals.
 *
 * Provenance: web-native (Architecture §6.3, §6.5; Phase 1B.1 cross-TZ fix).
 */

import { addCalendarDays, calendarDaysBetween } from './dates'
import { ShiftWorkDomainError } from './errors'
import {
	intervalEndUtcMs,
	intervalStartUtcMs,
} from './interval'
import {
	civilDateExistsInTimeZone,
	civilDateFromUtcMs,
	civilDayBoundsUtcMs,
} from './timezone'
import type { WorkInterval } from './types'

/** Projection-local day-boundary cache — never shared across operations. */
export type CivilDayBoundsCache = Map<
	string,
	{ startUtcMs: number; endUtcMs: number }
>

function cacheKey (civilDate: string, timeZone: string): string {
	return `${timeZone}|${civilDate}`
}

export function createCivilDayBoundsCache (): CivilDayBoundsCache {
	return new Map()
}

export function getCivilDayBoundsCached (
	civilDate: string,
	timeZone: string,
	cache?: CivilDayBoundsCache,
): { startUtcMs: number; endUtcMs: number } {
	if (!cache) {
		return civilDayBoundsUtcMs(civilDate, timeZone)
	}
	const key = cacheKey(civilDate, timeZone)
	const hit = cache.get(key)
	if (hit) {
		return hit
	}
	const bounds = civilDayBoundsUtcMs(civilDate, timeZone)
	cache.set(key, bounds)
	return bounds
}

/**
 * True when interval overlaps the half-open local civil day in `timeZone`.
 * Nonexistent civil days throw NONEXISTENT_REPORTING_DATE.
 */
export function intervalOccupiesCivilDate (
	interval: WorkInterval,
	civilDate: string,
	timeZone: string,
	cache?: CivilDayBoundsCache,
): boolean {
	const { startUtcMs, endUtcMs } = getCivilDayBoundsCached(
		civilDate,
		timeZone,
		cache,
	)
	return (
		intervalStartUtcMs(interval) < endUtcMs &&
		intervalEndUtcMs(interval) > startUtcMs
	)
}

/**
 * Union of occupied civil dates for intervals within [from, to] inclusive,
 * evaluated in `timeZone` (typically reporting timezone).
 * Skipped/nonexistent civil dates are rejected, never counted as free.
 */
export function collectOccupiedCivilDates (
	intervals: readonly WorkInterval[],
	from: string,
	to: string,
	timeZone: string,
	cache?: CivilDayBoundsCache,
): string[] {
	const occupied = new Set<string>()
	const dayCache = cache ?? createCivilDayBoundsCache()
	let cursor = from
	while (calendarDaysBetween(cursor, to) >= 0) {
		if (!civilDateExistsInTimeZone(cursor, timeZone)) {
			throw new ShiftWorkDomainError(
				'NONEXISTENT_REPORTING_DATE',
				`Civil date ${cursor} does not exist in timezone ${timeZone}`,
			)
		}
		for (const interval of intervals) {
			if (intervalOccupiesCivilDate(interval, cursor, timeZone, dayCache)) {
				occupied.add(cursor)
				break
			}
		}
		if (calendarDaysBetween(cursor, to) === 0) {
			break
		}
		cursor = addCalendarDays(cursor, 1)
	}
	return [...occupied].sort()
}

/**
 * All civil dates occupied by a single interval in `timeZone`
 * (may extend outside a reporting window).
 *
 * Both first and last civil dates are derived from resolved instants in the
 * supplied timezone — never from assignmentDate alone.
 */
export function civilDatesOccupiedByInterval (
	interval: WorkInterval,
	timeZone: string,
	cache?: CivilDayBoundsCache,
): string[] {
	const startMs = intervalStartUtcMs(interval)
	const lastMs = intervalEndUtcMs(interval) - 1
	if (lastMs < startMs) {
		return []
	}
	const startDate = civilDateFromUtcMs(startMs, timeZone)
	const endDate = civilDateFromUtcMs(lastMs, timeZone)
	const dayCache = cache ?? createCivilDayBoundsCache()
	const dates: string[] = []
	let cursor = startDate
	while (calendarDaysBetween(cursor, endDate) >= 0) {
		if (intervalOccupiesCivilDate(interval, cursor, timeZone, dayCache)) {
			dates.push(cursor)
		}
		if (calendarDaysBetween(cursor, endDate) === 0) {
			break
		}
		cursor = addCalendarDays(cursor, 1)
	}
	return dates
}
