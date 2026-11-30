/**
 * Validate ISO 8601 calendar dates / date-times for structured data.
 * Rejects revision tokens such as `2026-11-29-3e2b`.
 */

/** Full-date YYYY-MM-DD (Gregorian civil). */
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/

/** Date-time with optional fractional seconds and Z / ±HH:MM offset. */
const ISO_DATE_TIME =
	/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/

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
 * True when `value` is a trustworthy schema.org dateModified candidate.
 * Accepts `YYYY-MM-DD` or ISO-8601 date-time. Rejects revision suffixes,
 * build stamps, and non-calendar tokens.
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
		return isValidCivilYmd(
			Number(dateTime[1]),
			Number(dateTime[2]),
			Number(dateTime[3]),
		)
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
