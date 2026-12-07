/**
 * Morse metadata builders (Phase W4).
 *
 * Reuses site-wide localeUrl / languageAlternates. Does not invent /en routes.
 * Unreleased pages always emit noindex. Hreflang lists only genuine EN/RU pages.
 */

import type { Metadata } from 'next'
import { toOpenGraphLocale } from '@/lib/i18n'
import { languageAlternates, localeUrl } from '@/lib/site-url'
import type { MorseUiLocale } from '@/lib/morse-code/paths'
import {
	isMorseIndexable,
	requireMorseSeoPage,
} from './registry'
import type {
	MorseCanonicalMetadataInput,
	MorseSeoPage,
	MorseSeoPageId,
} from './types'

function resolveTitle (
	page: MorseSeoPage,
	locale: MorseUiLocale,
	title?: string,
): string {
	if (title?.trim()) return title.trim()
	const localized = page.localizedTitleFallback[locale]
	if (localized?.trim()) return localized.trim()
	return page.titleFallback
}

function resolveDescription (
	page: MorseSeoPage,
	locale: MorseUiLocale,
	description?: string,
): string {
	if (description?.trim()) return description.trim()
	const localized = page.localizedDescriptionFallback[locale]
	if (localized?.trim()) return localized.trim()
	return page.descriptionFallback
}

/**
 * Reciprocal hreflang map for real Morse equivalents only.
 * x-default points at the English unprefixed URL.
 */
export function buildMorseLanguageAlternates (
	page: MorseSeoPage,
): Record<string, string> | undefined {
	if (page.availableLocales.length === 0) {
		return undefined
	}

	return languageAlternates(page.route, page.availableLocales, {
		xDefaultLocale: page.availableLocales.includes('en') ? 'en' : null,
	})
}

/**
 * Build Next.js Metadata for a registry page.
 * Implemented (pre-release) pages stay noindex/nofollow.
 */
export function buildMorsePageMetadata (
	input: MorseCanonicalMetadataInput,
): Metadata {
	const { locale, page } = input
	const title = resolveTitle(page, locale, input.title)
	const description = resolveDescription(page, locale, input.description)
	const canonical = localeUrl(locale, page.route)
	const indexable = isMorseIndexable(page)
	const languages = buildMorseLanguageAlternates(page)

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

export function buildMorseMetadataById (
	locale: MorseUiLocale,
	id: MorseSeoPageId,
	overrides?: { title?: string; description?: string },
): Metadata {
	return buildMorsePageMetadata({
		locale,
		page: requireMorseSeoPage(id),
		title: overrides?.title,
		description: overrides?.description,
	})
}
