/**
 * Continuous crew-coverage verification for firefighter duty presets (Phase 4B.1).
 *
 * Uses half-open WorkInterval instants [start, end) — not civil-date
 * occupancy — so two crews sharing a civil date does not imply simultaneous duty.
 */

import {
	createIncrementalIdFactory,
	createScheduleFromPreset,
	expandWorkIntervals,
	instantStringToUtcMs,
	type WorkInterval,
} from '@/lib/shift-work/domain'
import {
	getFirefighterCrewOffsetMap,
	isFirefighterPresetId,
	listFirefighterCrewLabels,
	type FirefighterPresetId,
} from './crew'

export type CrewCoverageIssue =
	| {
			kind: 'gap'
			fromUtcMs: number
			toUtcMs: number
			fromIso: string
			toIso: string
	  }
	| {
			kind: 'overlap'
			fromUtcMs: number
			toUtcMs: number
			fromIso: string
			toIso: string
			crews: string[]
	  }

export type CrewCoverageReport = {
	presetId: FirefighterPresetId
	crewOffsets: Readonly<Record<string, number>>
	crewLabels: string[]
	intervalCount: number
	issues: CrewCoverageIssue[]
	/** True when no gaps or overlaps in the reporting window. */
	isContinuous: boolean
}

type TaggedInterval = {
	startUtcMs: number
	endUtcMs: number
	crew: string
}

function iso (ms: number): string {
	return new Date(ms).toISOString()
}

function tagIntervals (
	intervals: readonly WorkInterval[],
	crew: string,
): TaggedInterval[] {
	return intervals.map((interval) => ({
		startUtcMs: instantStringToUtcMs(interval.startInstant),
		endUtcMs: instantStringToUtcMs(interval.endInstant),
		crew,
	}))
}

/**
 * Merge half-open intervals sorted by start; detect gaps and multi-crew overlaps.
 */
export function findCoverageIssues (
	intervals: readonly TaggedInterval[],
): CrewCoverageIssue[] {
	if (intervals.length === 0) {
		return [
			{
				kind: 'gap',
				fromUtcMs: Number.NaN,
				toUtcMs: Number.NaN,
				fromIso: 'none',
				toIso: 'none',
			},
		]
	}

	const sorted = [...intervals].sort((a, b) => a.startUtcMs - b.startUtcMs)
	const issues: CrewCoverageIssue[] = []

	type Active = { end: number; crew: string }
	const active: Active[] = []

	for (const interval of sorted) {
		for (let i = active.length - 1; i >= 0; i -= 1) {
			// Half-open: previous end == next start is a clean handover, not overlap.
			if (active[i]!.end <= interval.startUtcMs) {
				active.splice(i, 1)
			}
		}

		if (active.length > 0) {
			const overlapStart = interval.startUtcMs
			const overlapEnd = Math.min(
				interval.endUtcMs,
				...active.map((item) => item.end),
			)
			if (overlapEnd > overlapStart) {
				issues.push({
					kind: 'overlap',
					fromUtcMs: overlapStart,
					toUtcMs: overlapEnd,
					fromIso: iso(overlapStart),
					toIso: iso(overlapEnd),
					crews: [...active.map((item) => item.crew), interval.crew],
				})
			}
		}

		active.push({
			end: interval.endUtcMs,
			crew: interval.crew,
		})
	}

	const union: { start: number; end: number }[] = []
	for (const interval of sorted) {
		const last = union[union.length - 1]
		if (!last || interval.startUtcMs > last.end) {
			union.push({ start: interval.startUtcMs, end: interval.endUtcMs })
			continue
		}
		if (interval.endUtcMs > last.end) {
			last.end = interval.endUtcMs
		}
	}

	for (let i = 1; i < union.length; i += 1) {
		const prev = union[i - 1]!
		const next = union[i]!
		if (next.start > prev.end) {
			issues.push({
				kind: 'gap',
				fromUtcMs: prev.end,
				toUtcMs: next.start,
				fromIso: iso(prev.end),
				toIso: iso(next.start),
			})
		}
	}

	return issues
}

/**
 * Expand all labeled crews over a reporting window and check continuous coverage.
 */
export function verifyFirefighterCrewCoverage (input: {
	presetId: FirefighterPresetId
	anchorDate: string
	timezone: string
	from: string
	to: string
	/** Optional offset map override (for fail-before / hypothetical maps). */
	crewOffsetByLabel?: Readonly<Record<string, number>>
}): CrewCoverageReport {
	if (!isFirefighterPresetId(input.presetId)) {
		throw new Error(`Not a firefighter preset: ${input.presetId}`)
	}

	const catalogMap = getFirefighterCrewOffsetMap(input.presetId)
	const map = input.crewOffsetByLabel ?? catalogMap
	if (!map) {
		throw new Error(`No crew map for ${input.presetId}`)
	}

	const labels = (
		input.crewOffsetByLabel
			? Object.keys(map)
			: listFirefighterCrewLabels(input.presetId)
	).sort((a, b) => map[a]! - map[b]!)

	const clock = () => new Date('2027-01-01T00:00:00.000Z')
	const tagged: TaggedInterval[] = []

	for (const label of labels) {
		const offset = map[label]
		if (offset == null) continue
		// Always pass explicit cycleOffset so fail-before maps are not remapped
		// by stale catalog crewLabel lookup when testing alternate offsets.
		const schedule = createScheduleFromPreset({
			presetId: input.presetId,
			anchorDate: input.anchorDate,
			timezone: input.timezone,
			cycleOffset: offset,
			idFactory: createIncrementalIdFactory(`ff-cov-${label}`),
			clock,
			name: `${input.presetId}:crew-${label}`,
		})
		const expansion = expandWorkIntervals(schedule, {
			from: input.from,
			to: input.to,
			reportingTimezone: input.timezone,
		})
		tagged.push(...tagIntervals(expansion.intervals, label))
	}

	const issues = findCoverageIssues(tagged)
	return {
		presetId: input.presetId,
		crewOffsets: Object.freeze({ ...map }),
		crewLabels: labels,
		intervalCount: tagged.length,
		issues,
		isContinuous: issues.length === 0,
	}
}

/**
 * Canonical continuous-coverage crew maps (civil-day cycleOffset).
 * 48/96 uses 0/2/4 so three 48h duties tile a six-day cycle without gaps.
 */
export const CONTINUOUS_CREW_OFFSETS = {
	'24-on-48-off': { A: 0, B: 1, C: 2 },
	'48-on-96-off': { A: 0, B: 2, C: 4 },
	'24-on-72-off': { A: 0, B: 1, C: 2, D: 3 },
} as const satisfies Record<
	FirefighterPresetId,
	Readonly<Record<string, number>>
>
