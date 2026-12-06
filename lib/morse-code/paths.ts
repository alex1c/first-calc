/**
 * Morse Code Tools path helpers (Phase W2).
 *
 * English public URLs omit `/en`. Russian uses `/ru`. Other locales are
 * not published in W2.
 */

import { localePath, stripLocalePrefix } from '@/lib/site-url'
import type { Locale } from '@/lib/i18n'

export const MORSE_UI_LOCALES = ['en', 'ru'] as const
export type MorseUiLocale = (typeof MORSE_UI_LOCALES)[number]

export const MORSE_PATHS = {
	hub: '/morse-code',
	translator: '/morse-code/translator',
	alphabet: '/morse-code/alphabet',
	audioGenerator: '/morse-code/audio-generator',
} as const

export type MorsePageId = keyof typeof MORSE_PATHS

/** True when the routing locale has W2 Morse UI copy. */
export function isMorseUiLocale (value: string): value is MorseUiLocale {
	return value === 'en' || value === 'ru'
}

/** Localized public path for a Morse page. */
export function morseLocalePath (
	locale: MorseUiLocale,
	page: MorsePageId,
): string {
	return localePath(locale as Locale, MORSE_PATHS[page])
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
