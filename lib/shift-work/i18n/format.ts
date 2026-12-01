/**
 * Locale-aware display formatting for Shift Work UI (Phase 6B).
 *
 * Internal civil dates (`YYYY-MM-DD`), schedule IDs, IANA timezones, and
 * numeric calculation semantics stay locale-independent. These helpers only
 * format values for display and accessible labels.
 */

import type { RoutingLocale } from '@/lib/i18n'
import { toBcp47LanguageTag } from '@/lib/i18n'

/** Map product Locale → ICU locale tag for Intl constructors. */
export function toIntlLocale (locale: RoutingLocale): string {
	return toBcp47LanguageTag(locale)
}

export type CivilDateParts = {
	year: number
	month: number
	day: number
}

/**
 * Parse a public civil date string without timezone inference.
 * Returns null when the value is not YYYY-MM-DD shaped.
 */
export function parseCivilDateParts (
	civilDate: string,
): CivilDateParts | null {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(civilDate)
	if (!match) return null
	const year = Number(match[1])
	const month = Number(match[2])
	const day = Number(match[3])
	if (
		!Number.isInteger(year) ||
		!Number.isInteger(month) ||
		!Number.isInteger(day) ||
		month < 1 ||
		month > 12 ||
		day < 1 ||
		day > 31
	) {
		return null
	}
	return { year, month, day }
}

/**
 * Format a civil date for display. Uses UTC noon to avoid DST edge shifts
 * when constructing a Date solely for Intl month/weekday names.
 */
export function formatCivilDate (
	civilDate: string,
	locale: RoutingLocale,
	options?: Intl.DateTimeFormatOptions,
): string {
	const parts = parseCivilDateParts(civilDate)
	if (!parts) return civilDate
	const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day, 12))
	return new Intl.DateTimeFormat(toIntlLocale(locale), {
		timeZone: 'UTC',
		year: 'numeric',
		month: 'short',
		day: 'numeric',
		...options,
	}).format(date)
}

/** Localized month name (1–12). */
export function formatMonthName (
	month: number,
	locale: RoutingLocale,
	form: 'long' | 'short' = 'long',
): string {
	const date = new Date(Date.UTC(2024, month - 1, 15, 12))
	return new Intl.DateTimeFormat(toIntlLocale(locale), {
		timeZone: 'UTC',
		month: form,
	}).format(date)
}

/**
 * Weekday names ordered for a calendar header.
 * `weekStart` 0 = Sunday-first, 1 = Monday-first.
 */
export function formatWeekdayNames (
	locale: RoutingLocale,
	weekStart: 0 | 1,
	form: 'long' | 'short' | 'narrow' = 'short',
): string[] {
	// 2024-01-07 is a Sunday in the proleptic Gregorian calendar.
	const sunday = new Date(Date.UTC(2024, 0, 7, 12))
	const formatter = new Intl.DateTimeFormat(toIntlLocale(locale), {
		timeZone: 'UTC',
		weekday: form,
	})
	const names: string[] = []
	for (let i = 0; i < 7; i++) {
		const offset = weekStart === 1 ? i + 1 : i
		const day = new Date(sunday.getTime() + offset * 86_400_000)
		names.push(formatter.format(day))
	}
	return names
}

/** Accessible long date label for a civil date. */
export function formatAccessibleCivilDate (
	civilDate: string,
	locale: RoutingLocale,
): string {
	return formatCivilDate(civilDate, locale, {
		weekday: 'long',
		year: 'numeric',
		month: 'long',
		day: 'numeric',
	})
}

/** Localized number with locale decimal separators. */
export function formatNumber (
	value: number,
	locale: RoutingLocale,
	options?: Intl.NumberFormatOptions,
): string {
	if (!Number.isFinite(value)) return String(value)
	return new Intl.NumberFormat(toIntlLocale(locale), options).format(value)
}

/** Format hours for UI (e.g. 12.5 → locale decimal). */
export function formatHours (
	hours: number,
	locale: RoutingLocale,
	fractionDigits = 1,
): string {
	return formatNumber(hours, locale, {
		minimumFractionDigits: 0,
		maximumFractionDigits: fractionDigits,
	})
}

/**
 * Format a duration in minutes as hours + minutes using locale numbers.
 * Calculation inputs remain numeric minutes — this is display only.
 */
export function formatDurationMinutes (
	totalMinutes: number,
	locale: RoutingLocale,
	labels: { hours: string; minutes: string },
): string {
	if (!Number.isFinite(totalMinutes)) {
		return String(totalMinutes)
	}
	const sign = totalMinutes < 0 ? '-' : ''
	const abs = Math.abs(Math.round(totalMinutes))
	const hours = Math.floor(abs / 60)
	const minutes = abs % 60
	const parts: string[] = []
	if (hours > 0) {
		parts.push(`${formatNumber(hours, locale)} ${labels.hours}`)
	}
	if (minutes > 0 || hours === 0) {
		parts.push(`${formatNumber(minutes, locale)} ${labels.minutes}`)
	}
	return `${sign}${parts.join(' ')}`
}
