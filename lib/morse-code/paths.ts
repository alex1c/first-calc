/**
 * Morse Code Tools path helpers (Phase W2 / W4.1).
 *
 * English public URLs omit `/en`. Other shipped locales use their prefix.
 * Interface locale stays independent of LATIN/RU alphabet selection.
 */

import { localePath, stripLocalePrefix } from '@/lib/site-url'
import { isSiteLocale, type RoutingLocale } from '@/lib/i18n'

/** Ten-language public-release target from the W4.1 gate. */
export const MORSE_TARGET_LOCALES = [
	'en',
	'ru',
	'de',
	'es',
	'fr',
	'pt-BR',
	'it',
	'pl',
	'tr',
	'id',
] as const

export type MorseUiLocale = (typeof MORSE_TARGET_LOCALES)[number]

/**
 * Locales that currently have genuine Morse UI + SEO dictionaries.
 * All ten W4.1 locales ship genuine dictionaries.
 */
export const MORSE_UI_LOCALES = [
	'en',
	'ru',
	'de',
	'es',
	'fr',
	'pt-BR',
	'it',
	'pl',
	'tr',
	'id',
] as const satisfies readonly MorseUiLocale[]

export const MORSE_PATHS = {
	hub: '/morse-code',
	translator: '/morse-code/translator',
	alphabet: '/morse-code/alphabet',
	audioGenerator: '/morse-code/audio-generator',
	trainer: '/morse-code/trainer',
	practice: '/morse-code/practice',
	kochTrainer: '/morse-code/koch-trainer',
	farnsworthTrainer: '/morse-code/farnsworth-trainer',
} as const

export type MorsePageId = keyof typeof MORSE_PATHS

/** True when the routing locale has a genuine shipped Morse UI. */
export function isMorseUiLocale (value: string): value is MorseUiLocale {
	return (MORSE_UI_LOCALES as readonly string[]).includes(value)
}

/** Localized public path for a Morse page. */
export function morseLocalePath (
	locale: MorseUiLocale,
	page: MorsePageId,
): string {
	return localePath(locale as RoutingLocale, MORSE_PATHS[page])
}

/**
 * Home crumb href for Morse trails.
 *
 * Site homepages exist only for `siteLocales`. Market locales 404 on
 * `/de`, `/pt-BR`, `/fr`, … so those Home crumbs point at `/`.
 */
export function morseHomeBreadcrumbHref (locale: MorseUiLocale): string {
	if (isSiteLocale(locale)) {
		return localePath(locale, '/')
	}
	return '/'
}

/**
 * True when a pathname belongs to the Morse privacy surface
 * (with or without a locale prefix).
 */
export function isMorsePrivacyPath (pathname: string | null): boolean {
	if (!pathname) {
		return false
	}
	const logical = stripLocalePrefix(pathname)
	return logical === '/morse-code' || logical.startsWith('/morse-code/')
}
