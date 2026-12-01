/**
 * EN ↔ market-locale language switching for Shift Work privacy surfaces.
 *
 * Preserves schedule workspace in localStorage (same origin). Navigates to the
 * equivalent public path for the target locale when the page is available;
 * otherwise falls back to the Shift Work hub in that locale (or EN hub).
 */

import type { RoutingLocale } from '@/lib/i18n'
import { stripLocalePrefix } from '@/lib/site-url'
import {
	findShiftWorkPageByLocalePathname,
	resolveShiftWorkLocalePath,
} from '@/lib/shift-work/i18n/routes'
import { isShiftWorkPageAvailableInLocale } from '@/lib/shift-work/i18n/access'
import {
	listShiftWorkSeoPages,
	requireShiftWorkSeoPage,
} from '@/lib/shift-work/seo'
import type { ShiftWorkPageId } from '@/lib/shift-work/seo/types'

/**
 * Resolve the hard-navigation href when switching language on a Shift Work path.
 */
export function resolveShiftWorkLanguageSwitchHref (
	pathname: string | null | undefined,
	fromLocale: RoutingLocale,
	toLocale: RoutingLocale,
): string {
	const pages = listShiftWorkSeoPages()
	const logical = stripLocalePrefix(pathname || '/')
	const pageId = findShiftWorkPageByLocalePathname(
		pages,
		logical,
		fromLocale,
	) as ShiftWorkPageId | undefined

	if (pageId && isShiftWorkPageAvailableInLocale(pageId, toLocale)) {
		return resolveShiftWorkLocalePath(
			requireShiftWorkSeoPage(pageId),
			toLocale,
		)
	}

	// Prefer hub when the current page is not published in the target locale.
	if (isShiftWorkPageAvailableInLocale('SW-001', toLocale)) {
		return resolveShiftWorkLocalePath(
			requireShiftWorkSeoPage('SW-001'),
			toLocale,
		)
	}

	return '/shift-work'
}
