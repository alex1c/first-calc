/**
 * Morse Code SEO page registry types (Phase W4).
 *
 * Distinguishes implemented pages from release-approved ones so unfinished
 * locales never enter hreflang, sitemap, or indexable metadata.
 */

import type { MorsePageId, MorseUiLocale } from '@/lib/morse-code/paths'

/** Stable registry IDs from the reserved SEO cluster. */
export type MorseSeoPageId =
	| 'MC-HUB'
	| 'MC-TR'
	| 'MC-AB'
	| 'MC-AU'
	| 'MC-TRN'
	| 'MC-PR'
	| 'MC-KOCH'
	| 'MC-FARN'

export type MorseSeoPageType = 'hub' | 'tool'

/**
 * Lifecycle relative to shipping.
 * - implemented: EN/RU route exists; indexing stays gated
 * - release-approved: owner approved for public SEO after W4.1/W5
 */
export type MorseReleaseStatus = 'implemented' | 'release-approved'

export interface MorseSeoPage {
	id: MorseSeoPageId
	/** Maps the registry record to the App Router page id. */
	pageId: MorsePageId
	/** Public pathname without locale prefix. English stays unprefixed. */
	route: string
	pageType: MorseSeoPageType
	primaryIntent: string
	/**
	 * Locales with a real, complete implementation of this page.
	 * W4.1 expands this list only after genuine dictionaries ship.
	 */
	availableLocales: readonly MorseUiLocale[]
	/** Planned W4.1 locales that must not appear in hreflang until genuine. */
	plannedLocales: readonly string[]
	releaseStatus: MorseReleaseStatus
	indexabilityPolicy: 'never' | 'after-release-gate'
	titleKey: string
	descriptionKey: string
	titleFallback: string
	descriptionFallback: string
	localizedTitleFallback: Partial<Record<MorseUiLocale, string>>
	localizedDescriptionFallback: Partial<Record<MorseUiLocale, string>>
	relatedPageIds: readonly MorseSeoPageId[]
	breadcrumbParentId?: MorseSeoPageId
	breadcrumbLabelFallback: string
	localizedBreadcrumbLabel: Partial<Record<MorseUiLocale, string>>
	privacySurface: 'morse'
	notes?: string
}

export interface MorseCanonicalMetadataInput {
	locale: MorseUiLocale
	page: MorseSeoPage
	title?: string
	description?: string
}
