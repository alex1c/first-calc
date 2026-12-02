/**
 * Approved Phase 0C.2 domain limits (specification constants).
 *
 * LOOKBACK_DAYS is defined for Phase 1B interval expansion; Phase 1A only
 * exposes the constant and validates related numeric bounds.
 *
 * Provenance: web specification (SHIFT_WORK_PHASE0C_ARCHITECTURE.md §6.8).
 * Mobile pin (context only): b75d5cdeb091d64eca396b158c62482d1fe91e5f
 */

/** Inclusive public civil-date input floor (YYYY-MM-DD). */
export const PUBLIC_CIVIL_DATE_MIN = '1900-01-01'

/** Inclusive public civil-date input ceiling (YYYY-MM-DD). */
export const PUBLIC_CIVIL_DATE_MAX = '2100-12-31'

/**
 * Inclusive internal civil-date representation floor.
 * Not user-selectable; used for derived carry-in / lookback dates.
 */
export const INTERNAL_CIVIL_DATE_MIN = '1899-01-01'

/**
 * Inclusive internal civil-date representation ceiling.
 * Not user-selectable; used for exclusive endpoints / carry-out.
 */
export const INTERNAL_CIVIL_DATE_MAX = '2101-12-31'

/** Maximum nominal scheduled shift length in minutes (72 hours). */
export const MAX_NOMINAL_DURATION_MINUTES = 4320

/** Minutes in one civil day (wall-clock nominal day length). */
export const MINUTES_PER_CIVIL_DAY = 1440

/**
 * Finite carry-in lookback in civil days for future interval expansion.
 * ceil(4320 / 1440) + 2 = 5.
 */
export const LOOKBACK_DAYS =
	Math.ceil(MAX_NOMINAL_DURATION_MINUTES / MINUTES_PER_CIVIL_DAY) + 2

/** Minimum repeating cycle length (daily positions). */
export const MIN_CYCLE_LENGTH = 1

/** Maximum repeating cycle length (supports 28/28 and year-scale customs). */
export const MAX_CYCLE_LENGTH = 366

/** Maximum interactive reporting span in civil days. */
export const MAX_REPORTING_RANGE_DAYS = 366

/** Maximum export span in civil days. */
export const MAX_EXPORT_RANGE_DAYS = 366

/**
 * Max span for calendar grid expansion (year grids include adjacent-month
 * padding beyond a strict 366-day reporting window).
 */
export const MAX_CALENDAR_EXPANSION_DAYS = 400

/** Hard cap on expanded work intervals per query (Phase 1B+). */
export const MAX_EXPANSION_INTERVALS = 20_000

/** Maximum assignment-date overrides per schedule map (Phase 1B.1). */
export const MAX_OVERRIDE_ENTRIES = 2_000
