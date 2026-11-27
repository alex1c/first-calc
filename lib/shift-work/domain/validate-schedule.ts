/**
 * Schedule structural and bounded resolved-interval validation (Phase 1B.1/1B.2).
 *
 * Validation guarantee (precise):
 * 1. Independent nominal cycle validation (timezone-agnostic civil minutes):
 *    every work position in the cycle, including wraparound into the next
 *    period, is checked for half-open nominal overlaps. Exact endpoint
 *    adjacency is allowed. This catches conflicts that DST gap skipping
 *    would otherwise hide (e.g. NY 2025-03-09 spring gap).
 * 2. Bounded resolved validation around the anchor and override dates:
 *    overlapping resolved WorkIntervals in those windows are rejected.
 * 3. This does NOT scan or claim validity for every civil day 1900–2100.
 *
 * Provenance: web-native.
 */

import { resolveEffectiveAssignment } from './assignment'
import {
	INTERNAL_CIVIL_DATE_MAX,
	INTERNAL_CIVIL_DATE_MIN,
	LOOKBACK_DAYS,
	MAX_NOMINAL_DURATION_MINUTES,
	MINUTES_PER_CIVIL_DAY,
	PUBLIC_CIVIL_DATE_MAX,
	PUBLIC_CIVIL_DATE_MIN,
} from './constants'
import { clockTimeToMinutes } from './clock'
import {
	assertPublicCivilDate,
	formatCivilDate,
	parseCivilDateParts,
} from './dates'
import { ShiftWorkDomainError } from './errors'
import {
	intervalsOverlap,
	resolveWorkInterval,
} from './interval'
import {
	assertOverrideMap,
	removeOverride,
	upsertOverride,
} from './overrides'
import { getShiftDefinition } from './schedule'
import { instantStringToUtcMs } from './timezone'
import type {
	AssignmentOverride,
	AssignmentOverrideMap,
	WorkInterval,
	WorkSchedule,
} from './types'

const MS_PER_DAY = 86_400_000

function maxNominalDays (schedule: WorkSchedule): number {
	let maxMinutes = 0
	for (const definition of schedule.shiftDefinitions) {
		if (
			definition.countsAsWork &&
			definition.nominalDurationMinutes != null &&
			definition.nominalDurationMinutes > maxMinutes
		) {
			maxMinutes = definition.nominalDurationMinutes
		}
	}
	return Math.ceil(
		Math.max(maxMinutes, MAX_NOMINAL_DURATION_MINUTES) / MINUTES_PER_CIVIL_DAY,
	)
}

/**
 * Add days using UTC civil arithmetic without asserting the result is inside
 * the internal range — used only so padding can be clamped safely afterward.
 */
function addCalendarDaysRaw (iso: string, days: number): string {
	const parts = parseCivilDateParts(iso)
	const utc =
		Date.UTC(parts.year, parts.month - 1, parts.day) + days * MS_PER_DAY
	const date = new Date(utc)
	return formatCivilDate(
		date.getUTCFullYear(),
		date.getUTCMonth() + 1,
		date.getUTCDate(),
	)
}

/**
 * Bound a validation window to the public civil range before any internal
 * assert. Raw padding may temporarily leave 1899–2101; we clamp to public
 * 1900–2100 for resolved-window expansion.
 */
function clampPublicWindow (
	center: string,
	beforeDays: number,
	afterDays: number,
): { from: string; to: string } {
	assertPublicCivilDate(center)
	let from = addCalendarDaysRaw(center, -beforeDays)
	let to = addCalendarDaysRaw(center, afterDays)
	if (from < PUBLIC_CIVIL_DATE_MIN) {
		from = PUBLIC_CIVIL_DATE_MIN
	}
	if (to > PUBLIC_CIVIL_DATE_MAX) {
		to = PUBLIC_CIVIL_DATE_MAX
	}
	// Defensive: never request internal-out-of-range dates from expand helpers.
	if (from < INTERNAL_CIVIL_DATE_MIN) {
		from = INTERNAL_CIVIL_DATE_MIN
	}
	if (to > INTERNAL_CIVIL_DATE_MAX) {
		to = INTERNAL_CIVIL_DATE_MAX
	}
	assertPublicCivilDate(from)
	assertPublicCivilDate(to)
	return { from, to }
}

type NominalInterval = {
	slotIndex: number
	startMinutes: number
	endMinutes: number
}

/**
 * Timezone-independent nominal cycle overlap check.
 * Places each work slot on a civil-minute timeline and also compares against
 * the next cycle period so wraparound conflicts are detected.
 */
export function assertNominalCycleNonOverlapping (
	schedule: WorkSchedule,
): void {
	const cycleLength = schedule.cycle.length
	const periodMinutes = cycleLength * MINUTES_PER_CIVIL_DAY
	const intervals: NominalInterval[] = []

	for (let slot = 0; slot < cycleLength; slot += 1) {
		const shiftId = schedule.cycle[slot]
		if (shiftId == null) {
			throw new ShiftWorkDomainError(
				'INVALID_SCHEDULE',
				`Missing cycle slot at index ${slot}`,
			)
		}
		const definition = getShiftDefinition(schedule, shiftId)
		if (!definition.countsAsWork) {
			continue
		}
		if (
			definition.startTime == null ||
			definition.nominalDurationMinutes == null
		) {
			throw new ShiftWorkDomainError(
				'INVALID_SHIFT_DEFINITION',
				`Work cycle slot ${slot} missing start/duration`,
			)
		}
		const startMinutes =
			slot * MINUTES_PER_CIVIL_DAY + clockTimeToMinutes(definition.startTime)
		const endMinutes = startMinutes + definition.nominalDurationMinutes
		intervals.push({ slotIndex: slot, startMinutes, endMinutes })
	}

	const overlaps = (
		aStart: number,
		aEnd: number,
		bStart: number,
		bEnd: number,
	): boolean => aStart < bEnd && bStart < aEnd

	for (let i = 0; i < intervals.length; i += 1) {
		for (let j = i + 1; j < intervals.length; j += 1) {
			const a = intervals[i]!
			const b = intervals[j]!
			if (overlaps(a.startMinutes, a.endMinutes, b.startMinutes, b.endMinutes)) {
				throw new ShiftWorkDomainError(
					'OVERLAPPING_ASSIGNMENTS',
					`Nominal cycle overlap between slots ${a.slotIndex} and ${b.slotIndex}`,
				)
			}
			// Wraparound: compare a with b shifted by one period, and vice versa.
			if (
				overlaps(
					a.startMinutes,
					a.endMinutes,
					b.startMinutes + periodMinutes,
					b.endMinutes + periodMinutes,
				) ||
				overlaps(
					a.startMinutes + periodMinutes,
					a.endMinutes + periodMinutes,
					b.startMinutes,
					b.endMinutes,
				)
			) {
				throw new ShiftWorkDomainError(
					'OVERLAPPING_ASSIGNMENTS',
					`Nominal cycle wraparound overlap between slots ${a.slotIndex} and ${b.slotIndex}`,
				)
			}
		}
	}
}

function collectResolvedIntervalsInWindow (
	schedule: WorkSchedule,
	from: string,
	to: string,
	overrides: AssignmentOverrideMap,
): WorkInterval[] {
	const intervals: WorkInterval[] = []
	let cursor = from
	for (;;) {
		const assignment = resolveEffectiveAssignment(schedule, cursor, overrides)
		if (assignment.createsWorkInterval) {
			const resolved = resolveWorkInterval(schedule, assignment)
			// Skip unresolvable DST gap days in the bounded resolved pass;
			// nominal validation already covers structural cycle conflicts.
			if (resolved.ok) {
				intervals.push(resolved.interval)
			}
		}
		if (cursor === to) {
			break
		}
		cursor = addCalendarDaysRaw(cursor, 1)
	}
	intervals.sort(
		(a, b) =>
			instantStringToUtcMs(a.startInstant) -
			instantStringToUtcMs(b.startInstant),
	)
	return intervals
}

function assertNoOverlaps (intervals: readonly WorkInterval[]): void {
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
}

/**
 * Validate schedule structure: nominal cycle + bounded resolved window.
 */
export function assertScheduleStructurallyValid (
	schedule: WorkSchedule,
	overrides: AssignmentOverrideMap = {},
): void {
	assertOverrideMap(overrides)
	assertNominalCycleNonOverlapping(schedule)
	const pad = LOOKBACK_DAYS + maxNominalDays(schedule) + schedule.cycle.length
	const { from, to } = clampPublicWindow(schedule.anchorDate, pad, pad)
	const intervals = collectResolvedIntervalsInWindow(
		schedule,
		from,
		to,
		overrides,
	)
	assertNoOverlaps(intervals)
}

/**
 * Validate a prospective override map against the schedule without mutating
 * caller state.
 *
 * @param extraFocusDates - Assignment dates that must be validated even when
 *   absent from `overrides` (e.g. a reset date whose override was removed).
 *   Without this, clearing the last override would skip neighbour checks.
 */
export function assertScheduleOverridesValid (
	schedule: WorkSchedule,
	overrides: AssignmentOverrideMap,
	extraFocusDates: readonly string[] = [],
): void {
	assertOverrideMap(overrides)
	assertScheduleStructurallyValid(schedule, overrides)
	const pad = LOOKBACK_DAYS + maxNominalDays(schedule) + 2
	const focusDates = new Set<string>([
		...Object.keys(overrides),
		...extraFocusDates,
	])
	for (const assignmentDate of focusDates) {
		assertPublicCivilDate(assignmentDate)
		const assignment = resolveEffectiveAssignment(
			schedule,
			assignmentDate,
			overrides,
		)
		if (assignment.createsWorkInterval) {
			const resolved = resolveWorkInterval(schedule, assignment)
			if (!resolved.ok) {
				throw resolved.error
			}
		}
		const { from, to } = clampPublicWindow(assignmentDate, pad, pad)
		const intervals = collectResolvedIntervalsInWindow(
			schedule,
			from,
			to,
			overrides,
		)
		assertNoOverlaps(intervals)
	}
}

/**
 * Apply override with validation; previous override map is preserved on failure.
 */
export function applyValidatedOverride (
	schedule: WorkSchedule,
	overrides: AssignmentOverrideMap,
	override: AssignmentOverride,
): AssignmentOverrideMap {
	const next = upsertOverride(overrides, override)
	assertScheduleOverridesValid(schedule, next)
	return next
}

/**
 * Remove an override with schedule-aware validation (Phase 1B.2).
 * Rejects resets that restore a conflicting cycle assignment.
 * Preserves the previous override map on failure.
 */
export function removeValidatedOverride (
	schedule: WorkSchedule,
	overrides: AssignmentOverrideMap,
	assignmentDate: string,
): AssignmentOverrideMap {
	assertPublicCivilDate(assignmentDate)
	const next = removeOverride(overrides, assignmentDate)
	if (next === overrides) {
		return overrides
	}
	// Focus the removed date explicitly — the resulting map may be empty.
	assertScheduleOverridesValid(schedule, next, [assignmentDate])
	return next
}
