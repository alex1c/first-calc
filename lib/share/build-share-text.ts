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
