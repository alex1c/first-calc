/**
 * Phase 6C — English completeness + Australian FIFO adaptation tests.
 */

import { describe, expect, it } from 'vitest'
import { createT } from '@/lib/i18n'
import {
	buildScheduleFromUiConfig,
} from '@/lib/shift-work/ui-schedule-config'
import { buildScheduleFromCustomDraft } from '@/lib/shift-work/ui-custom-cycle'
import {
	buildFifoTemplateDraft,
	buildFifoTemplateYearStats,
	FIFO_TEMPLATES,
} from '@/lib/shift-work/fifo'
import { PATTERN_PAGE_COPY } from '@/lib/shift-work/seo/pattern-page-copy'
import { SHIFT_WORK_UI_REQUIRED_SECTIONS } from '@/lib/shift-work/i18n/contracts'
import { flattenDictionaryKeys } from '@/lib/shift-work/i18n/completeness'
import enUi from '@/locales/en/shift-work/ui.json'
import enSeo from '@/locales/en/shift-work/seo.json'

describe('Phase 6C English dictionary completeness', () => {
	it('includes every required UI section including format', () => {
		for (const section of SHIFT_WORK_UI_REQUIRED_SECTIONS) {
			expect(enUi).toHaveProperty(section)
		}
		expect(enUi.format.hours).toBeTruthy()
		expect(enUi.calendar.weekStart).toBeTruthy()
		expect(enUi.daysOffTogether.commonFreeDays).toBeTruthy()
		expect(enUi.a11y.calendarView).toBeTruthy()
	})

	it('exposes SEO keys for hub, FIFO, 2027, DOT, and long-swing patterns', () => {
		expect(enSeo.hub.title).toContain('Shift Work')
		expect(enSeo.fifoHub.description.toLowerCase()).toMatch(/fifo|fly-in/)
		expect(enSeo.calendar2027.title).toContain('2027')
		expect(enSeo.daysOffTogether.description.toLowerCase()).toMatch(/fifo/)
		expect(enSeo.pattern['14-on-14-off'].description.toLowerCase()).toMatch(
			/fifo|swing/,
		)
		expect(flattenDictionaryKeys(enSeo).length).toBeGreaterThan(40)
	})

	it('resolves week-start and DOT strings without raw keys', () => {
		const t = createT({ 'shift-work': { ui: enUi as Record<string, unknown> } })
		expect(t('shift-work/ui.calendar.weekStartMonday')).toBe('Monday')
		expect(
			t('shift-work/ui.daysOffTogether.legendCommonFree'),
		).not.toContain('shift-work')
		expect(t('shift-work/ui.fifo.templateLegend')).toBe('FIFO roster')
	})
})

describe('Phase 6C week-start does not alter assignment math', () => {
	it('keeps occupied counts identical when only weekStart changes', () => {
		const base = {
			presetId: '14-on-14-off',
			anchorDate: '2027-01-01',
			cycleOffset: 0,
			startTime: '08:00',
			durationHours: 12,
			timezone: 'UTC',
		}
		const monday = buildScheduleFromUiConfig({ ...base, weekStart: 1 })
		const sunday = buildScheduleFromUiConfig({ ...base, weekStart: 0 })
		expect(monday.weekStart).toBe(1)
		expect(sunday.weekStart).toBe(0)
		expect(monday.cycle).toEqual(sunday.cycle)
		expect(monday.anchorDate).toBe(sunday.anchorDate)

		const draft = buildFifoTemplateDraft('fifo-14-14')
		const fifoMon = buildScheduleFromCustomDraft({
			draft,
			anchorDate: '2027-01-01',
			timezone: 'UTC',
			cycleOffset: 0,
			weekStart: 1,
		})
		const fifoSun = buildScheduleFromCustomDraft({
			draft,
			anchorDate: '2027-01-01',
			timezone: 'UTC',
			cycleOffset: 0,
			weekStart: 0,
		})
		expect(fifoMon.cycle).toEqual(fifoSun.cycle)
		expect(fifoMon.weekStart).not.toBe(fifoSun.weekStart)
	})
})

describe('Phase 6C Australian FIFO content adaptations', () => {
	it('uses on-site / home swing vocabulary in FIFO templates', () => {
		for (const template of FIFO_TEMPLATES) {
			expect(template.summary.toLowerCase()).toMatch(/on-site|home/)
		}
		expect(FIFO_TEMPLATES.find((item) => item.id === 'fifo-8-6')?.catalogMirrored)
			.toBe(false)
		expect(
			FIFO_TEMPLATES.find((item) => item.id === 'fifo-14-7')?.catalogMirrored,
		).toBe(false)
	})

	it('enriches long-swing pattern pages with FIFO context', () => {
		for (const slug of [
			'7-on-7-off',
			'14-on-14-off',
			'21-on-21-off',
			'28-on-28-off',
		] as const) {
			const copy = PATTERN_PAGE_COPY[slug]
			expect(copy).toBeTruthy()
			const blob = `${copy.definition} ${copy.faqs.map((f) => f.answer).join(' ')}`.toLowerCase()
			expect(blob).toMatch(/fifo|on-site|home swing|roster cycle/)
			expect(copy.relatedIds).toContain('SW-FIFO-HUB')
		}
	})

	it('produces reproducible FIFO year stats with free-stretch data', () => {
		const row = buildFifoTemplateYearStats('fifo-14-14')
		expect(row.stats.assignmentsStartingInRange).toBeGreaterThan(0)
		expect(row.stats.fullyFreeCivilDates).toBeGreaterThan(0)
		expect(row.stats.longestFullyFreeStretch?.lengthDays).toBeGreaterThan(0)
		expect(row.catalogMirrored).toBe(true)
	})
})
