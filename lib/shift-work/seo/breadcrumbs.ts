/**
 * Shift Work breadcrumb builders from the SEO registry (Phase 3E.1).
 */

import type { Locale } from '@/lib/i18n'
import { localePath } from '@/lib/site-url'
import type { BreadcrumbItem } from '@/lib/navigation/breadcrumbs'
import {
	getShiftWorkSeoPage,
	requireShiftWorkSeoPage,
} from './registry'
import type { ShiftWorkPageId } from './types'

/**
 * Build breadcrumb trail Home → … → page using registry parent links.
 * Labels use fallbacks until SEO i18n namespaces ship in 3E.2.
 */
export function getShiftWorkBreadcrumbs (
	locale: Locale,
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
			label: node.breadcrumbLabelFallback,
			href: localePath(locale, node.route),
		}
	})

	return [home, ...items]
}
