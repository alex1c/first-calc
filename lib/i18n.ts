// Supported locales configuration
//
// Phase 6B: middleware routes Shift Work market locales (pt-BR, de) via
// `routingLocales`, while site chrome / calculators / Record<Locale, …> maps
// stay on `siteLocales` / `Locale` so market locales do not force site-wide
// dictionary copies.

/** Locales used by the main site chrome, sitemap, and calculator catalogs. */
export const siteLocales = ['en', 'ru', 'es', 'tr', 'hi'] as const

/**
 * Extra locales routed by middleware for Shift Work national markets.
 * Not shown in the global language switcher until chrome dictionaries exist.
 */
export const shiftWorkMarketLocales = ['pt-BR', 'de'] as const

/**
 * Morse-only market locales (W4.1). Routable so `/fr/morse-code` etc. can
 * ship, but they are not site chrome locales and must not auto-publish
 * calculators, Shift Work pages, or homepage hreflang.
 */
export const morseMarketLocales = ['fr', 'it', 'pl', 'id'] as const

/**
 * Historical alias: site chrome locale union.
 * Prefer this name in new site-wide code; equals `siteLocales`.
 */
export const locales = siteLocales

/** Union of all pathname-routable locales (middleware + App Router). */
export const routingLocales = [
	...siteLocales,
	...shiftWorkMarketLocales,
	...morseMarketLocales,
] as const

export type SiteLocale = (typeof siteLocales)[number]
/** @deprecated Prefer SiteLocale for chrome; kept as the historical site type. */
export type Locale = SiteLocale
export type ShiftWorkMarketLocale = (typeof shiftWorkMarketLocales)[number]
export type MorseMarketLocale = (typeof morseMarketLocales)[number]
export type RoutingLocale =
	| SiteLocale
	| ShiftWorkMarketLocale
	| MorseMarketLocale

// Default locale
export const defaultLocale: Locale = 'en'

// Locale names for display (site chrome)
export const localeNames: Record<Locale, string> = {
	en: 'English',
	ru: 'Русский',
	es: 'Español',
	tr: 'Türkçe',
	hi: 'हिन्दी',
}

/** Display names including Shift Work and Morse market locales. */
export const routingLocaleNames: Record<RoutingLocale, string> = {
	...localeNames,
	'pt-BR': 'Português (Brasil)',
	de: 'Deutsch',
	fr: 'Français',
	it: 'Italiano',
	pl: 'Polski',
	id: 'Bahasa Indonesia',
}

/** True when the value is a site chrome locale. */
export function isSiteLocale (
	value: string | null | undefined,
): value is SiteLocale {
	return !!value && (siteLocales as readonly string[]).includes(value)
}

/** @deprecated Alias of isSiteLocale — historical name used across the site. */
export function isLocale (
	value: string | null | undefined,
): value is Locale {
	return isSiteLocale(value)
}

/** True when the locale is a Shift Work national market locale. */
export function isShiftWorkMarketLocale (
	value: string | null | undefined,
): value is ShiftWorkMarketLocale {
	return !!value && (shiftWorkMarketLocales as readonly string[]).includes(value)
}

/** True when the locale is a Morse-only market locale. */
export function isMorseMarketLocale (
	value: string | null | undefined,
): value is MorseMarketLocale {
	return !!value && (morseMarketLocales as readonly string[]).includes(value)
}

/** True when middleware may treat the first path segment as a locale. */
export function isRoutingLocale (
	value: string | null | undefined,
): value is RoutingLocale {
	return (
		isSiteLocale(value) ||
		isShiftWorkMarketLocale(value) ||
		isMorseMarketLocale(value)
	)
}

/**
 * BCP 47 language tags for metadata.
 * Site locales keep historical short codes; market locales use regional tags.
 */
export function toBcp47LanguageTag (locale: RoutingLocale): string {
	if (locale === 'pt-BR') return 'pt-BR'
	if (locale === 'en') return 'en'
	return locale
}

/** Open Graph `og:locale` style tag (underscore regional form). */
export function toOpenGraphLocale (locale: RoutingLocale): string {
	if (locale === 'en') return 'en_US'
	if (locale === 'pt-BR') return 'pt_BR'
	if (locale === 'de') return 'de_DE'
	if (locale === 'es') return 'es_ES'
	if (locale === 'fr') return 'fr_FR'
	if (locale === 'it') return 'it_IT'
	if (locale === 'pl') return 'pl_PL'
	if (locale === 'tr') return 'tr_TR'
	if (locale === 'id') return 'id_ID'
	if (locale === 'ru') return 'ru_RU'
	return locale
}

// Re-export i18n utilities
export { loadNamespaces, clearCache } from './i18n/loadNamespaces'
export { createT } from './i18n/t'
export type {
	Namespace,
	Dictionary,
	MergedDictionary,
	TranslationFunction,
	LoadNamespacesOptions,
} from './i18n/types'
