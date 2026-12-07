/**
 * Percentage URL canonical policy.
 *
 * Two live surfaces currently describe the same percentage-of-a-number intent:
 * - Legacy landing: `/percentage-of-a-number`
 * - Categorized calculator: `/calculators/math/percentage-of-a-number`
 *
 * Approved SEO.md keeps legacy tool URLs stable for inbound equity. Homepage
 * featured tools and the legacy related graph already point at the legacy URL.
 * The preferred indexable URL is therefore the legacy landing. The categorized
 * page stays reachable for catalog navigation, but it is noindex,follow and
 * canonicalizes to the same-locale legacy URL.
 */

import type { Metadata } from 'next'
import type { Locale } from '@/lib/i18n'
import { languageAlternates, localeUrl } from '@/lib/site-url'
import {
	isPrimarySiteContentLocale,
	PRIMARY_SITE_CONTENT_LOCALES,
} from '@/lib/seo/incomplete-locale'

/** Preferred public percentage tool path. English omits the locale prefix. */
export const PREFERRED_PERCENTAGE_PATH = '/percentage-of-a-number'

/** Categorized calculator slug that duplicates the legacy percentage tool. */
export const CATEGORIZED_PERCENTAGE_SLUG = 'percentage-of-a-number'

/**
 * Canonical/robots metadata for the categorized percentage calculator.
 *
 * RU categorized copy exists in the hardcoded TypeScript definition, but it
 * is still a duplicate of the RU legacy landing and lacks an item-file
 * provenance record. Indexing stays off until a later owner decision.
 */
export function categorizedPercentageMetadata (
	locale: Locale,
): Pick<Metadata, 'alternates' | 'robots'> {
	const canonicalLocale = isPrimarySiteContentLocale(locale) ? locale : 'en'
	return {
		robots: { index: false, follow: true },
		alternates: {
			canonical: localeUrl(canonicalLocale, PREFERRED_PERCENTAGE_PATH),
			languages: languageAlternates(
				PREFERRED_PERCENTAGE_PATH,
				PRIMARY_SITE_CONTENT_LOCALES,
			),
		},
	}
}
