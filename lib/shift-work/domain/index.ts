/**
 * Shift Work domain — Phase 1A foundations + Phase 1B engine.
 *
 * No React, Next.js, DOM, storage, or network imports.
 *
 * Mobile provenance pin: b75d5cdeb091d64eca396b158c62482d1fe91e5f
 *
 * Phase 1B.2: internal calendar expansion helpers and raw override map
 * mutators are intentionally NOT re-exported from this barrel.
 */

export * from './constants'
export * from './errors'
export * from './dates'
export * from './cycle'
export * from './clock'
export * from './types'
export * from './boundaries'
export * from './timezone'
export * from './civil-datetime'
export * from './shift-definition'
export * from './schedule'
export * from './schedule-factory'
export * from './assignment'
export * from './interval'
export {
	assertPublicReportingRange,
	assertNoNonexistentReportingDates,
	reportingRangeToUtcBounds,
	expandWorkIntervals,
	sumClippedElapsedMinutes,
} from './expand'
export type { ExpansionResult } from './expand'
export {
	emptyOverrideMap,
	assertAssignmentOverride,
	assertOverrideMap,
	cancelAssignmentOverride,
	replaceAssignmentOverride,
} from './overrides'
export * from './occupancy'
export * from './calendar'
export * from './stats'
export * from './presets/catalog'
export * from './validate-schedule'
