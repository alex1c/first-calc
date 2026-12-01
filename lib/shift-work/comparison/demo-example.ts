/**
 * Canonical Days Off Together demo — engine-derived reproducible example.
 *
 * Schedule A: 2 on / 2 off · Schedule B: 3 on / 3 off
 * Anchor 2027-01-01 · offset 0 · 08:00 · 12h · UTC
 *
 * Uses the same UI schedule builder as the interactive tool so SSR stats
 * match the default comparison the user sees.
 */

import { buildScheduleFromUiConfig } from '@/lib/shift-work/ui-schedule-config'
import { monthCivilReportingBounds } from '@/lib/shift-work/ui-reporting-bounds'
import { compareSchedules, type ScheduleComparisonOk } from './compare-schedules'

export const DOT_DEMO = {
	presetA: '2-on-2-off',
	presetB: '3-on-3-off',
	labelA: '2 on / 2 off',
	labelB: '3 on / 3 off',
	anchorDate: '2027-01-01',
	cycleOffset: 0,
	startTime: '08:00',
	durationHours: 12,
	timezone: 'UTC',
	reportingTimezone: 'UTC',
	/** Default calendar cursor for the interactive tool. */
	cursorYear: 2027,
	cursorMonth: 1,
} as const

/**
 * Build the January 2027 demo comparison from the shared engine.
 * Throws if the engine fails — callers must not invent fallback stats.
 */
export function buildDotDemoJanuaryComparison (): ScheduleComparisonOk {
	const scheduleA = buildScheduleFromUiConfig({
		presetId: DOT_DEMO.presetA,
		anchorDate: DOT_DEMO.anchorDate,
		cycleOffset: DOT_DEMO.cycleOffset,
		startTime: DOT_DEMO.startTime,
		durationHours: DOT_DEMO.durationHours,
		timezone: DOT_DEMO.timezone,
	})
	const scheduleB = buildScheduleFromUiConfig({
		presetId: DOT_DEMO.presetB,
		anchorDate: DOT_DEMO.anchorDate,
		cycleOffset: DOT_DEMO.cycleOffset,
		startTime: DOT_DEMO.startTime,
		durationHours: DOT_DEMO.durationHours,
		timezone: DOT_DEMO.timezone,
	})
	const bounds = monthCivilReportingBounds(
		DOT_DEMO.cursorYear,
		DOT_DEMO.cursorMonth,
	)
	const result = compareSchedules({
		scheduleA,
		scheduleB,
		range: {
			from: bounds.from,
			to: bounds.to,
			reportingTimezone: DOT_DEMO.reportingTimezone,
		},
	})
	if (!result.ok) {
		throw new Error(
			`Days Off Together demo comparison failed: ${result.error.message}`,
		)
	}
	return result
}
