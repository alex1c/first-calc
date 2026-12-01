/**
 * Human-readable share summary builders (no domain imports).
 */

import type { SharePayload } from './types'

export type ScheduleShareSummaryInput = {
	toolName: string
	patternLabel: string
	periodLabel: string
	timezone: string
	occupiedDays: number
	freeDays: number
	nominalHoursLabel: string
	elapsedHoursLabel: string
	sourceUrl: string
}

export function buildScheduleSharePayload (
	input: ScheduleShareSummaryInput,
): SharePayload {
	const summaryText = [
		`${input.toolName}`,
		`Pattern: ${input.patternLabel}`,
		`Period: ${input.periodLabel}`,
		`Timezone: ${input.timezone}`,
		`Occupied work days: ${input.occupiedDays}`,
		`Fully free days: ${input.freeDays}`,
		`Nominal hours: ${input.nominalHoursLabel}`,
		`Elapsed hours: ${input.elapsedHoursLabel}`,
	].join('\n')

	return {
		toolName: input.toolName,
		summaryText,
		sourceUrl: input.sourceUrl,
		attributionLine: `Source: ${input.sourceUrl}`,
		containsPersonalData: true,
	}
}

export type ComparisonShareSummaryInput = {
	toolName: string
	periodLabel: string
	reportingTimezone: string
	labelA: string
	labelB: string
	commonFreeCount: number
	completeWeekendCount: number
	longestStretchLabel: string
	/** Up to a bounded list of common free dates for readability. */
	commonFreePreview: string[]
	sourceUrl: string
}

/** Personal Days Off Together summary — public tool URL only. */
export function buildComparisonSharePayload (
	input: ComparisonShareSummaryInput,
): SharePayload {
	const preview =
		input.commonFreePreview.length > 0
			? `Common free dates (sample): ${input.commonFreePreview.join(', ')}`
			: 'Common free dates: none in this period'
	const summaryText = [
		`${input.toolName}`,
		`Schedule A: ${input.labelA}`,
		`Schedule B: ${input.labelB}`,
		`Period: ${input.periodLabel}`,
		`Reporting timezone: ${input.reportingTimezone}`,
		`Common free days: ${input.commonFreeCount}`,
		`Full weekends together: ${input.completeWeekendCount}`,
		`Longest shared break: ${input.longestStretchLabel}`,
		preview,
	].join('\n')

	return {
		toolName: input.toolName,
		summaryText,
		sourceUrl: input.sourceUrl,
		attributionLine: `Source: ${input.sourceUrl}`,
		containsPersonalData: true,
	}
}
