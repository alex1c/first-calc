/**
 * Server loader for Morse UI dictionaries (Phase W2).
 * Pages 404 unless the locale is in MORSE_UI_LOCALES. Each shipped locale
 * must provide a complete genuine dictionary; English must not masquerade.
 */

import { loadNamespaces } from '@/lib/i18n'
import type { Dictionary } from '@/lib/i18n'
import type { MorseUiLocale } from '@/lib/morse-code/paths'

export async function loadMorseUiDictionary (
	locale: MorseUiLocale,
): Promise<Dictionary> {
	return loadNamespaces(locale, ['morse-code/ui'])
}
