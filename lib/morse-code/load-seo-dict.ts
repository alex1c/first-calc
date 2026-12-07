/**
 * Server loader for Morse SEO dictionaries (Phase W4).
 * Pages 404 unless the locale is in MORSE_UI_LOCALES. Each shipped locale
 * must provide a complete genuine dictionary; English must not masquerade.
 */

import { loadNamespaces } from '@/lib/i18n'
import type { Dictionary } from '@/lib/i18n'
import type { MorseUiLocale } from '@/lib/morse-code/paths'

export async function loadMorseSeoDictionary (
	locale: MorseUiLocale,
): Promise<Dictionary> {
	return loadNamespaces(locale, ['morse-code/seo'])
}

/** UI + SEO namespaces for pages that render both chrome copy and SSR content. */
export async function loadMorsePageDictionaries (
	locale: MorseUiLocale,
): Promise<Dictionary> {
	return loadNamespaces(locale, ['morse-code/ui', 'morse-code/seo'])
}
