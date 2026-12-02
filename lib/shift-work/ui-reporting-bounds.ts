/**
 * Independent civil reporting bounds for Shift Work calendar views.
 *
 * Reporting ranges must never be inferred from rendered projection cells.
 * A failed month/year projection must not collapse the range to a one-day
 * fallback or any other unintended window.
 */

import { daysInMonth, formatCivilDate } from '@/lib/shift-work/domain'

export type CivilReportingBounds = {
	from: string
	to: string
}

/**
 * Inclusive civil-date bounds for a Gregorian month (1–12).
 * Independent of calendar cell arrays and projection success/failure.
 */
export function monthCivilReportingBounds (
	year: number,
	month: number,
): CivilReportingBounds {
	const lastDay = daysInMonth(year, month)
	return {
		from: formatCivilDate(year, month, 1),
		to: formatCivilDate(year, month, lastDay),
	}
}

/**
 * Inclusive civil-date bounds for a full Gregorian year.
 * Leap-year Februaries are handled by daysInMonth when callers need months;
 * the year window is always Jan 1 through Dec 31.
 */
export function yearCivilReportingBounds (year: number): CivilReportingBounds {
	return {
		from: formatCivilDate(year, 1, 1),
		to: formatCivilDate(year, 12, 31),
	}
}
