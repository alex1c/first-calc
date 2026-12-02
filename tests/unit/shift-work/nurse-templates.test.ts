/**
 * Phase 4C — Nurse planning templates and overnight semantics.
 */

import { describe, expect, it } from 'vitest'
import {
	computeScheduleStatistics,
	projectMonthCalendar,
	emptyOverrideMap,
} from '@/lib/shift-work/domain'
import { buildScheduleFromCustomDraft } from '@/lib/shift-work/ui-custom-cycle'
import {
	buildNurseTemplateDraft,
	buildNurseTemplatePublicSchedule,
	buildNurseTemplateYearStats,
	getNurseTemplate,
	isNurseTemplateId,
	listNurseTemplateIds,
	NURSE_DEFAULT_TEMPLATE_ID,
	NURSE_SPACING_PRESET_IDS,
	NURSE_TEMPLATES,
	type NurseTemplateId,
} from '@/lib/shift-work/nurse'
import { PUBLIC_EXAMPLE } from '@/lib/shift-work/seo/public-examples'

function scheduleFromTemplate (templateId: NurseTemplateId) {
	return buildScheduleFromCustomDraft({
		draft: buildNurseTemplateDraft(templateId),
		anchorDate: '2027-01-01',
		timezone: 'UTC',
		cycleOffset: 0,
		clock: () => new Date('2026-01-01T00:00:00.000Z'),
	})
}

describe('nurse template catalog', () => {
	it('exposes seven planning templates without catalog presets', () => {
		expect(NURSE_TEMPLATES).toHaveLength(7)
		expect(listNurseTemplateIds()).toContain(NURSE_DEFAULT_TEMPLATE_ID)
		expect(isNurseTemplateId('fixed-12h-night-3-3')).toBe(true)
		expect(isNurseTemplateId('24-on-48-off')).toBe(false)
		expect(NURSE_SPACING_PRESET_IDS).toEqual([
			'2-on-2-off',
			'3-on-3-off',
			'4-on-4-off',
			'5-on-2-off',
		])
	})

	it('builds a draft for every template id', () => {
		for (const template of NURSE_TEMPLATES) {
			const draft = buildNurseTemplateDraft(template.id)
			expect(draft.sourceTemplateId).toBe(template.id)
			expect(draft.slots.length).toBeGreaterThanOrEqual(4)
			expect(draft.slots.some((slot) => slot.kind !== 'off')).toBe(true)
			const meta = getNurseTemplate(template.id)
			expect(meta.label.length).toBeGreaterThan(0)
		}
	})
})

describe('nurse template calculation correctness', () => {
	it('models fixed 12h nights with overnight carry-in', () => {
		const schedule = scheduleFromTemplate('fixed-12h-night-3-3')
		const month = projectMonthCalendar(
			schedule,
			2027,
			1,
			emptyOverrideMap(),
		)
		const start = month.find((cell) => cell.date === '2027-01-01')
		const carry = month.find((cell) => cell.date === '2027-01-02')
		expect(start?.hasAssignmentStart).toBe(true)
		expect(start?.isOccupied).toBe(true)
		// 19:00–07:00 night duty occupies the next civil morning.
		expect(carry?.hasCarryIn).toBe(true)
		expect(carry?.isOccupied).toBe(true)
		expect(carry?.hasAssignmentStart).toBe(true) // second night starts 19:00
	})

	it('models fixed 8h nights with overnight occupancy', () => {
		const schedule = scheduleFromTemplate('fixed-8h-night-5-2')
		const month = projectMonthCalendar(
			schedule,
			2027,
			1,
			emptyOverrideMap(),
		)
		const start = month.find((cell) => cell.date === '2027-01-01')
		const nextMorning = month.find((cell) => cell.date === '2027-01-02')
		expect(start?.hasAssignmentStart).toBe(true)
		expect(nextMorning?.hasCarryIn).toBe(true)
	})

	it('keeps fixed 12h days inside one civil date under UTC', () => {
		const schedule = scheduleFromTemplate('fixed-12h-day-3-3')
		const month = projectMonthCalendar(
			schedule,
			2027,
			1,
			emptyOverrideMap(),
		)
		const day1 = month.find((cell) => cell.date === '2027-01-01')
		const day2 = month.find((cell) => cell.date === '2027-01-02')
		expect(day1?.hasAssignmentStart).toBe(true)
		expect(day1?.hasCarryIn).toBe(false)
		// Second cycle day is another day start, not carry from day 1.
		expect(day2?.hasAssignmentStart).toBe(true)
		expect(day2?.hasCarryIn).toBe(false)
	})

	it('rotating 8h DEN uses day, evening, and night kinds', () => {
		const draft = buildNurseTemplateDraft('rotating-8h-den')
		expect(draft.slots.map((slot) => slot.kind)).toEqual([
			'day',
			'evening',
			'night',
			'off',
			'off',
			'off',
		])
		const schedule = scheduleFromTemplate('rotating-8h-den')
		const stats = computeScheduleStatistics(schedule, {
			from: '2027-01-01',
			to: '2027-01-06',
			reportingTimezone: schedule.timezone,
		})
		expect(stats.assignmentsStartingInRange).toBe(3)
		expect(stats.nightShiftCount).toBe(1)
		expect(stats.nominalWorkMinutes).toBe(3 * 8 * 60)
	})

	it('reports year stats with night counts for overnight templates', () => {
		const night = buildNurseTemplateYearStats('fixed-12h-night-3-3')
		expect(night.includesOvernight).toBe(true)
		expect(night.stats.nightShiftCount).toBeGreaterThan(0)
		expect(night.stats.occupiedCivilDates).toBeGreaterThan(
			night.stats.assignmentsStartingInRange,
		)

		const day = buildNurseTemplateYearStats('fixed-12h-day-3-3')
		expect(day.includesOvernight).toBe(false)
		expect(day.stats.nightShiftCount).toBe(0)
		expect(day.stats.occupiedCivilDates).toBe(
			day.stats.assignmentsStartingInRange,
		)
	})

	it('rejects invalid empty configurations via custom draft builder', () => {
		expect(() =>
			buildScheduleFromCustomDraft({
				draft: { slots: [] },
				anchorDate: PUBLIC_EXAMPLE.anchorDate,
				timezone: PUBLIC_EXAMPLE.timezone,
				cycleOffset: 0,
			}),
		).toThrow()
	})

	it('builds finite public schedules for every template', () => {
		for (const template of NURSE_TEMPLATES) {
			const schedule = buildNurseTemplatePublicSchedule(template.id)
			expect(Number.isFinite(schedule.cycle.length)).toBe(true)
			const stats = computeScheduleStatistics(schedule, {
				from: PUBLIC_EXAMPLE.reportingFrom,
				to: PUBLIC_EXAMPLE.reportingTo,
				reportingTimezone: schedule.timezone,
			})
			expect(stats.assignmentsStartingInRange).toBeGreaterThan(0)
			expect(Number.isFinite(stats.nominalWorkMinutes)).toBe(true)
			expect(Number.isFinite(stats.elapsedWorkMinutes)).toBe(true)
		}
	})

	it('handles leap-year February occupancy for night templates', () => {
		const schedule = buildScheduleFromCustomDraft({
			draft: buildNurseTemplateDraft('fixed-12h-night-3-3'),
			anchorDate: '2028-02-28',
			timezone: 'UTC',
			cycleOffset: 0,
			clock: () => new Date('2026-01-01T00:00:00.000Z'),
		})
		const month = projectMonthCalendar(
			schedule,
			2028,
			2,
			emptyOverrideMap(),
		)
		const feb28 = month.find((cell) => cell.date === '2028-02-28')
		const feb29 = month.find((cell) => cell.date === '2028-02-29')
		expect(feb28?.hasAssignmentStart).toBe(true)
		expect(feb29?.hasCarryIn).toBe(true)
	})
})
