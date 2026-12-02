/**
 * Partial-coverage access gates for Shift Work pages (Phase 6B).
 *
 * A locale may be routable site-wide without publishing every Shift Work page.
 * Incomplete or unlisted locale/page pairs must 404 — never render silent EN
 * fallback HTML that could be crawled as a localized URL.
 */

import { isRoutingLocale, type RoutingLocale } from '@/lib/i18n'
import { getShiftWorkSeoPage } from '@/lib/shift-work/seo/registry'
import type {
	ShiftWorkPageId,
	ShiftWorkSeoPage,
} from '@/lib/shift-work/seo/types'

/**
 * Whether the registry currently exposes this page in the given locale.
 * Candidates are never publicly accessible.
 */
export function isShiftWorkPageAvailableInLocale (
	pageId: ShiftWorkPageId,
	locale: RoutingLocale,
): boolean {
	const page = getShiftWorkSeoPage(pageId)
	if (!page) return false
	return isShiftWorkPageRecordAvailableInLocale(page, locale)
}

export function isShiftWorkPageRecordAvailableInLocale (
	page: Pick<ShiftWorkSeoPage, 'availableLocales' | 'releaseStatus'>,
	locale: RoutingLocale,
): boolean {
	if (
		page.releaseStatus !== 'implemented' &&
		page.releaseStatus !== 'release-approved'
	) {
		return false
	}
	return page.availableLocales.includes(locale)
}

/**
 * Parse a route param into a Locale only when the page is published there.
 * Returns null when the caller should invoke `notFound()`.
 *
 * Site locales such as ru/es/tr/hi and market locales without registry
 * membership never pass — preventing accidental EN-fallback pages.
 */
export function resolveShiftWorkPageLocale (
	pageId: ShiftWorkPageId,
	localeParam: string,
): RoutingLocale | null {
	if (!isRoutingLocale(localeParam)) return null
	if (!isShiftWorkPageAvailableInLocale(pageId, localeParam)) {
		return null
	}
	return localeParam
}

/**
 * Guard used by server pages: returns the locale or signals not-found.
 */
export function requireImplementedShiftWorkLocale (
	pageId: ShiftWorkPageId,
	localeParam: string,
): RoutingLocale | null {
	return resolveShiftWorkPageLocale(pageId, localeParam)
}
