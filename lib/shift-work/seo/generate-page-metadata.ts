/**
 * Locale-aware generateMetadata helper for Shift Work App Router pages.
 */

import type { Metadata } from 'next'
import { createT } from '@/lib/i18n'
import { requireImplementedShiftWorkLocale } from '@/lib/shift-work/i18n/access'
import { loadShiftWorkSeoDictionary } from '@/lib/shift-work/load-shift-work-ui-dict'
import {
	buildShiftWorkMetadataById,
	requireShiftWorkSeoPage,
} from '@/lib/shift-work/seo'
import type { ShiftWorkPageId } from '@/lib/shift-work/seo/types'

/**
 * Build metadata for a registry page using the request locale.
 * Falls back to English title/description strings from the registry when the
 * SEO dictionary key is missing — selected pt-BR pages ship complete keys.
 */
export async function generateShiftWorkPageMetadata (
	pageId: ShiftWorkPageId,
	localeParam: string,
): Promise<Metadata> {
	const locale = requireImplementedShiftWorkLocale(pageId, localeParam)
	if (!locale) {
		// Unavailable locale/page pairs 404 at render; keep metadata noindex.
		return { robots: { index: false, follow: false } }
	}

	const page = requireShiftWorkSeoPage(pageId)
	const seoDict = await loadShiftWorkSeoDictionary(locale)
	const t = createT(seoDict)
	const titleKey = page.titleKey.replace(/^shift-work\//, 'shift-work/')
	// Keys in dict are nested under shift-work.seo after loadNamespaces merge.
	const titleFromDict = t(titleKey.replace('shift-work/seo.', 'shift-work.seo.'))
	const descFromDict = t(
		page.descriptionKey.replace('shift-work/seo.', 'shift-work.seo.'),
	)
	const title =
		titleFromDict && !titleFromDict.includes('shift-work.seo.')
			? titleFromDict
			: undefined
	const description =
		descFromDict && !descFromDict.includes('shift-work.seo.')
			? descFromDict
			: undefined

	return buildShiftWorkMetadataById(locale, pageId, { title, description })
}
