/**
 * Morse breadcrumb builders from the SEO registry (Phase W4).
 *
 * Visible crumbs and BreadcrumbList JSON-LD share the same label resolver.
 */

import type { BreadcrumbItem } from '@/lib/navigation/breadcrumbs'
import { localePath } from '@/lib/site-url'
import {
	morseHomeBreadcrumbHref,
	type MorseUiLocale,
} from '@/lib/morse-code/paths'
import {
	getMorseSeoPage,
	requireMorseSeoPage,
} from './registry'
import type { MorseSeoPage, MorseSeoPageId } from './types'

export function resolveMorseBreadcrumbLabel (
	page: MorseSeoPage,
	locale: MorseUiLocale,
): string {
	const override = page.localizedBreadcrumbLabel[locale]
	if (override?.trim()) return override.trim()
	return page.breadcrumbLabelFallback
}

const HOME_LABELS: Record<MorseUiLocale, string> = {
	en: 'Home',
	ru: 'Главная',
	de: 'Start',
	es: 'Inicio',
	fr: 'Accueil',
	'pt-BR': 'Início',
	it: 'Home',
	pl: 'Strona główna',
	tr: 'Ana Sayfa',
	id: 'Beranda',
}

export function resolveMorseHomeBreadcrumbLabel (
	locale: MorseUiLocale,
): string {
	return HOME_LABELS[locale]
}

/**
 * Build Home → Morse hub → page using registry parent links.
 */
export function getMorseBreadcrumbs (
	locale: MorseUiLocale,
	pageId: MorseSeoPageId,
): BreadcrumbItem[] {
	const page = requireMorseSeoPage(pageId)
	const chain: MorseSeoPageId[] = [pageId]
	let parentId = page.breadcrumbParentId
	const guard = new Set<MorseSeoPageId>([pageId])

	while (parentId) {
		if (guard.has(parentId)) {
			throw new Error(`Breadcrumb cycle detected at ${parentId}`)
		}
		guard.add(parentId)
		chain.unshift(parentId)
		parentId = getMorseSeoPage(parentId)?.breadcrumbParentId
	}

	const home: BreadcrumbItem = {
		label: resolveMorseHomeBreadcrumbLabel(locale),
		href: morseHomeBreadcrumbHref(locale),
	}

	const items = chain.map((id) => {
		const node = requireMorseSeoPage(id)
		return {
			label: resolveMorseBreadcrumbLabel(node, locale),
			href: localePath(locale, node.route),
		}
	})

	return [home, ...items]
}
