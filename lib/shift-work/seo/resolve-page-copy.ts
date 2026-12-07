/**
 * Resolve localized Shift Work SEO title/description from the same
 * dictionaries used by generateMetadata.
 *
 * Registry `titleFallback` stays English. JSON-LD must not keep that
 * English fallback on pt-BR/de pages when a genuine dictionary value exists.
 */

import { createT, type RoutingLocale } from '@/lib/i18n'
import { loadShiftWorkSeoDictionary } from '@/lib/shift-work/load-shift-work-ui-dict'
import type { ShiftWorkSeoPage } from './types'

export interface ShiftWorkResolvedSeoCopy {
	title: string
	description: string
}

function readDictionaryValue (
	t: (key: string) => string,
	key: string,
): string | undefined {
	const namespacedKey = key.replace('shift-work/seo.', 'shift-work.seo.')
	const value = t(namespacedKey)
	// createT returns the key itself when a translation is missing.
	if (!value || value.includes('shift-work.seo.')) return undefined
	return value
}

/**
 * Load locale SEO copy for a registry page.
 * Falls back to registry English strings only when the dictionary key is absent.
 */
export async function resolveShiftWorkSeoCopy (
	page: ShiftWorkSeoPage,
	locale: RoutingLocale,
): Promise<ShiftWorkResolvedSeoCopy> {
	const seoDict = await loadShiftWorkSeoDictionary(locale)
	const t = createT(seoDict)
	const titleFromDict = readDictionaryValue(t, page.titleKey)
	const descriptionFromDict = readDictionaryValue(t, page.descriptionKey)

	return {
		title:
			titleFromDict ||
			page.localizedTitleFallback?.[locale] ||
			page.titleFallback,
		description:
			descriptionFromDict ||
			page.localizedDescriptionFallback?.[locale] ||
			page.descriptionFallback,
	}
}
