/**
 * Civil-date helpers that never depend on local timezone offsets or DST.
 *
 * Schedule foundations use civil dates (`YYYY-MM-DD`). Day differences use
 * UTC midnight so one civil day is always 86_400_000 ms in calculation space.
 *
 * Provenance:
 * - Mobile source: src/domain/dates.ts
 * - Immutable SHA: b75d5cdeb091d64eca396b158c62482d1fe91e5f
 * - Classification: REUSE (UTC civil arithmetic) + ADAPT (public/internal
 *   range layers; typed errors; no device-local helpers as primary API)
 */

import {
	INTERNAL_CIVIL_DATE_MAX,
	INTERNAL_CIVIL_DATE_MIN,
	PUBLIC_CIVIL_DATE_MAX,
	PUBLIC_CIVIL_DATE_MIN,
} from './constants'
import { ShiftWorkDomainError } from './errors'

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/
const MS_PER_DAY = 86_400_000

export type CivilDateParts = {
	year: number
	month: number
	day: number
}

function pad2 (value: number): string {
	return String(value).padStart(2, '0')
}

/**
 * Format civil year/month/day as `YYYY-MM-DD`.
 * `month` is 1–12. Does not validate Gregorian correctness by itself.
 */
export function formatCivilDate (
	year: number,
	month: number,
	day: number,
): string {
	return `${year}-${pad2(month)}-${pad2(day)}`
}

/** @deprecated Prefer formatCivilDate — kept as mobile-compatible alias. */
export const formatCalendarDate = formatCivilDate

/**
 * True when year is a Gregorian leap year.
 * 1900 → false, 2000 → true, 2100 → false.
 */
export function isGregorianLeapYear (year: number): boolean {
	if (!Number.isInteger(year)) {
		return false
	}
	if (year % 400 === 0) {
		return true
	}
	if (year % 100 === 0) {
		return false
	}
	return year % 4 === 0
}

/** Number of days in a civil month (1–12). */
export function daysInMonth (year: number, month: number): number {
	if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
		throw new ShiftWorkDomainError(
			'INVALID_ARGUMENT',
			`Invalid year/month for daysInMonth: ${year}-${month}`,
		)
	}
	return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

/**
 * Parse and validate a Gregorian civil ISO date string.
 * Rejects malformed strings and impossible dates (no silent rollover).
 * Does **not** apply public or internal product range limits.
 */
export function parseCivilDateParts (iso: string): CivilDateParts {
	const match = ISO_DATE.exec(iso)
	if (!match) {
		throw new ShiftWorkDomainError(
			'INVALID_CIVIL_DATE',
			`Invalid calendar date: ${iso}`,
		)
	}
	const year = Number(match[1])
	const month = Number(match[2])
	const day = Number(match[3])
	const utc = Date.UTC(year, month - 1, day)
	const check = new Date(utc)
	if (
		check.getUTCFullYear() !== year ||
		check.getUTCMonth() !== month - 1 ||
		check.getUTCDate() !== day
	) {
		throw new ShiftWorkDomainError(
			'INVALID_CIVIL_DATE',
			`Invalid calendar date: ${iso}`,
		)
	}
	return { year, month, day }
}

/** Mobile-compatible alias for parseCivilDateParts. */
export const parseCalendarDate = parseCivilDateParts

function utcMidnightMsFromParts (parts: CivilDateParts): number {
	return Date.UTC(parts.year, parts.month - 1, parts.day)
}

function utcMidnightMs (iso: string): number {
	return utcMidnightMsFromParts(parseCivilDateParts(iso))
}

/**
 * Chronological compare of two civil dates.
 * Returns negative if a < b, 0 if equal, positive if a > b.
 */
export function compareCivilDates (a: string, b: string): number {
	return utcMidnightMs(a) - utcMidnightMs(b)
}

export function isCivilDateOnOrAfter (iso: string, minInclusive: string): boolean {
	return compareCivilDates(iso, minInclusive) >= 0
}

export function isCivilDateOnOrBefore (iso: string, maxInclusive: string): boolean {
	return compareCivilDates(iso, maxInclusive) <= 0
}

/**
 * Validate that a Gregorian civil date lies in the internal representation range.
 * Does not apply public input guards.
 */
export function assertInternalCivilDate (iso: string): string {
	parseCivilDateParts(iso)
	if (
		!isCivilDateOnOrAfter(iso, INTERNAL_CIVIL_DATE_MIN) ||
		!isCivilDateOnOrBefore(iso, INTERNAL_CIVIL_DATE_MAX)
	) {
		throw new ShiftWorkDomainError(
			'INTERNAL_DATE_OUT_OF_RANGE',
			`Internal civil date out of range (${INTERNAL_CIVIL_DATE_MIN}…${INTERNAL_CIVIL_DATE_MAX}): ${iso}`,
		)
	}
	return iso
}

/**
 * Validate that a Gregorian civil date is allowed as a public / user-selectable input.
 */
export function assertPublicCivilDate (iso: string): string {
	parseCivilDateParts(iso)
	if (
		!isCivilDateOnOrAfter(iso, PUBLIC_CIVIL_DATE_MIN) ||
		!isCivilDateOnOrBefore(iso, PUBLIC_CIVIL_DATE_MAX)
	) {
		throw new ShiftWorkDomainError(
			'PUBLIC_DATE_OUT_OF_RANGE',
			`Public civil date out of range (${PUBLIC_CIVIL_DATE_MIN}…${PUBLIC_CIVIL_DATE_MAX}): ${iso}`,
		)
	}
	return iso
}

export function isValidPublicCivilDate (iso: string): boolean {
	try {
		assertPublicCivilDate(iso)
		return true
	} catch {
		return false
	}
}

export function isValidInternalCivilDate (iso: string): boolean {
	try {
		assertInternalCivilDate(iso)
		return true
	} catch {
		return false
	}
}

/**
 * Parse a civil date and ensure it is valid in the internal representation range.
 * Use for domain arithmetic inputs that may be derived.
 */
export function parseInternalCivilDate (iso: string): CivilDateParts {
	assertInternalCivilDate(iso)
	return parseCivilDateParts(iso)
}

/**
 * Parse a civil date and ensure it is valid as a public input.
 */
export function parsePublicCivilDate (iso: string): CivilDateParts {
	assertPublicCivilDate(iso)
	return parseCivilDateParts(iso)
}

/**
 * Signed day difference: `target - start`.
 * Negative when `target` is before `start`.
 * Operates on internal-representable dates (not public-only).
 */
export function calendarDaysBetween (
	startDate: string,
	targetDate: string,
): number {
	const start = assertInternalCivilDate(startDate)
	const target = assertInternalCivilDate(targetDate)
	const delta = utcMidnightMs(target) - utcMidnightMs(start)
	return Math.round(delta / MS_PER_DAY)
}

/**
 * Add (or subtract) whole calendar days using UTC civil arithmetic.
 * Result must remain inside the internal representation range.
 */
export function addCalendarDays (iso: string, days: number): string {
	if (!Number.isInteger(days)) {
		throw new ShiftWorkDomainError(
			'INVALID_ARGUMENT',
			`Day offset must be an integer, got ${days}`,
		)
	}
	const start = assertInternalCivilDate(iso)
	const utc = utcMidnightMs(start) + days * MS_PER_DAY
	const date = new Date(utc)
	const result = formatCivilDate(
		date.getUTCFullYear(),
		date.getUTCMonth() + 1,
		date.getUTCDate(),
	)
	return assertInternalCivilDate(result)
}

/**
 * Always-positive remainder. Required so dates before an anchor continue
 * the cycle backward instead of producing negative indexes.
 *
 * Provenance: mobile src/domain/dates.ts @ b75d5cd… — REUSE.
 */
export function positiveModulo (value: number, modulo: number): number {
	if (modulo <= 0 || !Number.isInteger(modulo)) {
		throw new ShiftWorkDomainError(
			'INVALID_ARGUMENT',
			`Modulo must be a positive integer, got ${modulo}`,
		)
	}
	if (!Number.isFinite(value) || !Number.isInteger(value)) {
		throw new ShiftWorkDomainError(
			'INVALID_ARGUMENT',
			`Value for positiveModulo must be a finite integer, got ${value}`,
		)
	}
	return ((value % modulo) + modulo) % modulo
}

/**
 * Shift a year/month pair by `delta` months. `month` is 1–12.
 * Provenance: mobile dates.ts — REUSE.
 */
export function addMonths (
	year: number,
	month: number,
	delta: number,
): { year: number; month: number } {
	if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(delta)) {
		throw new ShiftWorkDomainError(
			'INVALID_ARGUMENT',
			'addMonths requires integer year, month, and delta',
		)
	}
	if (month < 1 || month > 12) {
		throw new ShiftWorkDomainError(
			'INVALID_ARGUMENT',
			`Month must be 1–12, got ${month}`,
		)
	}
	const index = year * 12 + (month - 1) + delta
	return {
		year: Math.floor(index / 12),
		month: ((index % 12) + 12) % 12 + 1,
	}
}

/**
 * Monday-first weekday index for a civil date.
 * 0 = Monday … 6 = Sunday.
 * Provenance: mobile dates.ts — REUSE (UTC getUTCDay).
 */
export function mondayFirstWeekday (iso: string): number {
	const { year, month, day } = parseInternalCivilDate(iso)
	const sundayFirst = new Date(Date.UTC(year, month - 1, day)).getUTCDay()
	return (sundayFirst + 6) % 7
}

/**
 * Sunday-first weekday index (JS Date convention).
 * 0 = Sunday … 6 = Saturday.
 */
export function sundayFirstWeekday (iso: string): number {
	const { year, month, day } = parseInternalCivilDate(iso)
	return new Date(Date.UTC(year, month - 1, day)).getUTCDay()
}

/**
 * Optional injected-clock helper for “today” in a **caller-chosen** zone.
 * Phase 1A does not use device TZ inside civil arithmetic; callers that need
 * “today” must pass an already-resolved civil date or a Date whose Y/M/D
 * they accept as intentional.
 *
 * Classification: ADAPT — exposed for boundaries, not used by cycle math.
 */
export function civilDateFromUtcParts (date: Date): string {
	return formatCivilDate(
		date.getUTCFullYear(),
		date.getUTCMonth() + 1,
		date.getUTCDate(),
	)
}
