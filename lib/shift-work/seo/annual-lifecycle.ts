/**
 * Annual Shift Work calendar page lifecycle policy (Phase 3E.1).
 *
 * Owner-approved in 3E.1 finalization. Registry fields `year`,
 * `indexabilityPolicy: 'year-conditional'`, and `contentRevision` support
 * this model without inventing hundreds of year URLs.
 */

import type { ShiftWorkSeoPage } from './types'
import { listShiftWorkSeoPages } from './registry'

export interface AnnualPageLifecyclePolicy {
	/** Evergreen interactive calendar remains permanent. */
	evergreenCalendarRoute: '/shift-work/calendar'
	/**
	 * Independently useful year-specific pages may coexist with evergreen.
	 * They are not auto-deleted when the year ends.
	 */
	allowIndependentYearPages: true
	/** Historical year pages remain available while useful. */
	keepHistoricalYearPagesWhileUseful: true
	/** Creating a new year page requires explicit owner approval. */
	requireOwnerApprovalForNewYearPages: true
	/** No combinatorial explosion of indexable year URLs. */
	forbidMassYearPageGeneration: true
	/** lastmod / contentRevision changes only after meaningful updates. */
	forbidArtificialLastmod: true
	/**
	 * Do not 301/canonical-collapse a year page solely because the year passed.
	 */
	forbidYearOnlyCanonicalConsolidation: true
}

export const SHIFT_WORK_ANNUAL_LIFECYCLE_POLICY: AnnualPageLifecyclePolicy = {
	evergreenCalendarRoute: '/shift-work/calendar',
	allowIndependentYearPages: true,
	keepHistoricalYearPagesWhileUseful: true,
	requireOwnerApprovalForNewYearPages: true,
	forbidMassYearPageGeneration: true,
	forbidArtificialLastmod: true,
	forbidYearOnlyCanonicalConsolidation: true,
}

export function listYearSpecificShiftWorkPages (): ShiftWorkSeoPage[] {
	return listShiftWorkSeoPages().filter((page) => typeof page.year === 'number')
}

/**
 * Whether a year page may be considered for indexing under the lifecycle
 * policy. Still requires release-approved status via registry helpers.
 */
export function isYearPageLifecycleEligible (page: ShiftWorkSeoPage): boolean {
	if (page.pageType !== 'year-calendar') return false
	if (typeof page.year !== 'number') return false
	if (page.indexabilityPolicy !== 'year-conditional') return false
	return true
}
