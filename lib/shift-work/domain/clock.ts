/**
 * Strict civil clock-time helpers (`HH:mm`).
 *
 * Overnight duration helpers that treat equal start/end as 24h are adapted
 * from mobile for Phase 1A foundation use. Full TZ/DST interval resolution
 * remains Phase 1B.
 *
 * Provenance:
 * - Mobile source: src/domain/time.ts (parseClockTime, clockTimeToMinutes,
 *   shiftDurationMinutes)
 * - Immutable SHA: b75d5cdeb091d64eca396b158c62482d1fe91e5f
 * - Classification: REUSE (strict HH:mm parse; overnight wrap) + ADAPT
 *   (typed errors; no device-local Date picker helpers in domain API)
 */

import { ShiftWorkDomainError } from './errors'

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/
const MINUTES_PER_DAY = 24 * 60

export type ClockTime = {
	hours: number
	minutes: number
}

/**
 * Parse a strict `HH:mm` clock time. Returns null when the string is invalid.
 * Leading/trailing whitespace is trimmed; other formats are rejected.
 */
export function parseClockTime (value: string): ClockTime | null {
	if (typeof value !== 'string') {
		return null
	}
	const match = TIME_PATTERN.exec(value.trim())
	if (!match) {
		return null
	}
	return {
		hours: Number(match[1]),
		minutes: Number(match[2]),
	}
}

export function isValidClockTime (value: string): boolean {
	return parseClockTime(value) !== null
}

/**
 * Parse or throw a typed domain error.
 */
export function requireClockTime (value: string): ClockTime {
	const parsed = parseClockTime(value)
	if (!parsed) {
		throw new ShiftWorkDomainError(
			'INVALID_CLOCK_TIME',
			`Invalid clock time: ${value}`,
		)
	}
	return parsed
}

/** Format hours/minutes as zero-padded `HH:mm`. */
export function formatClockTime (hours: number, minutes: number): string {
	if (
		!Number.isInteger(hours) ||
		!Number.isInteger(minutes) ||
		hours < 0 ||
		hours > 23 ||
		minutes < 0 ||
		minutes > 59
	) {
		throw new ShiftWorkDomainError(
			'INVALID_CLOCK_TIME',
			`Invalid clock components: ${hours}:${minutes}`,
		)
	}
	return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

/** Minutes from local midnight for a valid `HH:mm` string. */
export function clockTimeToMinutes (value: string): number {
	const parsed = requireClockTime(value)
	return parsed.hours * 60 + parsed.minutes
}

/**
 * Nominal wall-clock duration between two civil clock times on a repeating
 * 24h dial. Overnight ranges wrap. Equal start and end ⇒ 24 hours
 * (mobile-compatible foundation rule; Phase 1B may prefer explicit
 * nominalDurationMinutes on shift definitions).
 */
export function dialDurationMinutes (
	startTime: string,
	endTime: string,
): number {
	const start = clockTimeToMinutes(startTime)
	const end = clockTimeToMinutes(endTime)
	if (end === start) {
		return MINUTES_PER_DAY
	}
	if (end > start) {
		return end - start
	}
	return MINUTES_PER_DAY - start + end
}

/** Mobile-compatible alias. */
export const shiftDurationMinutes = dialDurationMinutes
