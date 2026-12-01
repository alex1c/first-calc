/**
 * Shift Work breadcrumb builders from the SEO registry (Phase 3E.1 + 6B).
 */

import type { RoutingLocale } from '@/lib/i18n'
import type { BreadcrumbItem } from '@/lib/navigation/breadcrumbs'
import { resolveShiftWorkLocalePath } from '@/lib/shift-work/i18n/routes'
import { localePath } from '@/lib/site-url'
import {
	getShiftWorkSeoPage,
	requireShiftWorkSeoPage,
} from './registry'
import type { ShiftWorkPageId } from './types'

function breadcrumbLabel (
	page: ReturnType<typeof requireShiftWorkSeoPage>,
	locale: RoutingLocale,
): string {
	return page.localizedBreadcrumbLabel?.[locale] || page.breadcrumbLabelFallback
}

/**
 * Build breadcrumb trail Home → … → page using registry parent links.
 * Hrefs are locale-aware; labels use localized fallbacks when present.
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
		label: 'Home',
		href: localePath(locale, '/'),
	}

	const items = chain.map((id) => {
		const node = requireShiftWorkSeoPage(id)
		return {
			label: breadcrumbLabel(node, locale),
			href: resolveShiftWorkLocalePath(node, locale),
		}
	})

	return [home, ...items]
}
