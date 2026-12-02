/**
 * Phase 2A UI → domain schedule mapping.
 */

import { describe, expect, it } from 'vitest'
import {
	projectMonthCalendar,
	listReleasablePresets,
} from '@/lib/shift-work/domain'
import {
	buildScheduleFromUiConfig,
	isCustomizedPresetConfig,
	presetDefaultDurationHours,
} from '@/lib/shift-work/ui-schedule-config'

const fixedClock = () => new Date('2026-06-01T12:00:00.000Z')

describe('ui-schedule-config', () => {
	it('exposes eleven releasable presets for the selector', () => {
		expect(listReleasablePresets()).toHaveLength(11)
	})

	it('builds a named preset schedule for default controls', () => {
		const schedule = buildScheduleFromUiConfig(
			{
				presetId: '2-on-2-off',
				anchorDate: '2026-01-01',
				cycleOffset: 0,
				startTime: '08:00',
				durationHours: 12,
				timezone: 'UTC',
			},
			fixedClock,
		)
		expect(schedule.patternId).toBe('2-on-2-off')
		const month = projectMonthCalendar(schedule, 2026, 1)
		expect(month.some((day) => day.isOccupied)).toBe(true)
		expect(month.some((day) => !day.isOccupied && day.inCurrentMonth)).toBe(
			true,
		)
	})

	it('marks non-default duration as custom and keeps occupancy working', () => {
		const config = {
			presetId: '2-on-2-off',
			anchorDate: '2026-01-01',
			cycleOffset: 0,
			startTime: '20:00',
			durationHours: 14,
			timezone: 'UTC',
		}
		expect(isCustomizedPresetConfig(config)).toBe(true)
		expect(presetDefaultDurationHours('24-on-48-off')).toBe(24)
		const schedule = buildScheduleFromUiConfig(config, fixedClock)
		expect(schedule.patternId).toBe('custom:2-on-2-off')
		const month = projectMonthCalendar(schedule, 2026, 1)
		const overnight = month.filter(
			(day) => day.inCurrentMonth && day.hasCarryIn,
		)
		expect(overnight.length).toBeGreaterThan(0)
	})

	it('rejects unknown presets instead of inventing an all-off calendar', () => {
		expect(() =>
			buildScheduleFromUiConfig(
				{
					presetId: 'panama-not-releasable',
					anchorDate: '2026-01-01',
					cycleOffset: 0,
					startTime: '08:00',
					durationHours: 12,
					timezone: 'UTC',
				},
				fixedClock,
			),
		).toThrow(/Unknown preset|INVALID|not found|Unknown/i)
	})
})
