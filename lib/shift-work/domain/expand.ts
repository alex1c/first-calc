/**
 * Bounded WorkInterval expansion for a reporting range.
 *
 * Public expansion enforces the approved 366-day limit with no caller bypass.
 * Internal calendar-grid expansion accepts only derived internal civil dates
 * and a fixed 400-day allowance (not an arbitrary public override).
 *
 * Provenance: web-native (Architecture §6.8–§6.9, vectors A–F; Phase 1B.1).
 */

import { resolveEffectiveAssignment } from './assignment'
import {
	LOOKBACK_DAYS,
	MAX_CALENDAR_EXPANSION_DAYS,
	MAX_EXPANSION_INTERVALS,
	MAX_NOMINAL_DURATION_MINUTES,
	MAX_REPORTING_RANGE_DAYS,
	MINUTES_PER_CIVIL_DAY,
} from './constants'
import {
	addCalendarDays,
	assertInternalCivilDate,
	assertPublicCivilDate,
	calendarDaysBetween,
} from './dates'
import { isShiftWorkDomainError, ShiftWorkDomainError } from './errors'
import {
	clippedElapsedMinutes,
	intervalsOverlap,
	resolveWorkInterval,
} from './interval'
import { assertWorkSchedule } from './schedule'
import {
	createCivilDayBoundsCache,
	getCivilDayBoundsCached,
} from './occupancy'
import {
	civilDateExistsInTimeZone,
	civilDateFromUtcMs,
	instantStringToUtcMs,
	startOfCivilDayUtcMs,
	withTimezoneResolveCache,
} from './timezone'
import type {
	AssignmentOverrideMap,
	ReportingRange,
	WorkInterval,
	WorkSchedule,
} from './types'

export type ExpansionResult = {
	intervals: WorkInterval[]
	reportingStartUtcMs: number
	reportingEndUtcMs: number
	candidateDates: string[]
}

function assertFinitePositiveIntegerLimit (value: number, label: string): void {
	if (!Number.isInteger(value) || !Number.isFinite(value) || value <= 0) {
		throw new ShiftWorkDomainError(
			'INVALID_REPORTING_RANGE',
			`${label} must be a finite positive integer`,
		)
	}
}

/**
 * Public reporting/export range: both endpoints must be public dates and the
 * inclusive span must be ≤ MAX_REPORTING_RANGE_DAYS.
 */
export function assertPublicReportingRange (range: ReportingRange): void {
	assertPublicCivilDate(range.from)
	assertPublicCivilDate(range.to)
	if (calendarDaysBetween(range.from, range.to) < 0) {
		throw new ShiftWorkDomainError(
			'INVALID_REPORTING_RANGE',
			`Reporting from must be on or before to (${range.from}…${range.to})`,
		)
	}
	const span = calendarDaysBetween(range.from, range.to) + 1
	assertFinitePositiveIntegerLimit(MAX_REPORTING_RANGE_DAYS, 'Reporting max')
	if (span > MAX_REPORTING_RANGE_DAYS) {
		throw new ShiftWorkDomainError(
			'INVALID_REPORTING_RANGE',
			`Reporting range spans ${span} days; max is ${MAX_REPORTING_RANGE_DAYS}`,
		)
	}
	// Endpoints must exist; interior skipped days are rejected by occupancy /
	// projection helpers when those dates are enumerated.
	if (!civilDateExistsInTimeZone(range.from, range.reportingTimezone)) {
		throw new ShiftWorkDomainError(
			'NONEXISTENT_REPORTING_DATE',
			`Civil date ${range.from} does not exist in timezone ${range.reportingTimezone}`,
		)
	}
	if (!civilDateExistsInTimeZone(range.to, range.reportingTimezone)) {
		throw new ShiftWorkDomainError(
			'NONEXISTENT_REPORTING_DATE',
			`Civil date ${range.to} does not exist in timezone ${range.reportingTimezone}`,
		)
	}
}

/**
 * Internal calendar-grid range: endpoints may be internal derived dates;
 * span capped at MAX_CALENDAR_EXPANSION_DAYS.
 */
export function assertInternalCalendarRange (range: ReportingRange): void {
	assertInternalCivilDate(range.from)
	assertInternalCivilDate(range.to)
	if (calendarDaysBetween(range.from, range.to) < 0) {
		throw new ShiftWorkDomainError(
			'INVALID_REPORTING_RANGE',
			`Calendar range from must be on or before to (${range.from}…${range.to})`,
		)
	}
	const span = calendarDaysBetween(range.from, range.to) + 1
	if (span > MAX_CALENDAR_EXPANSION_DAYS) {
		throw new ShiftWorkDomainError(
			'INVALID_REPORTING_RANGE',
			`Calendar range spans ${span} days; max is ${MAX_CALENDAR_EXPANSION_DAYS}`,
		)
	}
}

/**
 * Reject reporting windows that include a skipped/nonexistent civil day
 * in the reporting timezone (e.g. Pacific/Apia 2011-12-30).
 * Used by statistics / civil-range projection; not on the hot calendar path.
 */
export function assertNoNonexistentReportingDates (range: ReportingRange): void {
	const cache = createCivilDayBoundsCache()
	let cursor = range.from
	for (;;) {
		try {
			getCivilDayBoundsCached(cursor, range.reportingTimezone, cache)
		} catch (error) {
			if (
				isShiftWorkDomainError(error) &&
				error.code === 'NONEXISTENT_REPORTING_DATE'
			) {
				throw error
			}
			throw error
		}
		if (cursor === range.to) {
			break
		}
		cursor = addCalendarDays(cursor, 1)
	}
}

/**
 * Inclusive civil from/to → half-open instant range in reportingTimezone.
 * Exclusive end uses startOfCivilDay on the day after `to` (gap-forward OK).
 */
export function reportingRangeToUtcBounds (
	range: ReportingRange,
): { startUtcMs: number; endUtcMs: number } {
	const start = startOfCivilDayUtcMs(range.from, range.reportingTimezone)
	const dayAfterTo = addCalendarDays(range.to, 1)
	assertInternalCivilDate(dayAfterTo)
	const end = startOfCivilDayUtcMs(dayAfterTo, range.reportingTimezone)
	return { startUtcMs: start, endUtcMs: end }
}

/**
 * Candidate assignment start dates in the **schedule** timezone timeline.
 * @internal — not part of the production public barrel (Phase 1B.2).
 */
function listCandidateAssignmentDates (
	range: ReportingRange,
	scheduleTimezone: string,
): string[] {
	const { startUtcMs, endUtcMs } = reportingRangeToUtcBounds(range)
	const scheduleStartCivil = civilDateFromUtcMs(startUtcMs, scheduleTimezone)
	const scheduleEndCivilExclusive = civilDateFromUtcMs(endUtcMs, scheduleTimezone)
	const forwardDays =
		Math.ceil(MAX_NOMINAL_DURATION_MINUTES / MINUTES_PER_CIVIL_DAY) + 2
	const first = addCalendarDays(scheduleStartCivil, -LOOKBACK_DAYS)
	let last = addCalendarDays(scheduleEndCivilExclusive, forwardDays)
	if (calendarDaysBetween(first, last) < 0) {
		last = first
	}
	assertInternalCivilDate(first)
	assertInternalCivilDate(last)

	const dates: string[] = []
	let cursor = first
	while (calendarDaysBetween(cursor, last) >= 0) {
		dates.push(cursor)
		if (dates.length > MAX_EXPANSION_INTERVALS) {
			throw new ShiftWorkDomainError(
				'EXPANSION_LIMIT_EXCEEDED',
				`Candidate date enumeration exceeded ${MAX_EXPANSION_INTERVALS}`,
			)
		}
		cursor = addCalendarDays(cursor, 1)
	}
	return dates
}

function expandCore (
	schedule: WorkSchedule,
	range: ReportingRange,
	overrides: AssignmentOverrideMap,
): ExpansionResult {
	return withTimezoneResolveCache(() => {
		const { startUtcMs, endUtcMs } = reportingRangeToUtcBounds(range)
		const candidateDates = listCandidateAssignmentDates(
			range,
			schedule.timezone,
		)
		const intervals: WorkInterval[] = []

		for (const assignmentDate of candidateDates) {
			const assignment = resolveEffectiveAssignment(
				schedule,
				assignmentDate,
				overrides,
			)
			if (!assignment.createsWorkInterval) {
				continue
			}
			const resolved = resolveWorkInterval(schedule, assignment)
			if (!resolved.ok) {
				throw resolved.error
			}
			const interval = resolved.interval
			const iStart = instantStringToUtcMs(interval.startInstant)
			const iEnd = instantStringToUtcMs(interval.endInstant)
			if (iStart < endUtcMs && iEnd > startUtcMs) {
				intervals.push(interval)
				if (intervals.length > MAX_EXPANSION_INTERVALS) {
					throw new ShiftWorkDomainError(
						'EXPANSION_LIMIT_EXCEEDED',
						`Expanded intervals exceeded ${MAX_EXPANSION_INTERVALS}`,
					)
				}
			}
		}

		intervals.sort(
			(a, b) =>
				instantStringToUtcMs(a.startInstant) -
				instantStringToUtcMs(b.startInstant),
		)

		for (let i = 0; i < intervals.length; i += 1) {
			for (let j = i + 1; j < intervals.length; j += 1) {
				if (intervalsOverlap(intervals[i]!, intervals[j]!)) {
					throw new ShiftWorkDomainError(
						'OVERLAPPING_ASSIGNMENTS',
						`Overlapping assignments ${intervals[i]!.assignmentId} and ${intervals[j]!.assignmentId}`,
					)
				}
				if (
					instantStringToUtcMs(intervals[j]!.startInstant) >=
					instantStringToUtcMs(intervals[i]!.endInstant)
				) {
					break
				}
			}
		}

		return {
			intervals,
			reportingStartUtcMs: startUtcMs,
			reportingEndUtcMs: endUtcMs,
			candidateDates,
		}
	})
}

/**
 * Public reporting/export expansion — hard 366-day ceiling, no bypass.
 * Scans inclusive civil dates for skipped/nonexistent reporting days.
 */
export function expandWorkIntervals (
	schedule: WorkSchedule,
	range: ReportingRange,
	overrides: AssignmentOverrideMap = {},
): ExpansionResult {
	assertWorkSchedule(schedule)
	assertPublicReportingRange(range)
	assertNoNonexistentReportingDates(range)
	return expandCore(schedule, range, overrides)
}

/**
 * Internal calendar-grid expansion for derived adjacent-month cells.
 * Accepts internal civil dates; fixed 400-day span.
 * Not re-exported from the domain barrel (Phase 1B.2) — calendar.ts only.
 */
export function expandWorkIntervalsForCalendarGrid (
	schedule: WorkSchedule,
	range: ReportingRange,
	overrides: AssignmentOverrideMap = {},
): ExpansionResult {
	assertWorkSchedule(schedule)
	assertInternalCalendarRange(range)
	return expandCore(schedule, range, overrides)
}

export function sumClippedElapsedMinutes (
	intervals: readonly WorkInterval[],
	rangeStartUtcMs: number,
	rangeEndUtcMs: number,
): number {
	let total = 0
	for (const interval of intervals) {
		total += clippedElapsedMinutes(interval, rangeStartUtcMs, rangeEndUtcMs)
	}
	return total
}
