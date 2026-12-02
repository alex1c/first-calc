/**
 * Explicit success / failure wrappers for Shift Work calendar projections,
 * reporting statistics, and civil-date lookup.
 *
 * A failed calculation must never silently become an empty array, null stats,
 * or a plausible but incorrect reporting window.
 */

import {
	computeScheduleStatistics,
	projectMonthCalendar,
	projectYearCalendar,
	ShiftWorkDomainError,
	type AssignmentOverrideMap,
	type CalendarDayProjection,
	type WorkSchedule,
} from '@/lib/shift-work/domain'
import {
	monthCivilReportingBounds,
	yearCivilReportingBounds,
	type CivilReportingBounds,
} from '@/lib/shift-work/ui-reporting-bounds'
import {
	lookupCivilDate,
	type DayLookupResult,
} from '@/lib/shift-work/ui-date-lookup'

export type CalcOk<T> = { status: 'ok'; value: T }
export type CalcFail = {
	status: 'error'
	message: string
	code?: string
}
export type CalcResult<T> = CalcOk<T> | CalcFail

function failFromUnknown (err: unknown, fallback: string): CalcFail {
	if (err instanceof ShiftWorkDomainError) {
		return {
			status: 'error',
			message: err.message,
			code: err.code,
		}
	}
	return { status: 'error', message: fallback }
}

/** Project a month grid; failures are explicit (never an empty success). */
export function projectMonthSafe (
	schedule: WorkSchedule,
	year: number,
	month: number,
	overrides?: AssignmentOverrideMap,
): CalcResult<CalendarDayProjection[]> {
	try {
		return {
			status: 'ok',
			value: projectMonthCalendar(schedule, year, month, overrides),
		}
	} catch (err) {
		return failFromUnknown(err, 'Month projection failed')
	}
}

/** Project a year overview; failures are explicit. */
export function projectYearSafe (
	schedule: WorkSchedule,
	year: number,
	overrides?: AssignmentOverrideMap,
): CalcResult<CalendarDayProjection[][]> {
	try {
		return {
			status: 'ok',
			value: projectYearCalendar(schedule, year, overrides),
		}
	} catch (err) {
		return failFromUnknown(err, 'Year projection failed')
	}
}

/**
 * Compute reporting statistics for explicit civil bounds.
 * Callers must supply bounds from monthCivilReportingBounds /
 * yearCivilReportingBounds — never from rendered cells.
 */
export function computeReportingSafe (
	schedule: WorkSchedule,
	bounds: CivilReportingBounds,
	overrides?: AssignmentOverrideMap,
): CalcResult<ReturnType<typeof computeScheduleStatistics>> {
	try {
		return {
			status: 'ok',
			value: computeScheduleStatistics(
				schedule,
				{
					from: bounds.from,
					to: bounds.to,
					reportingTimezone: schedule.timezone,
				},
				overrides,
			),
		}
	} catch (err) {
		return failFromUnknown(err, 'Reporting statistics failed')
	}
}

/** Look up a single civil date; failures are distinct from “no selection”. */
export function lookupDateSafe (
	schedule: WorkSchedule,
	date: string,
	overrides?: AssignmentOverrideMap,
): CalcResult<DayLookupResult> {
	try {
		return {
			status: 'ok',
			value: lookupCivilDate(schedule, date, overrides),
		}
	} catch (err) {
		return failFromUnknown(err, 'Date lookup failed')
	}
}

/**
 * Resolve the reporting window for the active calendar view from civil math.
 * Never derives `to` from the last projected cell.
 */
export function reportingBoundsForView (
	view: 'month' | 'year',
	year: number,
	month: number,
): CivilReportingBounds {
	return view === 'year'
		? yearCivilReportingBounds(year)
		: monthCivilReportingBounds(year, month)
}

export {
	monthCivilReportingBounds,
	yearCivilReportingBounds,
}
