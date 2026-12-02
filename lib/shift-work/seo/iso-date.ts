/**
 * Validate ISO 8601 calendar dates / date-times for structured data.
 * Rejects revision tokens such as `2026-11-29-3e2b` and impossible
 * clock components (e.g. `2026-11-29T99:99:99Z`).
 */

/** Full-date YYYY-MM-DD (Gregorian civil). */
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/

/**
 * Date-time with optional fractional seconds and Z / ±HH:MM offset.
 * Captures hour/minute/second and offset fields so callers can range-check
 * them — the regex alone must not treat `99:99:99` or `+99:99` as valid.
 */
const ISO_DATE_TIME =
	/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(?:Z|([+-])(\d{2}):(\d{2}))$/

function isValidCivilYmd (year: number, month: number, day: number): boolean {
	if (month < 1 || month > 12 || day < 1 || day > 31) return false
	const utc = Date.UTC(year, month - 1, day)
	const check = new Date(utc)
	return (
		check.getUTCFullYear() === year &&
		check.getUTCMonth() === month - 1 &&
		check.getUTCDate() === day
	)
}

/**
 * Validate clock fields for schema.org date-time freshness.
 * Hours 0–23, minutes/seconds 0–59. Seconds may be omitted.
 */
function isValidClockTime (
	hour: number,
	minute: number,
	second: number | null,
): boolean {
	if (!Number.isInteger(hour) || hour < 0 || hour > 23) return false
	if (!Number.isInteger(minute) || minute < 0 || minute > 59) return false
	if (second == null) return true
	return Number.isInteger(second) && second >= 0 && second <= 59
}

/**
 * Validate numeric timezone offsets per ISO-8601 / schema.org usage.
 * Hours 0–23, minutes 0–59. `Z` (UTC) is handled separately by the regex.
 */
function isValidTimezoneOffset (
	offsetSign: string | undefined,
	offsetHourRaw: string | undefined,
	offsetMinuteRaw: string | undefined,
): boolean {
	// UTC designator — no numeric offset groups present.
	if (offsetSign === undefined) return true
	if (offsetHourRaw === undefined || offsetMinuteRaw === undefined) {
		return false
	}
	const offsetHour = Number(offsetHourRaw)
	const offsetMinute = Number(offsetMinuteRaw)
	if (!Number.isInteger(offsetHour) || offsetHour < 0 || offsetHour > 23) {
		return false
	}
	if (
		!Number.isInteger(offsetMinute) ||
		offsetMinute < 0 ||
		offsetMinute > 59
	) {
		return false
	}
	return true
}

/**
 * True when `value` is a trustworthy schema.org dateModified candidate.
 * Accepts `YYYY-MM-DD` or ISO-8601 date-time. Rejects revision suffixes,
 * build stamps, non-calendar tokens, and invalid clock components.
 */
export function isTrustworthyIso8601Date (value: string): boolean {
	if (typeof value !== 'string' || value.trim() !== value || !value) {
		return false
	}

	const dateOnly = ISO_DATE.exec(value)
	if (dateOnly) {
		return isValidCivilYmd(
			Number(dateOnly[1]),
			Number(dateOnly[2]),
			Number(dateOnly[3]),
		)
	}

	const dateTime = ISO_DATE_TIME.exec(value)
	if (dateTime) {
		const year = Number(dateTime[1])
		const month = Number(dateTime[2])
		const day = Number(dateTime[3])
		const hour = Number(dateTime[4])
		const minute = Number(dateTime[5])
		const secondGroup = dateTime[6]
		const second =
			secondGroup === undefined || secondGroup === ''
				? null
				: Number(secondGroup)
		if (!isValidCivilYmd(year, month, day)) return false
		if (!isValidClockTime(hour, minute, second)) return false
		return isValidTimezoneOffset(dateTime[7], dateTime[8], dateTime[9])
	}

	return false
}

/**
 * Resolve Article.dateModified for structured data.
 * Returns undefined when no trustworthy ISO date is available (omit the field).
 */
export function resolveArticleDateModified (
	contentModifiedAt: string | undefined,
): string | undefined {
	if (!contentModifiedAt) return undefined
	return isTrustworthyIso8601Date(contentModifiedAt)
		? contentModifiedAt
		: undefined
}
