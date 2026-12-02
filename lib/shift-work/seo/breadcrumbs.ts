/**
 * Shift Work breadcrumb builders from the SEO registry (Phase 3E.1 + 6B/6F.1).
 *
 * Visible crumbs and BreadcrumbList JSON-LD must share the same label resolver
 * so intermediate trail segments stay localized for pt-BR and de.
 */

import {
	defaultLocale,
	isShiftWorkMarketLocale,
	type RoutingLocale,
} from '@/lib/i18n'
import type { BreadcrumbItem } from '@/lib/navigation/breadcrumbs'
import { resolveShiftWorkLocalePath } from '@/lib/shift-work/i18n/routes'
import { localePath } from '@/lib/site-url'
import enSeo from '../../../locales/en/shift-work/seo.json'
import ptSeo from '../../../locales/pt-BR/shift-work/seo.json'
import deSeo from '../../../locales/de/shift-work/seo.json'
import {
	getShiftWorkSeoPage,
	requireShiftWorkSeoPage,
} from './registry'
import type { ShiftWorkPageId, ShiftWorkSeoPage } from './types'

type SeoDict = Record<string, unknown>

const SEO_BY_LOCALE: Partial<Record<RoutingLocale, SeoDict>> = {
	en: enSeo as SeoDict,
	'pt-BR': ptSeo as SeoDict,
	de: deSeo as SeoDict,
}

/**
 * Read a dotted path from a nested SEO dictionary object.
 * Returns undefined when any segment is missing or non-object.
 */
function readSeoPath (dict: SeoDict, path: string): string | undefined {
	const parts = path.split('.')
	let cursor: unknown = dict
	for (const part of parts) {
		if (!cursor || typeof cursor !== 'object') return undefined
		cursor = (cursor as Record<string, unknown>)[part]
	}
	return typeof cursor === 'string' && cursor.trim() ? cursor.trim() : undefined
}

/**
 * Derive the SEO breadcrumb leaf path from the page titleKey.
 * Example: `shift-work/seo.hub.title` → `hub.breadcrumb`
 * Example: `shift-work/seo.pattern.5-on-2-off.title` → `pattern.5-on-2-off.breadcrumb`
 */
function breadcrumbDictPath (titleKey: string): string {
	return titleKey
		.replace(/^shift-work\/seo\./, '')
		.replace(/\.title$/, '.breadcrumb')
}

/**
 * Resolve the localized breadcrumb label for a registry page.
 * Priority: explicit registry override → SEO dictionary → English fallback.
 */
export function resolveShiftWorkBreadcrumbLabel (
	page: ShiftWorkSeoPage,
	locale: RoutingLocale,
): string {
	const override = page.localizedBreadcrumbLabel?.[locale]
	if (override?.trim()) return override.trim()

	const dict = SEO_BY_LOCALE[locale] || SEO_BY_LOCALE.en
	if (dict) {
		const fromDict = readSeoPath(dict, breadcrumbDictPath(page.titleKey))
		if (fromDict) return fromDict
	}

	return page.breadcrumbLabelFallback
}

/**
 * Localized Home / Início / Start crumb using SEO `homeLabel` when present.
 */
function resolveHomeBreadcrumbLabel (locale: RoutingLocale): string {
	const dict = SEO_BY_LOCALE[locale] || SEO_BY_LOCALE.en
	const fromDict = dict ? readSeoPath(dict, 'homeLabel') : undefined
	if (fromDict) return fromDict
	if (locale === 'pt-BR') return 'Início'
	if (locale === 'de') return 'Start'
	return 'Home'
}

/**
 * Home crumb href for Shift Work trails.
 *
 * Site homepages exist only for `siteLocales` (`en`/`ru`/`es`/`tr`/`hi`).
 * Market locales (`pt-BR`, `de`) 404 on `/pt-BR` and `/de` — Phase 8C P2.
 * Point those Home crumbs at the English site root (`/`) while keeping the
 * localized Home label. Do not invent empty localized homepage routes.
 */
export function resolveShiftWorkHomeBreadcrumbHref (
	locale: RoutingLocale,
): string {
	if (isShiftWorkMarketLocale(locale)) {
		return localePath(defaultLocale, '/')
	}
	return localePath(locale, '/')
}

/**
 * Build breadcrumb trail Home → … → page using registry parent links.
 * Hrefs remain locale-aware; labels resolve from SEO dictionaries so
 * visible UI and BreadcrumbList structured data stay consistent.
 */
export function getShiftWorkBreadcrumbs (
	locale: RoutingLocale,
	pageId: ShiftWorkPageId,
): BreadcrumbItem[] {
	const page = requireShiftWorkSeoPage(pageId)
	const chain: ShiftWorkPageId[] = [pageId]
	let parentId = page.breadcrumbParentId
	const guard = new Set<ShiftWorkPageId>([pageId])

	while (parentId) {
		if (guard.has(parentId)) {
			throw new Error(`Breadcrumb cycle detected at ${parentId}`)
		}
		guard.add(parentId)
		chain.unshift(parentId)
		parentId = getShiftWorkSeoPage(parentId)?.breadcrumbParentId
	}

	const home: BreadcrumbItem = {
		label: resolveHomeBreadcrumbLabel(locale),
		href: resolveShiftWorkHomeBreadcrumbHref(locale),
	}

	const items = chain.map((id) => {
		const node = requireShiftWorkSeoPage(id)
		return {
			label: resolveShiftWorkBreadcrumbLabel(node, locale),
			href: resolveShiftWorkLocalePath(node, locale),
		}
	})

	return [home, ...items]
}
