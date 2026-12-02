/**
 * Pure calendar projections for month/year views (no UI).
 *
 * Phase 1B.1: uses internal calendar expansion for adjacent-month cells
 * (1899–2101), projection-local day-boundary cache, and occupancy derived
 * from resolved instants (not assignment-date alone).
 *
 * Provenance: adapted from mobile calendar-grid.ts Monday-first idea
 * @ b75d5cd… — ADAPT (occupancy-based; weekStart parameter).
 */

import {
	addCalendarDays,
	assertPublicCivilDate,
	daysInMonth,
	formatCivilDate,
	mondayFirstWeekday,
	sundayFirstWeekday,
} from './dates'
import { expandWorkIntervals, expandWorkIntervalsForCalendarGrid } from './expand'
import { ShiftWorkDomainError } from './errors'
import {
	civilDatesOccupiedByInterval,
	createCivilDayBoundsCache,
	getCivilDayBoundsCached,
	type CivilDayBoundsCache,
} from './occupancy'
import { isShiftWorkDomainError } from './errors'
import { withTimezoneResolveCache } from './timezone'
import type {
	AssignmentOverrideMap,
	CalendarDayProjection,
	WorkInterval,
	WorkSchedule,
} from './types'

function monthGridBounds (
	schedule: WorkSchedule,
	year: number,
	month: number,
): { first: string; last: string; gridStart: string; gridEnd: string } {
	const first = formatCivilDate(year, month, 1)
	assertPublicCivilDate(first)
	const lastDay = daysInMonth(year, month)
	const last = formatCivilDate(year, month, lastDay)
	const weekdayIndex =
		schedule.weekStart === 1
			? mondayFirstWeekday(first)
			: sundayFirstWeekday(first)
	const gridStart = addCalendarDays(first, -weekdayIndex)
	const gridEnd = addCalendarDays(gridStart, 41)
	return { first, last, gridStart, gridEnd }
}

type OccupancyIndex = {
	/** assignmentIds occupying each civil date */
	occupyingIdsByDate: Map<string, string[]>
	/** assignmentIds starting on each civil date */
	startsByDate: Map<string, string[]>
	/** assignmentDate by assignmentId — for carry-in detection */
	assignmentDateById: Map<string, string>
}

/**
 * Build an occupancy index for all civil dates touched by intervals in
 * `timeZone`, using a projection-local bounds cache.
 */
function buildOccupancyIndex (
	intervals: readonly WorkInterval[],
	timeZone: string,
	cache: CivilDayBoundsCache,
): OccupancyIndex {
	const occupyingIdsByDate = new Map<string, string[]>()
	const startsByDate = new Map<string, string[]>()
	const assignmentDateById = new Map<string, string>()
	for (const interval of intervals) {
		assignmentDateById.set(interval.assignmentId, interval.assignmentDate)
		const startList = startsByDate.get(interval.assignmentDate) ?? []
		startList.push(interval.assignmentId)
		startsByDate.set(interval.assignmentDate, startList)
		for (const date of civilDatesOccupiedByInterval(interval, timeZone, cache)) {
			const occ = occupyingIdsByDate.get(date) ?? []
			occ.push(interval.assignmentId)
			occupyingIdsByDate.set(date, occ)
		}
	}
	return { occupyingIdsByDate, startsByDate, assignmentDateById }
}

function buildDayProjectionFromIndex (
	date: string,
	timeZone: string,
	index: OccupancyIndex,
	cache: CivilDayBoundsCache,
	inCurrentMonth?: boolean,
): CalendarDayProjection {
	// Ensure the civil day exists (cached); skipped dates are never free/occupied.
	try {
		getCivilDayBoundsCached(date, timeZone, cache)
	} catch (error) {
		if (
			isShiftWorkDomainError(error) &&
			error.code === 'NONEXISTENT_REPORTING_DATE'
		) {
			throw error
		}
		throw error
	}
	const occupyingIds = index.occupyingIdsByDate.get(date) ?? []
	const startingIds = index.startsByDate.get(date) ?? []
	const isOccupied = occupyingIds.length > 0
	const hasCarryIn = occupyingIds.some((id) => {
		const assignmentDate = index.assignmentDateById.get(id)
		return assignmentDate != null && assignmentDate !== date
	})
	return {
		date,
		inCurrentMonth,
		isOccupied,
		isFullyFree: !isOccupied,
		hasAssignmentStart: startingIds.length > 0,
		hasCarryIn,
		assignmentIdsStarting: startingIds,
		intervalIdsOccupying: occupyingIds,
	}
}

function projectMonthFromIntervals (
	schedule: WorkSchedule,
	year: number,
	month: number,
	intervals: readonly WorkInterval[],
	cache: CivilDayBoundsCache,
	index?: OccupancyIndex,
): CalendarDayProjection[] {
	const { first, last, gridStart } = monthGridBounds(schedule, year, month)
	const occupancy =
		index ??
		buildOccupancyIndex(intervals, schedule.timezone, cache)
	const cells: CalendarDayProjection[] = []
	for (let i = 0; i < 42; i += 1) {
		const date = addCalendarDays(gridStart, i)
		cells.push(
			buildDayProjectionFromIndex(
				date,
				schedule.timezone,
				occupancy,
				cache,
				date >= first && date <= last,
			),
		)
	}
	return cells
}

/**
 * Six-week month grid. weekStart 1 = Monday-first (default), 0 = Sunday-first.
 * Adjacent cells may use internal dates (1899–2101); they are not public inputs.
 */
export function projectMonthCalendar (
	schedule: WorkSchedule,
	year: number,
	month: number,
	overrides: AssignmentOverrideMap = {},
): CalendarDayProjection[] {
	if (!Number.isInteger(year) || month < 1 || month > 12) {
		throw new ShiftWorkDomainError(
			'INVALID_ARGUMENT',
			`Invalid year/month: ${year}-${month}`,
		)
	}
	const { gridStart, gridEnd } = monthGridBounds(schedule, year, month)
	return withTimezoneResolveCache(() => {
		const cache = createCivilDayBoundsCache()
		const expansion = expandWorkIntervalsForCalendarGrid(
			schedule,
			{
				from: gridStart,
				to: gridEnd,
				reportingTimezone: schedule.timezone,
			},
			overrides,
		)
		return projectMonthFromIntervals(
			schedule,
			year,
			month,
			expansion.intervals,
			cache,
		)
	})
}

export function projectYearCalendar (
	schedule: WorkSchedule,
	year: number,
	overrides: AssignmentOverrideMap = {},
): CalendarDayProjection[][] {
	if (!Number.isInteger(year)) {
		throw new ShiftWorkDomainError(
			'INVALID_ARGUMENT',
			`Invalid year: ${year}`,
		)
	}
	const jan = monthGridBounds(schedule, year, 1)
	const dec = monthGridBounds(schedule, year, 12)
	return withTimezoneResolveCache(() => {
		const cache = createCivilDayBoundsCache()
		const expansion = expandWorkIntervalsForCalendarGrid(
			schedule,
			{
				from: jan.gridStart,
				to: dec.gridEnd,
				reportingTimezone: schedule.timezone,
			},
			overrides,
		)
		const index = buildOccupancyIndex(
			expansion.intervals,
			schedule.timezone,
			cache,
		)
		const months: CalendarDayProjection[][] = []
		for (let month = 1; month <= 12; month += 1) {
			months.push(
				projectMonthFromIntervals(
					schedule,
					year,
					month,
					expansion.intervals,
					cache,
					index,
				),
			)
		}
		return months
	})
}

/**
 * Project each civil day in an inclusive public range.
 */
export function projectCivilDateRange (
	schedule: WorkSchedule,
	from: string,
	to: string,
	overrides: AssignmentOverrideMap = {},
	reportingTimezone: string = schedule.timezone,
): CalendarDayProjection[] {
	assertPublicCivilDate(from)
	assertPublicCivilDate(to)
	const cache = createCivilDayBoundsCache()
	const expansion = expandWorkIntervals(
		schedule,
		{ from, to, reportingTimezone },
		overrides,
	)
	const index = buildOccupancyIndex(
		expansion.intervals,
		reportingTimezone,
		cache,
	)
	const days: CalendarDayProjection[] = []
	let cursor = from
	for (;;) {
		days.push(
			buildDayProjectionFromIndex(cursor, reportingTimezone, index, cache),
		)
		if (cursor === to) {
			break
		}
		cursor = addCalendarDays(cursor, 1)
	}
	return days
}
