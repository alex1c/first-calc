/**
 * Shift Work locale catalog (Phase 6B).
 *
 * Routing accepts site locales + Shift Work market locales. Public Shift Work
 * pages still require per-page registry availability — market locales are not
 * auto-published.
 */

import {
	isRoutingLocale,
	isShiftWorkMarketLocale,
	routingLocales,
	siteLocales,
	shiftWorkMarketLocales,
	type RoutingLocale,
	type ShiftWorkMarketLocale,
	type SiteLocale,
} from '@/lib/i18n'

/** Locales that may ever host Shift Work pages (EN + approved markets). */
export const SHIFT_WORK_LOCALES = [
	'en',
	...shiftWorkMarketLocales,
] as const satisfies readonly RoutingLocale[]

export type ShiftWorkLocale = (typeof SHIFT_WORK_LOCALES)[number]

/** First-release market targets approved in Option B (Phase 6D/6E). */
export const SHIFT_WORK_FIRST_RELEASE_MARKETS: readonly ShiftWorkMarketLocale[] =
	shiftWorkMarketLocales

/** Locales deferred beyond first Shift Work release. */
export const SHIFT_WORK_DEFERRED_SITE_LOCALES: readonly SiteLocale[] = [
	'ru',
	'es',
	'tr',
	'hi',
]

export function isShiftWorkLocale (
	value: string | null | undefined,
): value is ShiftWorkLocale {
	return (
		!!value &&
		(SHIFT_WORK_LOCALES as readonly string[]).includes(value)
	)
}

/**
 * Whether middleware may rewrite this pathname locale segment.
 * Broader than Shift Work publication — includes site chrome locales.
 */
export function isRoutableLocale (
	value: string | null | undefined,
): value is RoutingLocale {
	return isRoutingLocale(value)
}

export function listShiftWorkLocales (): readonly ShiftWorkLocale[] {
	return SHIFT_WORK_LOCALES
}

export function listSiteLocalesForChrome (): readonly SiteLocale[] {
	return siteLocales
}

export function listAllRoutableLocales (): readonly RoutingLocale[] {
	return routingLocales
}

export {
	isShiftWorkMarketLocale,
	shiftWorkMarketLocales,
	siteLocales,
}
