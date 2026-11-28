/**
 * Public example schedules for SSR SEO content (Phase 3E.2A / 3E.2A.1).
 *
 * Anchor-dependent annual figures must never be presented as universal
 * constants — callers must surface assumptions beside every table.
 */

import {
	computeScheduleStatistics,
	createIncrementalIdFactory,
	createScheduleFromPreset,
	getShiftPreset,
	type ScheduleStatistics,
	type WorkSchedule,
} from '@/lib/shift-work/domain'

/** Shared example configuration for pattern / year landing pages. */
export const PUBLIC_EXAMPLE = {
	anchorDate: '2027-01-01',
	timezone: 'UTC',
	year: 2027,
	cycleOffset: 0,
	reportingFrom: '2027-01-01',
	reportingTo: '2027-12-31',
} as const

/** Implemented pattern pages included in the 2027 comparison table. */
export const COMPARISON_PRESET_IDS = [
	'4-on-4-off',
	'24-on-48-off',
	'48-on-96-off',
] as const

export type PublicExampleStats = {
	presetId: string
	schedule: WorkSchedule
	stats: ScheduleStatistics
	cycleLength: number
	workPositions: number
	offPositions: number
	assumptions: readonly string[]
	nominalHoursPerWorkDay: number | null
	/** Average nominal weekly hours from cycle arithmetic (not payroll). */
	averageNominalWeeklyHours: number | null
	workRestLabel: string
	breakMinutes: number
}

function fixedFactories () {
	const fixed = new Date('2026-11-28T12:00:00.000Z')
	return {
		idFactory: createIncrementalIdFactory('public-example'),
		clock: () => new Date(fixed.getTime()),
	}
}

export function formatDayCount (count: number): string {
	return `${count} ${count === 1 ? 'day' : 'days'}`
}

export function formatMinutesAsHours (minutes: number): string {
	const hours = minutes / 60
	return Number.isInteger(hours) ? String(hours) : hours.toFixed(2)
}

export function buildPublicExampleSchedule (presetId: string): WorkSchedule {
	const { idFactory, clock } = fixedFactories()
	return createScheduleFromPreset({
		presetId,
		anchorDate: PUBLIC_EXAMPLE.anchorDate,
		timezone: PUBLIC_EXAMPLE.timezone,
		cycleOffset: PUBLIC_EXAMPLE.cycleOffset,
		idFactory,
		clock,
		name: presetId,
	})
}

export function buildPublicExampleStats (presetId: string): PublicExampleStats {
	const preset = getShiftPreset(presetId)
	if (!preset) {
		throw new Error(`Unknown preset for public example: ${presetId}`)
	}
	const schedule = buildPublicExampleSchedule(presetId)
	const stats = computeScheduleStatistics(schedule, {
		from: PUBLIC_EXAMPLE.reportingFrom,
		to: PUBLIC_EXAMPLE.reportingTo,
		reportingTimezone: PUBLIC_EXAMPLE.timezone,
	})
	const workPositions = preset.cycle.filter((id) => {
		const def = preset.shiftDefinitions.find((item) => item.id === id)
		return def?.countsAsWork === true
	}).length
	const offPositions = preset.cycleLength - workPositions
	const workDef = preset.shiftDefinitions.find((item) => item.countsAsWork)
	const nominalHoursPerWorkDay =
		workDef?.nominalDurationMinutes != null
			? workDef.nominalDurationMinutes / 60
			: null
	const averageNominalWeeklyHours =
		nominalHoursPerWorkDay != null && preset.cycleLength > 0
			? (workPositions * nominalHoursPerWorkDay * 7) / preset.cycleLength
			: null
	const workRestLabel =
		presetId === '24-on-48-off'
			? '24-hour duty, then 2 cycle off positions'
			: presetId === '48-on-96-off'
				? '48-hour duty, then 5 cycle off positions (nominal 96 hours off)'
				: `${workPositions} on / ${offPositions} off`

	return {
		presetId,
		schedule,
		stats,
		cycleLength: preset.cycleLength,
		workPositions,
		offPositions,
		assumptions: [
			...preset.assumptions,
			`Example first day of cycle: ${PUBLIC_EXAMPLE.anchorDate}`,
			`Example year: ${PUBLIC_EXAMPLE.year}`,
			`Example timezone: ${PUBLIC_EXAMPLE.timezone}`,
			`Cycle offset: ${PUBLIC_EXAMPLE.cycleOffset}`,
			'Year totals depend on the first day of cycle, offset, and timezone — they are not the same for every person on this pattern.',
		],
		nominalHoursPerWorkDay,
		averageNominalWeeklyHours,
		workRestLabel,
		breakMinutes: workDef?.breakMinutes ?? 0,
	}
}

export function buildComparisonRows () {
	return COMPARISON_PRESET_IDS.map((presetId) => {
		const example = buildPublicExampleStats(presetId)
		return {
			presetId,
			label:
				presetId === '4-on-4-off'
					? '4 on 4 off'
					: presetId === '24-on-48-off'
						? '24/48'
						: '48/96',
			href:
				presetId === '4-on-4-off'
					? '/shift-work/schedules/4-on-4-off'
					: presetId === '24-on-48-off'
						? '/shift-work/schedules/24-48'
						: '/shift-work/schedules/48-96',
			example,
		}
	})
}
