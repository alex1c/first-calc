/**
 * Phase 2B civil-date lookup for overnight carry-in and overrides.
 */

import { describe, expect, it } from 'vitest'
import {
	applyValidatedOverride,
	cancelAssignmentOverride,
} from '@/lib/shift-work/domain'
import { buildScheduleFromUiConfig } from '@/lib/shift-work/ui-schedule-config'
import { lookupCivilDate } from '@/lib/shift-work/ui-date-lookup'

const fixedClock = () => new Date('2026-06-01T12:00:00.000Z')

/**
 * Anchor positions 2-on-2-off so Monday 2026-01-05 and Tuesday 2026-01-06 are both
 * work assignments; evening duration creates carry-in across the civil boundary.
 */
const overnightConfig = {
	presetId: '2-on-2-off',
	anchorDate: '2026-01-01',
	cycleOffset: 0,
	startTime: '20:00',
	durationHours: 14,
	timezone: 'UTC',
} as const

const monday = '2026-01-05'
const tuesday = '2026-01-06'

describe('ui-date-lookup', () => {
	it('reports overnight carry-in as occupied on the civil date', () => {
		const schedule = buildScheduleFromUiConfig(overnightConfig, fixedClock)
		const mondayLookup = lookupCivilDate(schedule, monday)
		expect(mondayLookup.projection.hasAssignmentStart).toBe(true)
		expect(mondayLookup.projection.isOccupied).toBe(true)

		const tuesdayLookup = lookupCivilDate(schedule, tuesday)
		expect(tuesdayLookup.projection.isOccupied).toBe(true)
		expect(tuesdayLookup.projection.hasCarryIn).toBe(true)
		expect(
			tuesdayLookup.occupyingIntervals.some((i) => i.assignmentDate === monday),
		).toBe(true)
	})

	it('keeps Monday carry-in on Tuesday after cancelling Tuesday', () => {
		const schedule = buildScheduleFromUiConfig(overnightConfig, fixedClock)
		const baselineTuesday = lookupCivilDate(schedule, tuesday)
		expect(baselineTuesday.projection.hasAssignmentStart).toBe(true)

		const overrides = applyValidatedOverride(
			schedule,
			{},
			cancelAssignmentOverride(tuesday),
		)

		const after = lookupCivilDate(schedule, tuesday, overrides)
		expect(after.projection.hasAssignmentStart).toBe(false)
		expect(after.projection.isOccupied).toBe(true)
		expect(after.projection.hasCarryIn).toBe(true)
		expect(after.occupyingIntervals.some((i) => i.assignmentDate === monday)).toBe(
			true,
		)
	})
})