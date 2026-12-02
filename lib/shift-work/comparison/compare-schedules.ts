/**
 * Pure two-schedule comparison (Days Off Together / Architecture §11).
 *
 * Uses the same expand + occupancy engine as calendar/stats/exports.
 * A civil date is commonly free only when neither schedule occupies any
 * part of that reporting civil day (overnight carry-in counts as occupied).
 *
 * No partial-free-hours inference. Failures never yield partial statistics.
 */

import {
	addCalendarDays,
	assertNoNonexistentReportingDates,
	calendarDaysBetween,
	collectOccupiedCivilDates,
	createCivilDayBoundsCache,
	expandWorkIntervals,
	ShiftWorkDomainError,
	sundayFirstWeekday,
	type AssignmentOverrideMap,
	type FreeStretch,
	type ReportingRange,
	type WorkSchedule,
} from '@/lib/shift-work/domain'

export type ComparisonDayState =
	| 'common_free'
	| 'both_occupied'
	| 'a_only'
	| 'b_only'

export type CommonWeekendPair = {
	/** Saturday civil date YYYY-MM-DD. */
	saturday: string
	/** Sunday civil date YYYY-MM-DD. */
	sunday: string
}

export type ScheduleComparisonOk = {
	ok: true
	range: ReportingRange
	scheduleAId: string
	scheduleBId: string
	/** Fully free civil dates for schedule A (reporting TZ occupancy). */
	freeA: string[]
	/** Fully free civil dates for schedule B. */
	freeB: string[]
	/** Occupied by A (any overlap with reporting civil day). */
	occupiedA: string[]
	/** Occupied by B. */
	occupiedB: string[]
	/** Neither schedule occupies any part of the civil day. */
	commonFree: string[]
	/** Both schedules occupy (any overlap). */
	bothOccupied: string[]
	/** Occupied by A only. */
	occupiedAOnly: string[]
	/** Occupied by B only. */
	occupiedBOnly: string[]
	/** Common free Saturdays (inside range). */
	commonFreeSaturdays: string[]
	/** Common free Sundays (inside range). */
	commonFreeSundays: string[]
	/**
	 * Complete Sat+Sun pairs where both days are common free and both
	 * dates lie inside the reporting range.
	 */
	completeCommonFreeWeekends: CommonWeekendPair[]
	/** Longest consecutive common free stretch; earliest wins ties. */
	longestCommonFreeStretch: FreeStretch | null
	/** Per-date comparison state for every civil day in range. */
	dayStates: Record<string, ComparisonDayState>
}

export type ScheduleComparisonFail = {
	ok: false
	error: {
		code: string
		message: string
	}
}

export type ScheduleComparisonResult =
	| ScheduleComparisonOk
	| ScheduleComparisonFail

export type CompareSchedulesInput = {
	scheduleA: WorkSchedule
	scheduleB: WorkSchedule
	overridesA?: AssignmentOverrideMap
	overridesB?: AssignmentOverrideMap
	range: ReportingRange
}

function fail (
	code: string,
	message: string,
): ScheduleComparisonFail {
	return { ok: false, error: { code, message } }
}

function enumerateCivilDates (from: string, to: string): string[] {
	const dates: string[] = []
	let cursor = from
	for (;;) {
		dates.push(cursor)
		if (cursor === to) break
		cursor = addCalendarDays(cursor, 1)
	}
	return dates
}

function longestCommonFreeStretch (
	from: string,
	to: string,
	commonFree: ReadonlySet<string>,
): FreeStretch | null {
	let best: FreeStretch | null = null
	let stretchStart: string | null = null
	let cursor = from
	const commit = (end: string) => {
		if (stretchStart == null) return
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
		if (commonFree.has(cursor)) {
			if (stretchStart == null) stretchStart = cursor
		} else if (stretchStart != null) {
			commit(addCalendarDays(cursor, -1))
			stretchStart = null
		}
		if (cursor === to) {
			if (stretchStart != null) commit(cursor)
			break
		}
		cursor = addCalendarDays(cursor, 1)
	}
	return best
}

/**
 * Compare two independent schedules over an explicit reporting range/TZ.
 * Never returns misleading partial statistics after an engine error.
 */
export function compareSchedules (
	input: CompareSchedulesInput,
): ScheduleComparisonResult {
	try {
		assertNoNonexistentReportingDates(input.range)

		const cache = createCivilDayBoundsCache()
		const expansionA = expandWorkIntervals(
			input.scheduleA,
			input.range,
			input.overridesA ?? {},
		)
		const expansionB = expandWorkIntervals(
			input.scheduleB,
			input.range,
			input.overridesB ?? {},
		)

		const occupiedAList = collectOccupiedCivilDates(
			expansionA.intervals,
			input.range.from,
			input.range.to,
			input.range.reportingTimezone,
			cache,
		)
		const occupiedBList = collectOccupiedCivilDates(
			expansionB.intervals,
			input.range.from,
			input.range.to,
			input.range.reportingTimezone,
			cache,
		)

		const occupiedA = new Set(occupiedAList)
		const occupiedB = new Set(occupiedBList)
		const allDates = enumerateCivilDates(input.range.from, input.range.to)

		const freeA: string[] = []
		const freeB: string[] = []
		const commonFree: string[] = []
		const bothOccupied: string[] = []
		const occupiedAOnly: string[] = []
		const occupiedBOnly: string[] = []
		const dayStates: Record<string, ComparisonDayState> = {}

		for (const date of allDates) {
			const aOcc = occupiedA.has(date)
			const bOcc = occupiedB.has(date)
			if (!aOcc) freeA.push(date)
			if (!bOcc) freeB.push(date)

			if (!aOcc && !bOcc) {
				commonFree.push(date)
				dayStates[date] = 'common_free'
			} else if (aOcc && bOcc) {
				bothOccupied.push(date)
				dayStates[date] = 'both_occupied'
			} else if (aOcc) {
				occupiedAOnly.push(date)
				dayStates[date] = 'a_only'
			} else {
				occupiedBOnly.push(date)
				dayStates[date] = 'b_only'
			}
		}

		const commonFreeSet = new Set(commonFree)
		const commonFreeSaturdays: string[] = []
		const commonFreeSundays: string[] = []
		const completeCommonFreeWeekends: CommonWeekendPair[] = []

		for (const date of commonFree) {
			const weekday = sundayFirstWeekday(date)
			if (weekday === 6) {
				commonFreeSaturdays.push(date)
				const sunday = addCalendarDays(date, 1)
				if (
					sunday <= input.range.to &&
					commonFreeSet.has(sunday)
				) {
					completeCommonFreeWeekends.push({
						saturday: date,
						sunday,
					})
				}
			} else if (weekday === 0) {
				commonFreeSundays.push(date)
			}
		}

		return {
			ok: true,
			range: {
				from: input.range.from,
				to: input.range.to,
				reportingTimezone: input.range.reportingTimezone,
			},
			scheduleAId: input.scheduleA.id,
			scheduleBId: input.scheduleB.id,
			freeA,
			freeB,
			occupiedA: occupiedAList.slice(),
			occupiedB: occupiedBList.slice(),
			commonFree,
			bothOccupied,
			occupiedAOnly,
			occupiedBOnly,
			commonFreeSaturdays,
			commonFreeSundays,
			completeCommonFreeWeekends,
			longestCommonFreeStretch: longestCommonFreeStretch(
				input.range.from,
				input.range.to,
				commonFreeSet,
			),
			dayStates,
		}
	} catch (err) {
		if (err instanceof ShiftWorkDomainError) {
			return fail(err.code, err.message)
		}
		return fail(
			'COMPARISON_FAILED',
			err instanceof Error ? err.message : 'Comparison failed',
		)
	}
}

/** Resolve comparison state for a civil date (defaults to both free only if known). */
export function comparisonStateForDate (
	result: ScheduleComparisonOk,
	date: string,
): ComparisonDayState | null {
	return result.dayStates[date] ?? null
}
