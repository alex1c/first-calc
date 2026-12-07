/**
 * Locale-aware generateMetadata helper for Shift Work App Router pages.
 */

import type { Metadata } from 'next'
import { requireImplementedShiftWorkLocale } from '@/lib/shift-work/i18n/access'
import {
	buildShiftWorkMetadataById,
	requireShiftWorkSeoPage,
} from '@/lib/shift-work/seo'
import { resolveShiftWorkSeoCopy } from '@/lib/shift-work/seo/resolve-page-copy'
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
	const copy = await resolveShiftWorkSeoCopy(page, locale)

	return buildShiftWorkMetadataById(locale, pageId, {
		title: copy.title,
		description: copy.description,
	})
}
