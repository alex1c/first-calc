/**
 * Server loader for Morse UI dictionaries (Phase W2).
 * English is the fallback; RU pages ship a complete genuine dictionary.
 */

import { loadNamespaces } from '@/lib/i18n'
import type { Dictionary } from '@/lib/i18n'
import type { MorseUiLocale } from '@/lib/morse-code/paths'

export async function loadMorseUiDictionary (
	locale: MorseUiLocale,
): Promise<Dictionary> {
	return loadNamespaces(locale, ['morse-code/ui'])
}
