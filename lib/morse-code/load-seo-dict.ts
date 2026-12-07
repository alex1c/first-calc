/**
 * Server loader for Morse SEO dictionaries (Phase W4).
 * English is the fallback; RU pages ship a complete genuine dictionary.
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
