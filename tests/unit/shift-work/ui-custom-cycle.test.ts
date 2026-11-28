/**
 * Phase 2B custom cycle UI helpers.
 */

import { describe, expect, it } from 'vitest'
import { projectMonthCalendar, ShiftWorkDomainError } from '@/lib/shift-work/domain'
import {
	buildScheduleFromCustomDraft,
	defaultOffSlot,
	defaultWorkSlot,
	draftFromPreset,
} from '@/lib/shift-work/ui-custom-cycle'

const fixedClock = () => new Date('2026-06-01T12:00:00.000Z')

describe('ui-custom-cycle', () => {
	it('draftFromPreset maps 2-on-2-off to four cycle positions', () => {
		const draft = draftFromPreset('2-on-2-off')
		expect(draft.slots).toHaveLength(4)
		expect(draft.basedOnPresetId).toBe('2-on-2-off')
	})

	it('buildScheduleFromCustomDraft builds day, night, and off occupancy', () => {
		const draft = {
			slots: [
				defaultWorkSlot('day'),
				defaultWorkSlot('night'),
				defaultOffSlot(),
				defaultOffSlot(),
			],
			basedOnPresetId: '2-on-2-off',
		}
		const schedule = buildScheduleFromCustomDraft({
			draft,
			anchorDate: '2026-01-01',
			timezone: 'UTC',
			cycleOffset: 0,
			clock: fixedClock,
		})
		expect(schedule.cycle).toHaveLength(4)
		expect(schedule.shiftDefinitions.some((def) => def.kind === 'night')).toBe(
			true,
		)
		const month = projectMonthCalendar(schedule, 2026, 1)
		expect(month.some((day) => day.isOccupied && day.inCurrentMonth)).toBe(
			true,
		)
		expect(month.some((day) => !day.isOccupied && day.inCurrentMonth)).toBe(
			true,
		)
	})

	it('accepts a 40-slot custom cycle', () => {
		const draft = {
			slots: Array.from({ length: 40 }, (_, index) =>
				index % 2 === 0 ? defaultWorkSlot('day') : defaultOffSlot(),
			),
		}
		const schedule = buildScheduleFromCustomDraft({
			draft,
			anchorDate: '2026-01-01',
			timezone: 'UTC',
			cycleOffset: 0,
			clock: fixedClock,
		})
		expect(schedule.cycle).toHaveLength(40)
		expect(() => projectMonthCalendar(schedule, 2026, 6)).not.toThrow()
	})

	it('rejects an empty slot list', () => {
		expect(() =>
			buildScheduleFromCustomDraft({
				draft: { slots: [] },
				anchorDate: '2026-01-01',
				timezone: 'UTC',
				cycleOffset: 0,
				clock: fixedClock,
			}),
		).toThrow(ShiftWorkDomainError)
	})
})