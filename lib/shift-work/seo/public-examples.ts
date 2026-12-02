/**
 * Public example schedules for SSR SEO content (Phase 3E.2A / 3E.2B).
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

/**
 * All verified patterns with implemented public pages (Phase 3E.2B).
 * Used by compare-schedules and Calendar 2027 shared-example tables.
 */
export const COMPARISON_PRESET_IDS = [
	'2-on-2-off',
	'3-on-3-off',
	'4-on-4-off',
	'5-on-2-off',
	'7-on-7-off',
	'14-on-14-off',
	'21-on-21-off',
	'28-on-28-off',
	'24-on-48-off',
	'48-on-96-off',
	'24-on-72-off',
] as const

export type ComparisonPresetId = (typeof COMPARISON_PRESET_IDS)[number]

const PRESET_PUBLIC_META: Record<
	ComparisonPresetId,
	{ label: string; href: string; group: 'on-off-12h' | 'multi-day-duty' }
> = {
	'2-on-2-off': {
		label: '2 on 2 off',
		href: '/shift-work/schedules/2-on-2-off',
		group: 'on-off-12h',
	},
	'3-on-3-off': {
		label: '3 on 3 off',
		href: '/shift-work/schedules/3-on-3-off',
		group: 'on-off-12h',
	},
	'4-on-4-off': {
		label: '4 on 4 off',
		href: '/shift-work/schedules/4-on-4-off',
		group: 'on-off-12h',
	},
	'5-on-2-off': {
		label: '5 on 2 off',
		href: '/shift-work/schedules/5-on-2-off',
		group: 'on-off-12h',
	},
	'7-on-7-off': {
		label: '7 on 7 off',
		href: '/shift-work/schedules/7-on-7-off',
		group: 'on-off-12h',
	},
	'14-on-14-off': {
		label: '14 on 14 off',
		href: '/shift-work/schedules/14-on-14-off',
		group: 'on-off-12h',
	},
	'21-on-21-off': {
		label: '21 on 21 off',
		href: '/shift-work/schedules/21-on-21-off',
		group: 'on-off-12h',
	},
	'28-on-28-off': {
		label: '28 on 28 off',
		href: '/shift-work/schedules/28-on-28-off',
		group: 'on-off-12h',
	},
	'24-on-48-off': {
		label: '24/48',
		href: '/shift-work/schedules/24-48',
		group: 'multi-day-duty',
	},
	'48-on-96-off': {
		label: '48/96',
		href: '/shift-work/schedules/48-96',
		group: 'multi-day-duty',
	},
	'24-on-72-off': {
		label: '24/72',
		href: '/shift-work/schedules/24-72',
		group: 'multi-day-duty',
	},
}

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

export type ComparisonRow = {
	presetId: ComparisonPresetId
	label: string
	href: string
	group: 'on-off-12h' | 'multi-day-duty'
	example: PublicExampleStats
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

function workRestLabelForPreset (
	presetId: string,
	workPositions: number,
	offPositions: number,
): string {
	if (presetId === '24-on-48-off') {
		return '24-hour duty, then 2 cycle off positions'
	}
	if (presetId === '48-on-96-off') {
		return '48-hour duty, then 5 cycle off positions (nominal 96 hours off)'
	}
	if (presetId === '24-on-72-off') {
		return '24-hour duty, then 3 cycle off positions (nominal 72 hours off)'
	}
	return `${workPositions} on / ${offPositions} off`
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
		workRestLabel: workRestLabelForPreset(
			presetId,
			workPositions,
			offPositions,
		),
		breakMinutes: workDef?.breakMinutes ?? 0,
	}
}

export function buildComparisonRows (
	presetIds: readonly ComparisonPresetId[] = COMPARISON_PRESET_IDS,
): ComparisonRow[] {
	return presetIds.map((presetId) => {
		const meta = PRESET_PUBLIC_META[presetId]
		return {
			presetId,
			label: meta.label,
			href: meta.href,
			group: meta.group,
			example: buildPublicExampleStats(presetId),
		}
	})
}
