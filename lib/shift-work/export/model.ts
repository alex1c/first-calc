/**
 * Pure export model — schedule + range → intervals/stats/calendar for
 * PDF / ICS / CSV / share text. No React; no storage; no network.
 */

import {
	computeScheduleStatistics,
	expandWorkIntervals,
	projectMonthCalendar,
	projectYearCalendar,
	type AssignmentOverrideMap,
	type CalendarDayProjection,
	type ScheduleStatistics,
	type WorkInterval,
	type WorkSchedule,
} from '@/lib/shift-work/domain'
import { PRODUCTION_ORIGIN, localeUrl } from '@/lib/site-url'
import type { Locale } from '@/lib/i18n'
import {
	resolveExportBounds,
	type ExportBounds,
	type ExportPeriod,
	type PaperSize,
} from './range'

export type ShiftWorkExportModel = {
	scheduleId: string
	scheduleName: string
	patternId: string
	timezone: string
	anchorDate: string
	cycleOffset: number
	bounds: ExportBounds
	reportingTimezone: string
	intervals: WorkInterval[]
	statistics: ScheduleStatistics
	/** Month grid cells when exporting a month; empty for year ICS/CSV-only paths. */
	monthCells: CalendarDayProjection[]
	/** Year months when exporting a year PDF/print. */
	yearMonths: CalendarDayProjection[][]
	sourceUrl: string
	generatedAt: string
	paperSize: PaperSize
	legend: {
		occupied: string
		free: string
		carryIn: string
		nominalNote: string
		elapsedNote: string
	}
}

export type BuildExportModelInput = {
	schedule: WorkSchedule
	overrides?: AssignmentOverrideMap
	period: ExportPeriod
	/** Public tool path e.g. /shift-work/calendar — never personal params. */
	sharePath: string
	locale?: Locale
	paperSize?: PaperSize
	patternLabel?: string
	clock?: () => Date
	/**
	 * Stable persisted workspace schedule identity for ICS UIDs.
	 * Prefer this over transient builder-generated `schedule.id` (ui_N).
	 * Pre-fix ICS files that used builder ids will not match new UIDs.
	 */
	persistedScheduleId?: string
}

/**
 * Build a deterministic export snapshot for the selected period.
 * Intervals include complete duties that overlap the civil range (carry-in).
 */
export function buildExportModel (
	input: BuildExportModelInput,
): ShiftWorkExportModel {
	const overrides = input.overrides || {}
	const bounds = resolveExportBounds(input.period)
	const reportingTimezone = input.schedule.timezone
	const expansion = expandWorkIntervals(
		input.schedule,
		{
			from: bounds.from,
			to: bounds.to,
			reportingTimezone,
		},
		overrides,
	)
	const statistics = computeScheduleStatistics(
		input.schedule,
		{
			from: bounds.from,
			to: bounds.to,
			reportingTimezone,
		},
		overrides,
	)

	let monthCells: CalendarDayProjection[] = []
	let yearMonths: CalendarDayProjection[][] = []
	if (bounds.kind === 'month' && bounds.month != null) {
		monthCells = projectMonthCalendar(
			input.schedule,
			bounds.year,
			bounds.month,
			overrides,
		)
	} else if (bounds.kind === 'year') {
		yearMonths = projectYearCalendar(
			input.schedule,
			bounds.year,
			overrides,
		)
	}

	const locale = input.locale || 'en'
	const sourceUrl = localeUrl(locale, input.sharePath).replace(
		/\/$/,
		'',
	)
	// Force production origin in export attribution even if env points elsewhere
	// during local tests — personal params must never appear either way.
	const publicSourceUrl = sourceUrl.includes('localhost')
		? `${PRODUCTION_ORIGIN}${input.sharePath.startsWith('/') ? '' : '/'}${input.sharePath}`
		: sourceUrl

	const clock = input.clock || (() => new Date())
	const stableScheduleId =
		typeof input.persistedScheduleId === 'string' &&
		input.persistedScheduleId.length > 0
			? input.persistedScheduleId
			: input.schedule.id
	return {
		scheduleId: stableScheduleId,
		scheduleName: input.patternLabel || input.schedule.name,
		patternId: input.schedule.patternId,
		timezone: input.schedule.timezone,
		anchorDate: input.schedule.anchorDate,
		cycleOffset: input.schedule.cycleOffset,
		bounds,
		reportingTimezone,
		intervals: expansion.intervals,
		statistics,
		monthCells,
		yearMonths,
		sourceUrl: publicSourceUrl,
		generatedAt: clock().toISOString(),
		paperSize: input.paperSize || 'a4',
		legend: {
			occupied: 'Occupied work day',
			free: 'Fully free day',
			carryIn: 'Overnight carry-in',
			nominalNote:
				'Nominal hours are scheduled length before daylight-saving effects.',
			elapsedNote:
				'Elapsed hours are the actual duration between start and end instants, accounting for DST — not wall-clock duration.',
		},
	}
}
