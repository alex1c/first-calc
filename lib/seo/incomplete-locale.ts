/**
 * Incomplete-locale SEO policy for site chrome pages.
 *
 * EN and RU currently have genuine hub and legacy copy. ES/TR/HI remain
 * reachable, but most site hubs and legacy landings still fall back to
 * English body copy. Those incomplete URLs must stay out of the indexable
 * set until translations are real.
 *
 * Canonical rule used here:
 * - English-equivalent fallback landings: noindex,follow + EN canonical
 * - Mixed/incomplete hubs: noindex,follow + self-canonical
 *   (the page is not a clean English duplicate)
 */

import type { Metadata } from 'next'
import type { Locale } from '@/lib/i18n'
import { defaultLocale } from '@/lib/i18n'
import { languageAlternates, localeUrl } from '@/lib/site-url'

/** Locales with genuine site-hub and legacy landing copy. */
export const PRIMARY_SITE_CONTENT_LOCALES = ['en', 'ru'] as const satisfies readonly Locale[]

export type PrimarySiteContentLocale =
	(typeof PRIMARY_SITE_CONTENT_LOCALES)[number]

/** True when the locale has genuine EN/RU site content rather than fallback. */
export function isPrimarySiteContentLocale (
	locale: Locale,
): locale is PrimarySiteContentLocale {
	return (PRIMARY_SITE_CONTENT_LOCALES as readonly Locale[]).includes(locale)
}

/**
 * Metadata for mixed incomplete hubs such as `/es`, `/es/calculators`,
 * and `/es/tools`.
 *
 * These pages mix translated chrome/titles with English fallback body copy,
 * so they are not treated as English duplicates. They keep a self-canonical
 * and are excluded from the indexable hreflang set.
 */
export function incompleteHubMetadata (
	locale: Locale,
	pathname: string,
): Pick<Metadata, 'alternates' | 'robots'> {
	const isComplete = isPrimarySiteContentLocale(locale)
	return {
		alternates: {
			canonical: localeUrl(locale, pathname),
			languages: languageAlternates(pathname, PRIMARY_SITE_CONTENT_LOCALES),
		},
		...(!isComplete && { robots: { index: false, follow: true } }),
	}
}

/**
 * Metadata for English-equivalent fallback landings.
 *
 * ES/TR/HI legacy pages currently render the English landing body, so they
 * point the canonical at the English URL and stay noindex,follow.
 * `forceNoindex` keeps infinite dynamic legacy URLs out of the index even
 * for EN/RU.
 */
export function equivalentFallbackMetadata (
	locale: Locale,
	pathname: string,
	options: { forceNoindex?: boolean } = {},
): Pick<Metadata, 'alternates' | 'robots'> {
	const hasLocalizedContent = isPrimarySiteContentLocale(locale)
	const shouldNoindex = options.forceNoindex || !hasLocalizedContent
	return {
		alternates: {
			canonical: localeUrl(
				hasLocalizedContent ? locale : defaultLocale,
				pathname,
			),
			languages: languageAlternates(pathname, PRIMARY_SITE_CONTENT_LOCALES),
		},
		...(shouldNoindex && { robots: { index: false, follow: true } }),
	}
}
