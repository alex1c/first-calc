/**
 * Phase 1B schedule / interval domain types.
 *
 * Provenance: adapted from mobile src/types/schedule.ts + overrides.ts
 * @ b75d5cdeb091d64eca396b158c62482d1fe91e5f — ADAPT (web contracts).
 */

export type ShiftKind =
	| 'day'
	| 'evening'
	| 'night'
	| 'work'
	| 'off'
	| 'custom'

export type ShiftDefinition = {
	id: string
	name?: string
	shortName: string
	kind: ShiftKind
	/** Local wall-clock start `HH:mm`; null only when countsAsWork is false. */
	startTime: string | null
	/**
	 * Nominal scheduled length in whole minutes.
	 * Required when countsAsWork is true; must be null/0 when off.
	 */
	nominalDurationMinutes: number | null
	breakMinutes: number
	colorToken: string
	countsAsWork: boolean
}

/** @deprecated Phase 1A draft alias */
export type ShiftDefinitionDraft = ShiftDefinition

export type WorkSchedule = {
	id: string
	name: string
	patternId: string
	/** Inclusive cycle origin YYYY-MM-DD (public when user-set). */
	anchorDate: string
	cycleOffset: number
	/** Ordered shift definition ids (daily positions). */
	cycle: string[]
	shiftDefinitions: ShiftDefinition[]
	/** IANA timezone for timed resolve. */
	timezone: string
	weekStart: 0 | 1
	schemaVersion: number
	revision: number
	updatedAt: string
}

export type AssignmentOverrideKind = 'replace' | 'cancel'

export type AssignmentOverride = {
	/** Assignment start civil date this override applies to. */
	assignmentDate: string
	kind: AssignmentOverrideKind
	/** Required when kind === 'replace'. */
	shiftDefinitionId?: string | null
	startTime?: string | null
	nominalDurationMinutes?: number | null
	breakMinutes?: number
	note?: string | null
}

export type AssignmentOverrideMap = Record<string, AssignmentOverride>

export type WorkInterval = {
	scheduleId: string
	assignmentId: string
	shiftDefinitionId: string
	assignmentDate: string
	startInstant: string
	endInstant: string
	startLocal: { date: string; time: string }
	endLocal: { date: string; time: string }
	nominalDurationMinutes: number
	/**
	 * Elapsed wall duration in minutes derived from resolved instants.
	 * May be non-integer when historical second-level timezone offsets apply.
	 * Callers must not silently round before reporting calculations.
	 */
	elapsedDurationMinutes: number
	/** Effective break minutes for this assignment (includes overrides). */
	breakMinutes: number
}

export type ReportingRange = {
	/** Inclusive civil from (public). */
	from: string
	/** Inclusive civil to (public). */
	to: string
	reportingTimezone: string
}

export type FreeStretch = {
	from: string
	to: string
	lengthDays: number
}

export type ScheduleStatistics = {
	range: { from: string; to: string; reportingTimezone: string }
	assignmentsStartingInRange: number
	occupiedCivilDates: number
	fullyFreeCivilDates: number
	nominalWorkMinutes: number
	elapsedWorkMinutes: number
	clippedElapsedWorkMinutes: number
	nominalNetMinutes: number
	countsByShiftDefinitionId: Record<string, number>
	/** Assignments starting in range whose effective kind is `night`. */
	nightShiftCount: number
	/**
	 * Longest fully-free civil-date stretch inside the reporting range.
	 * Earliest stretch wins ties. Null when no free day exists.
	 */
	longestFullyFreeStretch: FreeStretch | null
}

export type CalendarDayProjection = {
	date: string
	inCurrentMonth?: boolean
	isOccupied: boolean
	isFullyFree: boolean
	hasAssignmentStart: boolean
	hasCarryIn: boolean
	assignmentIdsStarting: string[]
	intervalIdsOccupying: string[]
}

export type PresetVerificationStatus =
	| 'verified'
	| 'requires-domain-validation'
	| 'deferred'

export type PresetApplicability =
	| 'universal'
	| 'organization-specific'
	| 'market-specific'

export type PresetReleaseEligibility =
	| 'releasable'
	| 'internal-only'
	| 'blocked'

export type ShiftPreset = {
	id: string
	cycle: string[]
	shiftDefinitions: ShiftDefinition[]
	cycleLength: number
	defaultTimezone?: string
	crewOffsetByLabel?: Record<string, number>
	assumptions: string[]
	sourceProvenance: string
	verificationStatus: PresetVerificationStatus
	applicability: PresetApplicability
	releaseEligibility: PresetReleaseEligibility
	testVectorIds: string[]
}
