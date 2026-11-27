/**
 * Single-schedule period statistics (Architecture metrics).
 *
 * Provenance: adapted from mobile stats/insights concepts @ b75d5cd… — ADAPT
 * (occupancy + clipping; break not subtracted from clipped elapsed).
 *
 * Phase 1B.1: effective breakMinutes from WorkInterval; nightShiftCount;
 * longestFullyFreeStretch with earliest tie-break.
 */

import {
	assertNoNonexistentReportingDates,
	expandWorkIntervals,
	sumClippedElapsedMinutes,
} from './expand'
import { addCalendarDays, calendarDaysBetween } from './dates'
import {
	collectOccupiedCivilDates,
	createCivilDayBoundsCache,
} from './occupancy'
import type {
	AssignmentOverrideMap,
	FreeStretch,
	ReportingRange,
	ScheduleStatistics,
	WorkSchedule,
} from './types'

function longestFullyFreeStretch (
	from: string,
	to: string,
	occupied: ReadonlySet<string>,
): FreeStretch | null {
	let best: FreeStretch | null = null
	let stretchStart: string | null = null
	let cursor = from
	const commit = (end: string) => {
		if (stretchStart == null) {
			return
		}
		const lengthDays = calendarDaysBetween(stretchStart, end) + 1
		if (
			best == null ||
			lengthDays > best.lengthDays ||
			(lengthDays === best.lengthDays && stretchStart < best.from)
		) {
			best = { from: stretchStart, to: end, lengthDays }
		}
	}
	for (;;) {
		if (!occupied.has(cursor)) {
			if (stretchStart == null) {
				stretchStart = cursor
			}
		} else {
			if (stretchStart != null) {
				commit(addCalendarDays(cursor, -1))
				stretchStart = null
			}
		}
		if (cursor === to) {
			if (stretchStart != null) {
				commit(cursor)
			}
			break
		}
		cursor = addCalendarDays(cursor, 1)
	}
	return best
}

export function computeScheduleStatistics (
	schedule: WorkSchedule,
	range: ReportingRange,
	overrides: AssignmentOverrideMap = {},
): ScheduleStatistics {
	assertNoNonexistentReportingDates(range)
	const expansion = expandWorkIntervals(schedule, range, overrides)
	const { intervals, reportingStartUtcMs, reportingEndUtcMs } = expansion
	const cache = createCivilDayBoundsCache()

	const assignmentsStartingInRange = intervals.filter((interval) => {
		return (
			interval.assignmentDate >= range.from &&
			interval.assignmentDate <= range.to
		)
	})

	const occupiedList = collectOccupiedCivilDates(
		intervals,
		range.from,
		range.to,
		range.reportingTimezone,
		cache,
	)
	const occupiedSet = new Set(occupiedList)

	const spanDays = calendarDaysBetween(range.from, range.to) + 1
	const fullyFreeCivilDates = spanDays - occupiedList.length

	let nominalWorkMinutes = 0
	let elapsedWorkMinutes = 0
	let nominalNetMinutes = 0
	let nightShiftCount = 0
	const countsByShiftDefinitionId: Record<string, number> = {}

	for (const interval of assignmentsStartingInRange) {
		nominalWorkMinutes += interval.nominalDurationMinutes
		elapsedWorkMinutes += interval.elapsedDurationMinutes
		// Effective break from the resolved assignment (includes overrides).
		nominalNetMinutes += Math.max(
			0,
			interval.nominalDurationMinutes - interval.breakMinutes,
		)
		countsByShiftDefinitionId[interval.shiftDefinitionId] =
			(countsByShiftDefinitionId[interval.shiftDefinitionId] ?? 0) + 1
		const def = schedule.shiftDefinitions.find(
			(item) => item.id === interval.shiftDefinitionId,
		)
		// Night classification uses explicit shift kind — not localized labels.
		if (def?.kind === 'night') {
			nightShiftCount += 1
		}
	}

	const clippedElapsedWorkMinutes = sumClippedElapsedMinutes(
		intervals,
		reportingStartUtcMs,
		reportingEndUtcMs,
	)

	return {
		range: {
			from: range.from,
			to: range.to,
			reportingTimezone: range.reportingTimezone,
		},
		assignmentsStartingInRange: assignmentsStartingInRange.length,
		occupiedCivilDates: occupiedList.length,
		fullyFreeCivilDates,
		nominalWorkMinutes,
		elapsedWorkMinutes,
		clippedElapsedWorkMinutes,
		nominalNetMinutes,
		countsByShiftDefinitionId,
		nightShiftCount,
		longestFullyFreeStretch: longestFullyFreeStretch(
			range.from,
			range.to,
			occupiedSet,
		),
	}
}

/** Convenience: next civil date after `date` (internal). */
export function nextCivilDate (date: string): string {
	return addCalendarDays(date, 1)
}

export function intervalStartsInReportingCivilRange (
	assignmentDate: string,
	from: string,
	to: string,
): boolean {
	return assignmentDate >= from && assignmentDate <= to
}

export function totalElapsedMinutes (
	intervals: { elapsedDurationMinutes: number }[],
): number {
	return intervals.reduce((sum, item) => sum + item.elapsedDurationMinutes, 0)
}
