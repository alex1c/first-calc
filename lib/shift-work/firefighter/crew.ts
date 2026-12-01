/**
 * Firefighter crew / platoon helpers (Phase 4B).
 *
 * Crew labels are planning conventions mapped to verified
 * `crewOffsetByLabel` metadata on emergency duty presets:
 * - 24/48 → A/B/C (offsets 0/1/2)
 * - 48/96 → A/B/C (offsets 0/1/2)
 * - 24/72 → A/B/C/D (offsets 0/1/2/3)
 *
 * They are not universal department assignments.
 *
 * Rotation semantics (Architecture): index =
 * positiveModulo(daysBetween(anchor, target) + cycleOffset, cycleLength).
 */

import {
	computeScheduleStatistics,
	createIncrementalIdFactory,
	createScheduleFromPreset,
	getShiftPreset,
	projectMonthCalendar,
	type CalendarDayProjection,
	type ScheduleStatistics,
} from '@/lib/shift-work/domain'
import { PUBLIC_EXAMPLE } from '@/lib/shift-work/seo/public-examples'

/** Verified multi-day duty presets used by the firefighter profession tool. */
export const FIREFIGHTER_PRESET_IDS = [
	'24-on-48-off',
	'48-on-96-off',
	'24-on-72-off',
] as const

export type FirefighterPresetId = (typeof FIREFIGHTER_PRESET_IDS)[number]

/** All letters that may appear on verified firefighter presets. */
export const FIREFIGHTER_CREW_LABEL_ORDER = ['A', 'B', 'C', 'D'] as const

export type FirefighterCrewLabel = (typeof FIREFIGHTER_CREW_LABEL_ORDER)[number]

/** True when the preset id is a firefighter duty rotation. */
export function isFirefighterPresetId (
	presetId: string,
): presetId is FirefighterPresetId {
	return (FIREFIGHTER_PRESET_IDS as readonly string[]).includes(presetId)
}

/**
 * Ordered crew labels for a firefighter preset from catalog metadata.
 * Sort by cycleOffset so A..D stay stable even if object key order varies.
 */
export function listFirefighterCrewLabels (
	presetId: string,
): FirefighterCrewLabel[] {
	const map = getFirefighterCrewOffsetMap(presetId)
	if (!map) return []
	return (Object.keys(map) as FirefighterCrewLabel[]).sort(
		(left, right) => map[left]! - map[right]!,
	)
}

/**
 * Return verified crew label → cycleOffset map for a firefighter preset.
 * Null when the preset has no crew metadata.
 */
export function getFirefighterCrewOffsetMap (
	presetId: string,
): Readonly<Record<string, number>> | null {
	if (!isFirefighterPresetId(presetId)) return null
	const preset = getShiftPreset(presetId)
	const map = preset?.crewOffsetByLabel
	if (!map || Object.keys(map).length === 0) return null
	return Object.freeze({ ...map })
}

/** @deprecated Prefer getFirefighterCrewOffsetMap — kept for call-site clarity. */
export function getFirefighterCrewOffsets (
	presetId: string,
): Readonly<Record<string, number>> | null {
	return getFirefighterCrewOffsetMap(presetId)
}

/** Resolve which crew label matches a cycle offset, if any. */
export function crewLabelForOffset (
	presetId: string,
	cycleOffset: number,
): FirefighterCrewLabel | null {
	const map = getFirefighterCrewOffsetMap(presetId)
	if (!map) return null
	for (const label of listFirefighterCrewLabels(presetId)) {
		if (map[label] === cycleOffset) return label
	}
	return null
}

/** Map a crew label to its verified cycle offset. */
export function cycleOffsetForCrew (
	presetId: string,
	crewLabel: FirefighterCrewLabel,
): number | null {
	const map = getFirefighterCrewOffsetMap(presetId)
	if (!map) return null
	const offset = map[crewLabel]
	return offset == null ? null : offset
}

export type FirefighterCrewYearStats = {
	crewLabel: FirefighterCrewLabel
	cycleOffset: number
	stats: ScheduleStatistics
}

/**
 * Reproducible public-example year statistics for each crew on a preset.
 * Uses the shared PUBLIC_EXAMPLE anchor/timezone so SSR figures stay stable.
 */
export function buildFirefighterCrewYearStats (
	presetId: FirefighterPresetId,
): FirefighterCrewYearStats[] {
	const map = getFirefighterCrewOffsetMap(presetId)
	if (!map) return []

	return listFirefighterCrewLabels(presetId).map((crewLabel) => {
		const cycleOffset = map[crewLabel]!
		const schedule = createScheduleFromPreset({
			presetId,
			anchorDate: PUBLIC_EXAMPLE.anchorDate,
			timezone: PUBLIC_EXAMPLE.timezone,
			cycleOffset,
			crewLabel,
			idFactory: createIncrementalIdFactory(`ff-crew-${crewLabel}`),
			clock: () => new Date('2027-01-01T00:00:00.000Z'),
			name: `${presetId}:crew-${crewLabel}`,
		})
		const stats = computeScheduleStatistics(schedule, {
			from: PUBLIC_EXAMPLE.reportingFrom,
			to: PUBLIC_EXAMPLE.reportingTo,
			reportingTimezone: PUBLIC_EXAMPLE.timezone,
		})
		return { crewLabel, cycleOffset, stats }
	})
}

/** Civil-day matrix cell state for one crew (not half-open interval overlap). */
export type FirefighterCrewDayKind = 'free' | 'start' | 'carry'

export type FirefighterCrewMonthCell = {
	date: string
	dayOfMonth: number
	inCurrentMonth: boolean
	/** Legacy boolean occupancy (true when start or carry). */
	crews: Record<string, boolean>
	/** Start vs carry-in vs free for accessible matrix labels. */
	crewKinds: Record<string, FirefighterCrewDayKind>
}

function dayKindFromProjection (
	cell: CalendarDayProjection | undefined,
): FirefighterCrewDayKind {
	if (!cell || !cell.isOccupied) return 'free'
	if (cell.hasAssignmentStart) return 'start'
	return 'carry'
}

/**
 * Build a compact all-crew occupancy matrix for one civil month.
 * Occupied = any work interval overlap (including multi-day carry).
 * Prefer crewKinds when explaining handover days (two crews may share a
 * civil date without overlapping half-open duty intervals).
 */
export function buildFirefighterCrewMonthMatrix (input: {
	presetId: FirefighterPresetId
	anchorDate: string
	timezone: string
	year: number
	month: number
	clock?: () => Date
}): FirefighterCrewMonthCell[] {
	const map = getFirefighterCrewOffsetMap(input.presetId)
	if (!map) return []
	const labels = listFirefighterCrewLabels(input.presetId)
	if (labels.length === 0) return []

	const clock = input.clock ?? (() => new Date('2027-01-01T00:00:00.000Z'))
	const byCrew: Record<string, CalendarDayProjection[]> = {}

	for (const crewLabel of labels) {
		const schedule = createScheduleFromPreset({
			presetId: input.presetId,
			anchorDate: input.anchorDate,
			timezone: input.timezone,
			crewLabel,
			idFactory: createIncrementalIdFactory(`ff-month-${crewLabel}`),
			clock,
			name: `${input.presetId}:crew-${crewLabel}`,
		})
		byCrew[crewLabel] = projectMonthCalendar(
			schedule,
			input.year,
			input.month,
		)
	}

	const reference = byCrew[labels[0]!]!
	return reference.map((cell, index) => {
		const crews: Record<string, boolean> = {}
		const crewKinds: Record<string, FirefighterCrewDayKind> = {}
		for (const label of labels) {
			const projection = byCrew[label]?.[index]
			const kind = dayKindFromProjection(projection)
			crewKinds[label] = kind
			crews[label] = kind !== 'free'
		}
		return {
			date: cell.date,
			dayOfMonth: Number(cell.date.slice(-2)),
			inCurrentMonth: cell.inCurrentMonth === true,
			crews,
			crewKinds,
		}
	})
}
