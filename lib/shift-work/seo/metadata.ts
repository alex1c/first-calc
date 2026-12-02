/**
 * Shift Work metadata builders (Phase 3E.1 + Phase 6B localization).
 *
 * Reuses site-wide localeUrl / languageAlternates. Does not invent /en routes.
 * Unreleased pages always emit noindex. Hreflang only lists real equivalents.
 */

import type { Metadata } from 'next'
import type { RoutingLocale } from '@/lib/i18n'
import { toOpenGraphLocale } from '@/lib/i18n'
import { languageAlternates } from '@/lib/site-url'
import {
	resolveShiftWorkLocaleUrl,
	resolveShiftWorkPathname,
} from '@/lib/shift-work/i18n/routes'
import {
	isShiftWorkIndexable,
	requireShiftWorkSeoPage,
} from './registry'
import type {
	ShiftWorkCanonicalMetadataInput,
	ShiftWorkPageId,
	ShiftWorkSeoPage,
} from './types'

function resolveTitle (
	page: ShiftWorkSeoPage,
	locale: RoutingLocale,
	title?: string,
): string {
	if (title?.trim()) return title.trim()
	const localized = page.localizedTitleFallback?.[locale]
	if (localized?.trim()) return localized.trim()
	return page.titleFallback
}

function resolveDescription (
	page: ShiftWorkSeoPage,
	locale: RoutingLocale,
	description?: string,
): string {
	if (description?.trim()) return description.trim()
	const localized = page.localizedDescriptionFallback?.[locale]
	if (localized?.trim()) return localized.trim()
	return page.descriptionFallback
}

/**
 * Reciprocal hreflang map for registry pages.
 * - en-only / reciprocal with EN: x-default → English equivalent
 * - national-only without EN: no fake EN URL; x-default omitted unless a
 *   designated national locale is the only cluster (caller policy)
 */
export function buildShiftWorkLanguageAlternates (
	page: ShiftWorkSeoPage,
): Record<string, string> | undefined {
	if (page.availableLocales.length === 0) {
		return undefined
	}

	if (page.hreflangPolicy === 'national-only') {
		const hasEnglish = page.availableLocales.includes('en')
		if (!hasEnglish) {
			// National-only cluster with no EN equivalent — list real locales
			// only and omit x-default so we never advertise a fake EN URL.
			const pathByLocale: Partial<Record<RoutingLocale, string>> = {}
			for (const locale of page.availableLocales) {
				pathByLocale[locale] = resolveShiftWorkPathname(page, locale)
			}
			const languages = languageAlternates(
				page.route,
				page.availableLocales,
				{
					pathByLocale,
					xDefaultLocale: null,
					useBcp47Keys: true,
				},
			)
			return Object.keys(languages).length > 0 ? languages : undefined
		}
	}

	const pathByLocale: Partial<Record<RoutingLocale, string>> = {}
	for (const locale of page.availableLocales) {
		pathByLocale[locale] = resolveShiftWorkPathname(page, locale)
	}

	return languageAlternates(page.route, page.availableLocales, {
		pathByLocale,
		xDefaultLocale: page.availableLocales.includes('en') ? 'en' : null,
		useBcp47Keys: true,
	})
}

/**
 * Build Next.js Metadata for a registry page.
 * Candidates and non-release-approved pages stay noindex/nofollow.
 * Canonical is always self-referencing for the requested locale path.
 */
export function buildShiftWorkPageMetadata (
	input: ShiftWorkCanonicalMetadataInput,
): Metadata {
	const { locale, page } = input
	const title = resolveTitle(page, locale, input.title)
	const description = resolveDescription(page, locale, input.description)
	const canonical = resolveShiftWorkLocaleUrl(page, locale)
	const indexable = isShiftWorkIndexable(page)
	const languages = buildShiftWorkLanguageAlternates(page)

	return {
		title,
		description,
		alternates: {
			canonical,
			...(languages ? { languages } : {}),
		},
		robots: indexable
			? { index: true, follow: true }
			: { index: false, follow: false },
		openGraph: {
			title,
			description,
			url: canonical,
			type: 'website',
			siteName: 'First Calc',
			locale: toOpenGraphLocale(locale),
		},
		twitter: {
			card: 'summary',
			title,
			description,
		},
	}
}

export function buildShiftWorkMetadataById (
	locale: RoutingLocale,
	id: ShiftWorkPageId,
	overrides?: { title?: string; description?: string },
): Metadata {
	return buildShiftWorkPageMetadata({
		locale,
		page: requireShiftWorkSeoPage(id),
		title: overrides?.title,
		description: overrides?.description,
	})
}

/**
 * Guard helper for generateMetadata callers: refuse indexing when the
 * environment-wide indexing kill-switch is on (handled by layouts) or when
 * the registry page is not release-approved.
 */
export function shiftWorkRobotsForPage (page: ShiftWorkSeoPage): Metadata['robots'] {
	if (!isShiftWorkIndexable(page)) {
		return { index: false, follow: false }
	}
	return { index: true, follow: true }
}
