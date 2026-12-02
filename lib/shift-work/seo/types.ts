/**
 * Shift Work SEO page registry types (Phase 3E.1).
 *
 * Distinguishes planning candidates from implemented and release-approved
 * pages so unfinished URLs never enter navigation, sitemap, or indexables.
 */

import type { RoutingLocale } from '@/lib/i18n'

/** Stable page identifiers (Phase 0C SW-* lineage + 3D.2 cluster). */
export type ShiftWorkPageId =
	| 'SW-001'
	| 'SW-002'
	| 'SW-003'
	| 'SW-SCH-INDEX'
	| 'SW-SCH-2-2'
	| 'SW-SCH-3-3'
	| 'SW-SCH-4-4'
	| 'SW-SCH-5-2'
	| 'SW-SCH-7-7'
	| 'SW-SCH-14-14'
	| 'SW-SCH-21-21'
	| 'SW-SCH-28-28'
	| 'SW-SCH-24-48'
	| 'SW-SCH-48-96'
	| 'SW-SCH-24-72'
	| 'SW-TOOL-AM-I-WORKING'
	| 'SW-METHODOLOGY'
	| 'SW-COMPARE-SCHEDULES'
	| 'SW-DAYS-OFF-TOGETHER'
	| 'SW-RESEARCH-HUB'
	| 'SW-FF-HUB'
	| 'SW-FF-TOOL'
	| 'SW-NU-HUB'
	| 'SW-NU-TOOL'
	| 'SW-FIFO-HUB'
	| 'SW-FIFO-TOOL'

export type ShiftWorkPageType =
	| 'hub'
	| 'tool'
	| 'year-calendar'
	| 'schedule-index'
	| 'schedule-pattern'
	| 'methodology'
	| 'compare-patterns'
	| 'research-hub'
	| 'profession'
	| 'guide'
	| 'research-study'

/**
 * Lifecycle of a registry record relative to shipping.
 * - candidate: planning data only (no public route/nav/sitemap)
 * - implemented: route exists; still gated for indexing
 * - release-approved: owner approved for public SEO release gates
 */
export type ShiftWorkReleaseStatus =
	| 'candidate'
	| 'implemented'
	| 'release-approved'

export type ShiftWorkHreflangPolicy =
	| 'en-only'
	| 'reciprocal'
	| 'national-only'

export type ShiftWorkPrivacySurface = 'privacy' | 'tracked' | 'undecided'

export interface ShiftWorkSeoPage {
	/** Stable registry ID. */
	id: ShiftWorkPageId
	/**
	 * Proposed or live public pathname without locale prefix.
	 * Nested topical architecture is the owner-preferred proposal pending
	 * confirmation against Phase 0C flat paths (see DECISIONS open questions).
	 */
	route: string
	/**
	 * Optional Phase 0C flat alternative for migration / redirect planning.
	 * Not used for sitemap or canonical generation until approved.
	 */
	phase0cFlatRoute?: string
	pageType: ShiftWorkPageType
	/** Primary search intent (qualitative; not a keyword volume claim). */
	primaryIntent: string
	/** Domain preset id when the page is pattern-backed. */
	verifiedPresetId?: string
	/**
	 * Locales with a real, complete implementation of this page.
	 * Partial coverage is intentional — omit locales until dictionaries and
	 * editorial content pass completeness gates (Phase 6D/6E/6F).
	 */
	availableLocales: readonly RoutingLocale[]
	releaseStatus: ShiftWorkReleaseStatus
	/**
	 * Whether this page may ever be indexable after release approval.
	 * Combined with releaseStatus and robots policy at metadata time.
	 */
	indexabilityPolicy: 'never' | 'after-release-gate' | 'year-conditional'
	hreflangPolicy: ShiftWorkHreflangPolicy
	/**
	 * Optional per-locale pathname overrides (no locale prefix).
	 * Stable `id` remains the equivalence key for hreflang. Overrides must
	 * stay under `/shift-work` and must not invent `/en` prefixes.
	 */
	localeRoutes?: Partial<Record<RoutingLocale, string>>
	/** Metadata copy keys (namespaces registered later in 3E.2 / 6B+). */
	titleKey: string
	descriptionKey: string
	/** Interim English fallbacks until localized SEO namespaces ship. */
	titleFallback: string
	descriptionFallback: string
	/**
	 * Optional per-locale title/description fallbacks when SEO dictionaries
	 * are not yet loaded. Prefer dictionary keys for shipped locales.
	 */
	localizedTitleFallback?: Partial<Record<RoutingLocale, string>>
	localizedDescriptionFallback?: Partial<Record<RoutingLocale, string>>
	relatedPageIds: readonly ShiftWorkPageId[]
	/** Parent page id for breadcrumb hierarchy (omit for hub). */
	breadcrumbParentId?: ShiftWorkPageId
	breadcrumbLabelFallback: string
	/** Optional localized breadcrumb labels keyed by locale. */
	localizedBreadcrumbLabel?: Partial<Record<RoutingLocale, string>>

	/** Calendar year for year-specific pages (e.g. 2027). */
	year?: number
	/**
	 * Internal content revision marker for governance (may include suffixes).
	 * Never pass this value to schema.org dateModified — it is not an ISO date.
	 */
	contentRevision?: string
	/**
	 * Optional genuine editorial modification instant as ISO 8601 date or
	 * date-time. Omit when no trustworthy modification date is available.
	 * Do not invent build-time or revision-token substitutes.
	 */
	contentModifiedAt?: string
	/**
	 * Which document root should host the route once published.
	 * Interactive personal schedules stay on the privacy surface.
	 */
	privacySurface: ShiftWorkPrivacySurface
	/** True when included in the owner-documented first SEO cluster of 18. */
	firstClusterCandidate: boolean
	notes?: string
}

export interface ShiftWorkCanonicalMetadataInput {
	locale: RoutingLocale
	page: ShiftWorkSeoPage
	/**
	 * Absolute override for title/description when callers already resolved
	 * localized strings. Falls back to registry fallbacks.
	 */
	title?: string
	description?: string
}
