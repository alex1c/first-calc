/**
 * WorkInterval resolution: nominal wall duration → independent TZ endpoints.
 *
 * Provenance: web-native (Architecture §6.1–§6.2). Mobile had day-cell
 * duration only; web uses explicit nominalDurationMinutes + IANA resolve.
 */

import {
	addMinutesToCivilDateTime,
	civilDateTimeFromDateAndClock,
} from './civil-datetime'
import { ShiftWorkDomainError } from './errors'
import type { EffectiveAssignment } from './assignment'
import {
	clockFromUtcMs,
	civilDateFromUtcMs,
	utcMsToInstantString,
	zonedCivilToUtcMs,
} from './timezone'
import type { WorkInterval, WorkSchedule } from './types'

export type ResolveIntervalResult =
	| { ok: true; interval: WorkInterval }
	| { ok: false; error: ShiftWorkDomainError }

/**
 * Resolve a work-creating effective assignment to a half-open WorkInterval.
 */
export function resolveWorkInterval (
	schedule: WorkSchedule,
	assignment: EffectiveAssignment,
): ResolveIntervalResult {
	if (!assignment.createsWorkInterval) {
		return {
			ok: false,
			error: new ShiftWorkDomainError(
				'INVALID_INTERVAL',
				`Assignment ${assignment.assignmentId} does not create work`,
			),
		}
	}
	const def = assignment.shiftDefinition
	if (def.startTime == null || def.nominalDurationMinutes == null) {
		return {
			ok: false,
			error: new ShiftWorkDomainError(
				'INVALID_SHIFT_DEFINITION',
				`Work assignment ${assignment.assignmentId} missing start/duration`,
			),
		}
	}

	const startLocal = {
		date: assignment.assignmentDate,
		time: def.startTime,
	}
	const endLocal = addMinutesToCivilDateTime(
		startLocal.date,
		startLocal.time,
		def.nominalDurationMinutes,
	)

	try {
		const startUtcMs = zonedCivilToUtcMs(
			civilDateTimeFromDateAndClock(startLocal.date, startLocal.time),
			schedule.timezone,
		)
		const endUtcMs = zonedCivilToUtcMs(
			civilDateTimeFromDateAndClock(endLocal.date, endLocal.time),
			schedule.timezone,
		)
		const elapsedDurationMinutes = (endUtcMs - startUtcMs) / 60_000
		if (!(elapsedDurationMinutes > 0)) {
			return {
				ok: false,
				error: new ShiftWorkDomainError(
					'INVALID_INTERVAL',
					`Resolved interval for ${assignment.assignmentId} has non-positive elapsed duration (${elapsedDurationMinutes} minutes)`,
				),
			}
		}

		// Re-read local walls from resolved instants for export consistency.
		const startInstant = utcMsToInstantString(startUtcMs)
		const endInstant = utcMsToInstantString(endUtcMs)
		const interval: WorkInterval = {
			scheduleId: schedule.id,
			assignmentId: assignment.assignmentId,
			shiftDefinitionId: def.id,
			assignmentDate: assignment.assignmentDate,
			startInstant,
			endInstant,
			startLocal: {
				date: civilDateFromUtcMs(startUtcMs, schedule.timezone),
				time: clockFromUtcMs(startUtcMs, schedule.timezone),
			},
			endLocal: {
				date: civilDateFromUtcMs(endUtcMs, schedule.timezone),
				time: clockFromUtcMs(endUtcMs, schedule.timezone),
			},
			nominalDurationMinutes: def.nominalDurationMinutes,
			elapsedDurationMinutes,
			breakMinutes: def.breakMinutes,
		}
		return { ok: true, interval }
	} catch (error) {
		if (error instanceof ShiftWorkDomainError) {
			return { ok: false, error }
		}
		return {
			ok: false,
			error: new ShiftWorkDomainError(
				'UNRESOLVABLE_LOCAL_TIME',
				`Failed to resolve interval for ${assignment.assignmentId}`,
			),
		}
	}
}

export function intervalStartUtcMs (interval: WorkInterval): number {
	return Date.parse(interval.startInstant)
}

export function intervalEndUtcMs (interval: WorkInterval): number {
	return Date.parse(interval.endInstant)
}

/** Half-open intersection length in minutes; 0 if none. */
export function clippedElapsedMinutes (
	interval: WorkInterval,
	rangeStartUtcMs: number,
	rangeEndUtcMs: number,
): number {
	const start = Math.max(intervalStartUtcMs(interval), rangeStartUtcMs)
	const end = Math.min(intervalEndUtcMs(interval), rangeEndUtcMs)
	if (end <= start) {
		return 0
	}
	return (end - start) / 60_000
}

export function intervalsOverlap (
	a: WorkInterval,
	b: WorkInterval,
): boolean {
	return (
		intervalStartUtcMs(a) < intervalEndUtcMs(b) &&
		intervalStartUtcMs(b) < intervalEndUtcMs(a)
	)
}
