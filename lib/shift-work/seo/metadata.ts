/**
 * Shift Work metadata builders (Phase 3E.1).
 *
 * Reuses site-wide localeUrl / languageAlternates. Does not invent /en routes.
 * Unreleased pages always emit noindex.
 */

import type { Metadata } from 'next'
import type { Locale } from '@/lib/i18n'
import {
	languageAlternates,
	localeUrl,
} from '@/lib/site-url'
import {
	isShiftWorkIndexable,
	requireShiftWorkSeoPage,
} from './registry'
import type {
	ShiftWorkCanonicalMetadataInput,
	ShiftWorkPageId,
	ShiftWorkSeoPage,
} from './types'

function resolveTitle (page: ShiftWorkSeoPage, title?: string): string {
	return title?.trim() || page.titleFallback
}

function resolveDescription (
	page: ShiftWorkSeoPage,
	description?: string,
): string {
	return description?.trim() || page.descriptionFallback
}

function languagesForPage (
	page: ShiftWorkSeoPage,
): Record<string, string> | undefined {
	if (page.hreflangPolicy === 'national-only') {
		// National-only pages must not invent English x-default targets when
		// no EN equivalent exists. Until such pages exist, return undefined.
		return undefined
	}

	return languageAlternates(page.route, page.availableLocales)
}

/**
 * Build Next.js Metadata for a registry page.
 * Candidates and non-release-approved pages stay noindex/nofollow.
 */
export function buildShiftWorkPageMetadata (
	input: ShiftWorkCanonicalMetadataInput,
): Metadata {
	const { locale, page } = input
	const title = resolveTitle(page, input.title)
	const description = resolveDescription(page, input.description)
	const canonical = localeUrl(locale, page.route)
	const indexable = isShiftWorkIndexable(page)
	const languages = languagesForPage(page)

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
			locale: locale === 'en' ? 'en_US' : locale,
		},
		twitter: {
			card: 'summary',
			title,
			description,
		},
	}
}

export function buildShiftWorkMetadataById (
	locale: Locale,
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
