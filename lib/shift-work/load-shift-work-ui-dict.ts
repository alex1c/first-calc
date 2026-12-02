/**
 * Server-side loaders for Shift Work namespaces.
 * Pass results as `initialDict` into client apps so SSR HTML contains
 * translated labels instead of raw keys before hydration.
 */

import { loadNamespaces, type Dictionary, type RoutingLocale } from '@/lib/i18n'
import {
	SHIFT_WORK_SEO_NAMESPACES,
	SHIFT_WORK_UI_NAMESPACES,
} from '@/lib/shift-work/i18n/contracts'

/**
 * Load the Shift Work UI dictionary for SSR hydration.
 * Stable for the mount locale — safe to pass into useClientT as initialDict.
 */
export async function loadShiftWorkUiDictionary (
	locale: RoutingLocale = 'en',
): Promise<Dictionary> {
	return loadNamespaces(locale, SHIFT_WORK_UI_NAMESPACES)
}

/**
 * Load Shift Work SEO / metadata dictionary (titles, descriptions).
 * Missing locale files fall back to English via loadNamespaces.
 */
export async function loadShiftWorkSeoDictionary (
	locale: RoutingLocale = 'en',
): Promise<Dictionary> {
	return loadNamespaces(locale, SHIFT_WORK_SEO_NAMESPACES)
}

/**
 * Load UI + SEO namespaces together for pages that need both.
 */
export async function loadShiftWorkPageDictionaries (
	locale: RoutingLocale = 'en',
): Promise<Dictionary> {
	return loadNamespaces(locale, [
		...SHIFT_WORK_UI_NAMESPACES,
		...SHIFT_WORK_SEO_NAMESPACES,
	])
}
