/**
 * Wall-clock civil datetime arithmetic (timezone-agnostic).
 * Used to derive nominal end from original civil start + nominal minutes
 * before independent IANA resolution (Architecture §6.1).
 *
 * Provenance: web-native (implements approved Phase 0C.2 contract).
 */

import { requireClockTime, formatClockTime } from './clock'
import { MINUTES_PER_CIVIL_DAY } from './constants'
import { addCalendarDays, assertInternalCivilDate } from './dates'
import { ShiftWorkDomainError } from './errors'
import type { CivilDateTime } from './timezone'

export type CivilDateAndClock = {
	date: string
	time: string
}

/**
 * Add whole minutes to a civil date + HH:mm wall clock.
 * Day overflow uses UTC civil-date arithmetic (addCalendarDays).
 */
export function addMinutesToCivilDateTime (
	date: string,
	time: string,
	minutesToAdd: number,
): CivilDateAndClock {
	assertInternalCivilDate(date)
	if (!Number.isInteger(minutesToAdd) || !Number.isFinite(minutesToAdd)) {
		throw new ShiftWorkDomainError(
			'INVALID_ARGUMENT',
			`minutesToAdd must be a finite integer, got ${minutesToAdd}`,
		)
	}
	const clock = requireClockTime(time)
	const startMinutes = clock.hours * 60 + clock.minutes
	const total = startMinutes + minutesToAdd
	const dayDelta = Math.floor(total / MINUTES_PER_CIVIL_DAY)
	let minuteOfDay = total % MINUTES_PER_CIVIL_DAY
	if (minuteOfDay < 0) {
		// Should not occur for non-negative durations; keep safe.
		minuteOfDay += MINUTES_PER_CIVIL_DAY
	}
	const endDate = addCalendarDays(date, dayDelta)
	const hours = Math.floor(minuteOfDay / 60)
	const minutes = minuteOfDay % 60
	return {
		date: endDate,
		time: formatClockTime(hours, minutes),
	}
}

export function civilDateTimeFromDateAndClock (
	date: string,
	time: string,
): CivilDateTime {
	assertInternalCivilDate(date)
	const clock = requireClockTime(time)
	const [year, month, day] = date.split('-').map(Number) as [number, number, number]
	return {
		year,
		month,
		day,
		hours: clock.hours,
		minutes: clock.minutes,
		seconds: 0,
	}
}
