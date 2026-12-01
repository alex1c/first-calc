/**
 * Locale-aware Shift Work path resolution (Phase 6B).
 *
 * Stable page IDs stay independent of translated URL segments. Default public
 * paths reuse English nested segments under each locale prefix:
 *   EN     → /shift-work/...
 *   pt-BR  → /pt-BR/shift-work/...
 *   de     → /de/shift-work/...
 *
 * Optional `localeRoutes` on the SEO registry may override the pathname for a
 * locale when a localized slug is justified. App Router file paths remain the
 * English segments until a rewrite layer is added for alternate slugs.
 */

import type { RoutingLocale } from '@/lib/i18n'
import { localePath, localeUrl } from '@/lib/site-url'
import type { ShiftWorkSeoPage } from '@/lib/shift-work/seo/types'

/**
 * Resolve the public pathname (no locale prefix) for a page in a locale.
 */
export function resolveShiftWorkPathname (
	page: Pick<ShiftWorkSeoPage, 'route' | 'localeRoutes'>,
	locale: RoutingLocale,
): string {
	const override = page.localeRoutes?.[locale]
	if (typeof override === 'string' && override.startsWith('/shift-work')) {
		return override
	}
	return page.route
}

/** Locale-prefixed path for in-app links (EN omits `/en`). */
export function resolveShiftWorkLocalePath (
	page: Pick<ShiftWorkSeoPage, 'route' | 'localeRoutes'>,
	locale: RoutingLocale,
): string {
	return localePath(locale, resolveShiftWorkPathname(page, locale))
}

/** Absolute public URL for canonicals, hreflang, PDF source links. */
export function resolveShiftWorkLocaleUrl (
	page: Pick<ShiftWorkSeoPage, 'route' | 'localeRoutes'>,
	locale: RoutingLocale,
): string {
	return localeUrl(locale, resolveShiftWorkPathname(page, locale))
}

/**
 * Build a reverse lookup from any known pathname (default or locale override)
 * back to the registry page id via caller-supplied pages list.
 */
export function findShiftWorkPageByLocalePathname (
	pages: readonly Pick<ShiftWorkSeoPage, 'id' | 'route' | 'localeRoutes'>[],
	pathname: string,
	locale: RoutingLocale,
): string | undefined {
	const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`
	for (const page of pages) {
		if (resolveShiftWorkPathname(page, locale) === normalized) {
			return page.id
		}
		if (page.route === normalized) {
			return page.id
		}
	}
	return undefined
}
