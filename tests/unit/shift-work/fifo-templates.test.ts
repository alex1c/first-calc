/**
 * Phase 4D — FIFO roster templates and calculation semantics.
 */

import { describe, expect, it } from 'vitest'
import {
	computeScheduleStatistics,
	projectMonthCalendar,
	emptyOverrideMap,
	resolveEffectiveAssignment,
} from '@/lib/shift-work/domain'
import { buildScheduleFromCustomDraft } from '@/lib/shift-work/ui-custom-cycle'
import {
	buildFifoTemplateDraft,
	buildFifoTemplatePublicSchedule,
	buildFifoTemplateYearStats,
	FIFO_CATALOG_PRESET_IDS,
	FIFO_DEFAULT_TEMPLATE_ID,
	FIFO_TEMPLATES,
	getFifoTemplate,
	isFifoTemplateId,
	listFifoTemplateIds,
	type FifoTemplateId,
} from '@/lib/shift-work/fifo'
import { PUBLIC_EXAMPLE } from '@/lib/shift-work/seo/public-examples'
import {
	isPristineFifoTemplateDraft,
	scheduleHasDiscardableUserChanges,
	summarizeActiveSchedule,
} from '@/lib/shift-work/ui-schedule-summary'

function scheduleFromTemplate (templateId: FifoTemplateId) {
	return buildScheduleFromCustomDraft({
		draft: buildFifoTemplateDraft(templateId),
		anchorDate: '2027-01-01',
		timezone: 'UTC',
		cycleOffset: 0,
		clock: () => new Date('2026-01-01T00:00:00.000Z'),
	})
}

describe('fifo template catalog', () => {
	it('exposes six planning templates without silent catalog expansion', () => {
		expect(FIFO_TEMPLATES).toHaveLength(6)
		expect(listFifoTemplateIds()).toContain(FIFO_DEFAULT_TEMPLATE_ID)
		expect(isFifoTemplateId('fifo-8-6')).toBe(true)
		expect(isFifoTemplateId('fifo-14-7')).toBe(true)
		expect(isFifoTemplateId('8-on-6-off')).toBe(false)
		expect(FIFO_CATALOG_PRESET_IDS).toEqual([
			'7-on-7-off',
			'14-on-14-off',
			'21-on-21-off',
			'28-on-28-off',
		])
		expect(
			FIFO_TEMPLATES.filter((item) => !item.catalogMirrored).map(
				(item) => item.id,
			),
		).toEqual(['fifo-8-6', 'fifo-14-7'])
	})

	it('builds a draft for every template id with 12h site defaults', () => {
		for (const template of FIFO_TEMPLATES) {
			const draft = buildFifoTemplateDraft(template.id)
			expect(draft.sourceTemplateId).toBe(template.id)
			expect(draft.slots).toHaveLength(template.siteDays + template.homeDays)
			const site = draft.slots.filter((slot) => slot.kind !== 'off')
			const home = draft.slots.filter((slot) => slot.kind === 'off')
			expect(site).toHaveLength(template.siteDays)
			expect(home).toHaveLength(template.homeDays)
			expect(site.every((slot) => slot.durationHours === 12)).toBe(true)
			expect(site.every((slot) => slot.startTime === '08:00')).toBe(true)
			expect(site.every((slot) => slot.shortName === 'Site')).toBe(true)
			expect(home.every((slot) => slot.shortName === 'Home')).toBe(true)
			expect(getFifoTemplate(template.id).hoursPerSiteDay).toBe(12)
		}
	})
})

describe('fifo template calculation correctness', () => {
	it.each([
		['fifo-7-7', 7, 7, 14],
		['fifo-14-14', 14, 14, 28],
		['fifo-21-21', 21, 21, 42],
		['fifo-28-28', 28, 28, 56],
		['fifo-8-6', 8, 6, 14],
		['fifo-14-7', 14, 7, 21],
	] as const)(
		'%s has exact cycle length and site/home positions',
		(templateId, siteDays, homeDays, cycleLength) => {
			const schedule = scheduleFromTemplate(templateId)
			expect(schedule.cycle).toHaveLength(cycleLength)
			const month = projectMonthCalendar(
				schedule,
				2027,
				1,
				emptyOverrideMap(),
			)
			const inMonth = month.filter((cell) => cell.inCurrentMonth)
			const firstSite = inMonth.find((cell) => cell.date === '2027-01-01')
			expect(firstSite?.hasAssignmentStart).toBe(true)
			expect(firstSite?.isOccupied).toBe(true)

			const firstHomeDate = `2027-01-${String(siteDays + 1).padStart(2, '0')}`
			const firstHome = inMonth.find((cell) => cell.date === firstHomeDate)
			expect(firstHome?.isOccupied).toBe(false)
			expect(firstHome?.hasAssignmentStart).toBe(false)

			// Wraparound: day after last home returns to site.
			const wrapOffset = cycleLength
			const wrapDate = new Date(Date.UTC(2027, 0, 1 + wrapOffset))
			const wrapIso = wrapDate.toISOString().slice(0, 10)
			const wrapMonth = Number(wrapIso.slice(5, 7))
			const wrapYear = Number(wrapIso.slice(0, 4))
			const wrapCells = projectMonthCalendar(
				schedule,
				wrapYear,
				wrapMonth,
				emptyOverrideMap(),
			)
			const wrapCell = wrapCells.find((cell) => cell.date === wrapIso)
			expect(wrapCell?.hasAssignmentStart).toBe(true)
			expect(homeDays).toBeGreaterThan(0)
		},
	)

	it('keeps default 12h site duties inside one civil date under UTC', () => {
		const schedule = scheduleFromTemplate('fifo-14-14')
		const month = projectMonthCalendar(
			schedule,
			2027,
			1,
			emptyOverrideMap(),
		)
		const start = month.find((cell) => cell.date === '2027-01-01')
		const next = month.find((cell) => cell.date === '2027-01-02')
		expect(start?.hasAssignmentStart).toBe(true)
		expect(start?.hasCarryIn).toBe(false)
		expect(next?.hasCarryIn).toBe(false)
		expect(next?.hasAssignmentStart).toBe(true)
	})

	it('models overnight carry when on-site duration crosses midnight', () => {
		const draft = buildFifoTemplateDraft('fifo-7-7')
		draft.slots = draft.slots.map((slot) =>
			slot.kind === 'off'
				? slot
				: {
						...slot,
						startTime: '20:00',
						durationHours: 12,
					},
		)
		const schedule = buildScheduleFromCustomDraft({
			draft,
			anchorDate: '2027-01-01',
			timezone: 'UTC',
			cycleOffset: 0,
			clock: () => new Date('2026-01-01T00:00:00.000Z'),
		})
		const month = projectMonthCalendar(
			schedule,
			2027,
			1,
			emptyOverrideMap(),
		)
		const start = month.find((cell) => cell.date === '2027-01-01')
		const carry = month.find((cell) => cell.date === '2027-01-02')
		expect(start?.hasAssignmentStart).toBe(true)
		expect(carry?.hasCarryIn).toBe(true)
		expect(carry?.isOccupied).toBe(true)
	})

	it('treats overnight carry onto the first Home roster date as occupied, not fully free', () => {
		// Phase 4E.1 mandatory boundary: 7/7, 20:00×12h UTC, no breaks/overrides.
		const draft = buildFifoTemplateDraft('fifo-7-7')
		draft.slots = draft.slots.map((slot) =>
			slot.kind === 'off'
				? slot
				: {
						...slot,
						startTime: '20:00',
						durationHours: 12,
						breakMinutes: 0,
					},
		)
		const schedule = buildScheduleFromCustomDraft({
			draft,
			anchorDate: '2027-01-01',
			timezone: 'UTC',
			cycleOffset: 0,
			clock: () => new Date('2026-01-01T00:00:00.000Z'),
		})
		const month = projectMonthCalendar(
			schedule,
			2027,
			1,
			emptyOverrideMap(),
		)
		// Site days 1–7 (Jan 1–7); first Home roster day is Jan 8.
		const firstHome = month.find((cell) => cell.date === '2027-01-08')
		expect(firstHome?.inCurrentMonth).toBe(true)
		expect(firstHome?.isOccupied).toBe(true)
		expect(firstHome?.hasCarryIn).toBe(true)
		expect(firstHome?.hasAssignmentStart).toBe(false)

		const assignment = resolveEffectiveAssignment(
			schedule,
			'2027-01-08',
			emptyOverrideMap(),
		)
		expect(assignment.shiftDefinition.shortName).toBe('Home')
		expect(assignment.createsWorkInterval).toBe(false)

		const monthStats = computeScheduleStatistics(schedule, {
			from: '2027-01-01',
			to: '2027-01-31',
			reportingTimezone: 'UTC',
		})
		/*
		 * Independently verified January 2027 expectations (UTC, 20:00×12h):
		 * - 17 Site assignment starts (1–7, 15–21, 29–31)
		 * - 19 occupied civil dates (includes Jan 8 and Jan 22 carry-in mornings)
		 * - 12 fully free civil dates
		 * - 204 nominal gross hours (17 × 12)
		 * - 196 clipped elapsed hours (Jan 31 shift contributes only 4h inside January)
		 */
		expect(monthStats.assignmentsStartingInRange).toBe(17)
		expect(monthStats.occupiedCivilDates).toBe(19)
		expect(monthStats.fullyFreeCivilDates).toBe(12)
		expect(monthStats.nominalWorkMinutes).toBe(204 * 60)
		// Unclipped elapsed for starts-in-range stays nominal; clipping trims
		// the Jan 31 overnight tail that ends on 2027-02-01.
		expect(monthStats.elapsedWorkMinutes).toBe(204 * 60)
		expect(monthStats.clippedElapsedWorkMinutes).toBe(196 * 60)

		const yearStats = computeScheduleStatistics(schedule, {
			from: '2027-01-01',
			to: '2027-12-31',
			reportingTimezone: 'UTC',
		})
		expect(yearStats.occupiedCivilDates).toBeGreaterThan(
			yearStats.assignmentsStartingInRange,
		)
		// Year bounds include every overnight tail, so nominal matches elapsed.
		expect(yearStats.nominalWorkMinutes).toBe(yearStats.elapsedWorkMinutes)
	})

	it('preserves leap-year February occupancy for long site blocks', () => {
		const schedule = buildScheduleFromCustomDraft({
			draft: buildFifoTemplateDraft('fifo-28-28'),
			anchorDate: '2024-02-01',
			timezone: 'UTC',
			cycleOffset: 0,
			clock: () => new Date('2026-01-01T00:00:00.000Z'),
		})
		const month = projectMonthCalendar(
			schedule,
			2024,
			2,
			emptyOverrideMap(),
		)
		// 28 site days: 2024-02-01 … 2024-02-28; leap day is the first home position.
		const lastSite = month.find((cell) => cell.date === '2024-02-28')
		const leap = month.find((cell) => cell.date === '2024-02-29')
		expect(lastSite?.inCurrentMonth).toBe(true)
		expect(lastSite?.isOccupied).toBe(true)
		expect(lastSite?.hasAssignmentStart).toBe(true)
		expect(leap?.inCurrentMonth).toBe(true)
		expect(leap?.isOccupied).toBe(false)
		expect(leap?.hasAssignmentStart).toBe(false)
	})

	it('reports matching nominal and elapsed hours for UTC public examples', () => {
		for (const template of FIFO_TEMPLATES) {
			const row = buildFifoTemplateYearStats(template.id)
			expect(row.stats.nominalWorkMinutes).toBe(row.stats.elapsedWorkMinutes)
			expect(row.stats.assignmentsStartingInRange).toBeGreaterThan(0)
			expect(row.stats.occupiedCivilDates).toBe(
				row.stats.assignmentsStartingInRange,
			)
			expect(row.hoursPerSiteDay).toBe(12)
			const publicSchedule = buildFifoTemplatePublicSchedule(template.id)
			expect(publicSchedule.timezone).toBe(PUBLIC_EXAMPLE.timezone)
		}
	})

	it('keeps year-boundary wrap for 14/14 across Dec→Jan', () => {
		const schedule = scheduleFromTemplate('fifo-14-14')
		const dec = projectMonthCalendar(schedule, 2027, 12, emptyOverrideMap())
		const jan = projectMonthCalendar(schedule, 2028, 1, emptyOverrideMap())
		expect(dec.some((cell) => cell.inCurrentMonth && cell.isOccupied)).toBe(
			true,
		)
		expect(jan.some((cell) => cell.inCurrentMonth && cell.isOccupied)).toBe(
			true,
		)
	})
})

describe('fifo schedule summary helpers', () => {
	it('summarizes pristine FIFO drafts with site/home wording', () => {
		const draft = buildFifoTemplateDraft('fifo-14-14')
		const summary = summarizeActiveSchedule({
			draft,
			startTime: '09:00',
			durationHours: 10,
			cycleOffset: 0,
			timezone: 'UTC',
		})
		expect(summary.isMixed).toBe(false)
		expect(summary.text).toBe(
			'08:00 · 12h/site · 14 site / 14 home · offset 0 · UTC',
		)
		expect(isPristineFifoTemplateDraft(draft, 'fifo-14-14')).toBe(true)
		expect(
			scheduleHasDiscardableUserChanges({
				draft,
				activeFifoTemplateId: 'fifo-14-14',
				overrides: emptyOverrideMap(),
			}),
		).toBe(false)
	})

	it('treats edited FIFO drafts as discardable', () => {
		const draft = buildFifoTemplateDraft('fifo-8-6')
		draft.slots[0] = {
			...draft.slots[0]!,
			durationHours: 10,
		}
		expect(isPristineFifoTemplateDraft(draft, 'fifo-8-6')).toBe(false)
		expect(
			scheduleHasDiscardableUserChanges({
				draft,
				activeFifoTemplateId: 'fifo-8-6',
				overrides: emptyOverrideMap(),
			}),
		).toBe(true)
	})
})

describe('fifo DST reporting', () => {
	it('can diverge nominal vs elapsed across a DST transition timezone', () => {
		const draft = buildFifoTemplateDraft('fifo-7-7')
		const schedule = buildScheduleFromCustomDraft({
			draft,
			anchorDate: '2027-03-01',
			timezone: 'Australia/Sydney',
			cycleOffset: 0,
			clock: () => new Date('2026-01-01T00:00:00.000Z'),
		})
		const stats = computeScheduleStatistics(schedule, {
			from: '2027-03-01',
			to: '2027-04-10',
			reportingTimezone: 'Australia/Sydney',
		})
		expect(stats.assignmentsStartingInRange).toBeGreaterThan(0)
		expect(Number.isFinite(stats.nominalWorkMinutes)).toBe(true)
		expect(Number.isFinite(stats.elapsedWorkMinutes)).toBe(true)
	})
})
