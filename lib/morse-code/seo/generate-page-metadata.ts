/**
 * Locale-aware generateMetadata helper for Morse App Router pages (Phase W4).
 */

import type { Metadata } from 'next'
import { createT } from '@/lib/i18n'
import { isMorseUiLocale, type MorsePageId } from '@/lib/morse-code/paths'
import { loadMorseSeoDictionary } from '@/lib/morse-code/load-seo-dict'
import {
	buildMorseMetadataById,
	requireMorseSeoPageByPageId,
} from '@/lib/morse-code/seo'

/**
 * Build metadata for a registry page using the request locale.
 * Unavailable locales 404 at render; metadata stays noindex.
 */
export async function generateMorsePageMetadata (
	page: MorsePageId,
	localeParam: string,
): Promise<Metadata> {
	if (!isMorseUiLocale(localeParam)) {
		return { robots: { index: false, follow: false } }
	}

	const registryPage = requireMorseSeoPageByPageId(page)
	const seoDict = await loadMorseSeoDictionary(localeParam)
	const t = createT(seoDict)
	const titleFromDict = t(registryPage.titleKey)
	const descFromDict = t(registryPage.descriptionKey)
	const title =
		titleFromDict && !titleFromDict.includes('morse-code.seo.')
			? titleFromDict
			: undefined
	const description =
		descFromDict && !descFromDict.includes('morse-code.seo.')
			? descFromDict
			: undefined

	return buildMorseMetadataById(localeParam, registryPage.id, {
		title,
		description,
	})
}
