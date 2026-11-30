/**
 * Server-side loader for the Shift Work UI namespace.
 * Pass the result as `initialDict` into ShiftCalendarApp so SSR HTML
 * contains translated labels instead of raw keys.
 */

import { loadNamespaces, type Dictionary, type Locale } from '@/lib/i18n'

const SHIFT_WORK_UI_NS = ['shift-work/ui'] as const

/**
 * Load the English (or requested) Shift Work UI dictionary for SSR hydration.
 * Stable for the mount locale — safe to pass into useClientT as initialDict.
 */
export async function loadShiftWorkUiDictionary (
	locale: Locale = 'en',
): Promise<Dictionary> {
	return loadNamespaces(locale, SHIFT_WORK_UI_NS)
}
