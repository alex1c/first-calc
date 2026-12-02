/**
 * Locale week-start defaults and explicit user preference (Phase 6B).
 *
 * Domain schedules store `weekStart` on the schedule itself. Language changes
 * must never overwrite an explicitly selected preference or mutate an already
 * saved schedule's weekStart. Locale defaults apply only when seeding new
 * schedules without an explicit preference.
 *
 * Schedule timezone is never inferred from language.
 */

import type { RoutingLocale } from '@/lib/i18n'

export type WeekStart = 0 | 1

/** How the stored week-start preference was chosen. */
export type WeekStartPreferenceSource = 'explicit' | 'locale-default'

export type WeekStartPreference = {
	weekStart: WeekStart
	source: WeekStartPreferenceSource
}

/**
 * Locale-appropriate calendar week start for *new* schedules.
 * US-oriented English defaults to Sunday; most other markets Monday.
 * Does not change existing factory fallbacks used by tests/domain helpers.
 */
export function defaultWeekStartForLocale (locale: RoutingLocale): WeekStart {
	switch (locale) {
		case 'en':
			return 0
		case 'pt-BR':
		case 'de':
		case 'ru':
		case 'es':
		case 'tr':
		case 'hi':
			return 1
		default:
			return 1
	}
}

/**
 * Resolve week-start when creating a new schedule.
 * Explicit preferences always win over locale defaults.
 */
export function resolveWeekStartForNewSchedule (input: {
	locale: RoutingLocale
	preference?: WeekStartPreference | null
}): WeekStart {
	if (input.preference?.source === 'explicit') {
		return input.preference.weekStart
	}
	if (
		input.preference?.source === 'locale-default' &&
		typeof input.preference.weekStart === 'number'
	) {
		// Stale locale-default may be refreshed when language changes.
		return defaultWeekStartForLocale(input.locale)
	}
	return defaultWeekStartForLocale(input.locale)
}

/**
 * Build preference after the user picks a week start in the UI.
 */
export function explicitWeekStartPreference (
	weekStart: WeekStart,
): WeekStartPreference {
	return { weekStart, source: 'explicit' }
}

/**
 * Preference seeded from locale (may refresh when language changes).
 */
export function localeDefaultWeekStartPreference (
	locale: RoutingLocale,
): WeekStartPreference {
	return {
		weekStart: defaultWeekStartForLocale(locale),
		source: 'locale-default',
	}
}

/**
 * Apply a language change to preferences without clobbering explicit choices.
 * Returns the same preference when source is explicit.
 */
export function applyLocaleChangeToWeekStartPreference (
	current: WeekStartPreference | null | undefined,
	nextLocale: RoutingLocale,
): WeekStartPreference {
	if (current?.source === 'explicit') {
		return current
	}
	return localeDefaultWeekStartPreference(nextLocale)
}

export function isWeekStart (value: unknown): value is WeekStart {
	return value === 0 || value === 1
}

export function isWeekStartPreferenceSource (
	value: unknown,
): value is WeekStartPreferenceSource {
	return value === 'explicit' || value === 'locale-default'
}
