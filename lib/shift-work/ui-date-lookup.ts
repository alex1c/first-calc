/**
 * Phase 2B “Am I working that day?” lookup — domain-backed occupancy summary.
 */

import {
	expandWorkIntervals,
	projectCivilDateRange,
	resolveEffectiveAssignment,
	type AssignmentOverrideMap,
	type CalendarDayProjection,
	type EffectiveAssignment,
	type WorkInterval,
	type WorkSchedule,
} from '@/lib/shift-work/domain'

export type DayLookupResult = {
	date: string
	projection: CalendarDayProjection
	effective: EffectiveAssignment
	/** Intervals that occupy this civil date (starts + carry-in). */
	occupyingIntervals: WorkInterval[]
	/** Interval that starts on this assignment date, if any. */
	startingInterval: WorkInterval | null
}

/**
 * Summarize occupancy for one civil date in the schedule timezone.
 * Carry-in from prior assignment starts is included via expansion lookback.
 */
export function lookupCivilDate (
	schedule: WorkSchedule,
	date: string,
	overrides: AssignmentOverrideMap = {},
): DayLookupResult {
	const [projection] = projectCivilDateRange(
		schedule,
		date,
		date,
		overrides,
		schedule.timezone,
	)
	const effective = resolveEffectiveAssignment(schedule, date, overrides)
	const expansion = expandWorkIntervals(
		schedule,
		{
			from: date,
			to: date,
			reportingTimezone: schedule.timezone,
		},
		overrides,
	)
	const occupyingIntervals = expansion.intervals.filter((interval) =>
		projection?.intervalIdsOccupying.includes(interval.assignmentId),
	)
	// Prefer matching by assignment date for the start-of-day interval.
	const startingInterval =
		expansion.intervals.find((interval) => interval.assignmentDate === date) ||
		null

	return {
		date,
		projection: projection || {
			date,
			isOccupied: false,
			isFullyFree: true,
			hasAssignmentStart: false,
			hasCarryIn: false,
			assignmentIdsStarting: [],
			intervalIdsOccupying: [],
		},
		effective,
		occupyingIntervals,
		startingInterval,
	}
}
