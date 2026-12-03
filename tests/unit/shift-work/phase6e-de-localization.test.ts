/**
 * Phase 6E — German localization contracts.
 */

import { describe, expect, it } from 'vitest'
import enUi from '../../../locales/en/shift-work/ui.json'
import deUi from '../../../locales/de/shift-work/ui.json'
import enSeo from '../../../locales/en/shift-work/seo.json'
import deSeo from '../../../locales/de/shift-work/seo.json'
import {
	DE_PHASE_6E_EXCLUSIONS,
	DE_PHASE_6E_PAGE_IDS,
	DE_LOCALE_ROUTES,
	DE_PATH_REWRITES,
} from '@/lib/shift-work/i18n/de-page-matrix'
import { PT_BR_PHASE_6D_PAGE_IDS } from '@/lib/shift-work/i18n/pt-br-page-matrix'
import { diffDictionaryKeys } from '@/lib/shift-work/i18n/completeness'
import { resolveShiftWorkPageLocale } from '@/lib/shift-work/i18n/access'
import {
	resolveShiftWorkLocalePath,
	resolveShiftWorkPathname,
} from '@/lib/shift-work/i18n/routes'
import { resolveShiftWorkLanguageSwitchHref } from '@/lib/shift-work/i18n/language-switch'
import {
	buildShiftWorkLanguageAlternates,
	isShiftWorkIndexable,
	isShiftWorkSitemapEligible,
	requireShiftWorkSeoPage,
	validateShiftWorkSeoRegistry,
} from '@/lib/shift-work/seo'
import { getShiftPreset } from '@/lib/shift-work/domain/presets/catalog'
import {
	defaultWeekStartForLocale,
} from '@/lib/shift-work/i18n/week-start'
import {
	formatCivilDate,
	formatHours,
	formatWeekdayNames,
} from '@/lib/shift-work/i18n/format'
import { DE_PUBLIC_EXAMPLE_TIMEZONE } from '@/lib/shift-work/seo/page-copy-de'
import {
	createCustomSchedule,
	createIncrementalIdFactory,
	createWorkShiftDefinition,
	resolveEffectiveAssignment,
	resolveWorkInterval,
} from '@/lib/shift-work/domain'

describe('Phase 6E page matrix', () => {
	it('selects 18 market-led German pages including 48/96 and excluding FIFO', () => {
		expect(DE_PHASE_6E_PAGE_IDS).toHaveLength(18)
		expect(DE_PHASE_6E_PAGE_IDS).toContain('SW-001')
		expect(DE_PHASE_6E_PAGE_IDS).toContain('SW-SCH-48-96')
		expect(DE_PHASE_6E_PAGE_IDS).toContain('SW-DAYS-OFF-TOGETHER')
		expect(DE_PHASE_6E_PAGE_IDS).not.toContain('SW-FIFO-HUB')
		expect(DE_PHASE_6E_PAGE_IDS).not.toContain('SW-SCH-24-72')
		expect(DE_PHASE_6E_EXCLUSIONS.map((e) => e.pageId)).toContain(
			'SW-FIFO-HUB',
		)
		// Matrix differs from Brazil by including 48/96.
		expect(PT_BR_PHASE_6D_PAGE_IDS).not.toContain('SW-SCH-48-96')
	})

	it('maps justified Schichtkalender pathnames and middleware rewrites', () => {
		expect(DE_LOCALE_ROUTES['SW-002']).toBe('/shift-work/schichtkalender')
		expect(
			DE_PATH_REWRITES.some(
				(r) => r.from === '/shift-work/schichtkalender',
			),
		).toBe(true)
		const page = requireShiftWorkSeoPage('SW-002')
		expect(resolveShiftWorkPathname(page, 'de')).toBe(
			'/shift-work/schichtkalender',
		)
		expect(resolveShiftWorkLocalePath(page, 'de')).toBe(
			'/de/shift-work/schichtkalender',
		)
	})
})

describe('Phase 6E dictionary completeness', () => {
	it('de UI dictionary matches English leaf keys', () => {
		expect(
			diffDictionaryKeys(
				enUi as Record<string, unknown>,
				deUi as Record<string, unknown>,
			),
		).toEqual([])
	})

	it('de SEO dictionary matches English leaf keys', () => {
		expect(
			diffDictionaryKeys(
				enSeo as Record<string, unknown>,
				deSeo as Record<string, unknown>,
			),
		).toEqual([])
	})

	it('uses natural German Schicht terminology in core UI strings', () => {
		expect(deUi.calendar.title).toMatch(/Schichtkalender/i)
		expect(deUi.hub.title).toMatch(/Schichtarbeit/i)
		expect(String(deUi.calendar.workDay)).toMatch(/Arbeit|Schicht/i)
	})
})

describe('Phase 6E routing and SEO', () => {
	it('registry validates with reciprocal EN↔pt-BR↔de where equivalents exist', () => {
		expect(validateShiftWorkSeoRegistry()).toEqual([])
		for (const id of DE_PHASE_6E_PAGE_IDS) {
			expect(resolveShiftWorkPageLocale(id, 'de')).toBe('de')
			const page = requireShiftWorkSeoPage(id)
			expect(page.availableLocales).toContain('en')
			expect(page.availableLocales).toContain('de')
			const languages = buildShiftWorkLanguageAlternates(page)
			expect(languages?.en).toBeTruthy()
			expect(languages?.de).toBeTruthy()
			expect(languages?.['x-default']).toBe(languages?.en)
			if (page.availableLocales.includes('pt-BR')) {
				expect(languages?.['pt-BR']).toBeTruthy()
			} else {
				expect(languages?.['pt-BR']).toBeUndefined()
			}
		}
		expect(resolveShiftWorkPageLocale('SW-FIFO-HUB', 'de')).toBeNull()
		expect(resolveShiftWorkPageLocale('SW-SCH-14-14', 'de')).toBeNull()
		expect(resolveShiftWorkPageLocale('SW-SCH-24-72', 'de')).toBeNull()
		// 48/96 is DE-published but not pt-BR wave 1.
		expect(resolveShiftWorkPageLocale('SW-SCH-48-96', 'de')).toBe('de')
		expect(resolveShiftWorkPageLocale('SW-SCH-48-96', 'pt-BR')).toBeNull()
	})

	it('language switch preserves equivalents across three languages', () => {
		expect(
			resolveShiftWorkLanguageSwitchHref(
				'/shift-work/calendar',
				'en',
				'de',
			),
		).toBe('/de/shift-work/schichtkalender')
		expect(
			resolveShiftWorkLanguageSwitchHref(
				'/de/shift-work/schichtkalender',
				'de',
				'en',
			),
		).toBe('/shift-work/calendar')
		expect(
			resolveShiftWorkLanguageSwitchHref(
				'/de/shift-work/schichtkalender',
				'de',
				'pt-BR',
			),
		).toBe('/pt-BR/shift-work/calendario')
		expect(
			resolveShiftWorkLanguageSwitchHref('/shift-work/fifo', 'en', 'de'),
		).toBe('/de/shift-work')
		expect(
			resolveShiftWorkLanguageSwitchHref(
				'/de/shift-work/schichtplaene/48-96',
				'de',
				'pt-BR',
			),
		).toBe('/pt-BR/shift-work')
	})

	it('keeps DE matrix pages release-approved and indexable', () => {
		for (const id of DE_PHASE_6E_PAGE_IDS) {
			const page = requireShiftWorkSeoPage(id)
			expect(page.releaseStatus).toBe('release-approved')
			expect(page.indexabilityPolicy).not.toBe('indexable')
			expect(isShiftWorkIndexable(page)).toBe(true)
			expect(isShiftWorkSitemapEligible(page)).toBe(true)
		}
	})
})

describe('Phase 6E formatting and national pattern posture', () => {
	it('uses Monday week-start and German formatting conventions', () => {
		expect(defaultWeekStartForLocale('de')).toBe(1)
		expect(formatCivilDate('2027-01-15', 'de')).toMatch(/15/)
		expect(formatHours(12.5, 'de')).toMatch(/12/)
		const weekdays = formatWeekdayNames('de', 1, 'short')
		expect(weekdays[0].toLowerCase()).toMatch(/^mo/)
		expect(DE_PUBLIC_EXAMPLE_TIMEZONE).toBe('Europe/Berlin')
	})

	it('does not invent Kontischicht or other unverified presets', () => {
		expect(getShiftPreset('kontischicht')).toBeUndefined()
		expect(getShiftPreset('Kontischicht')).toBeUndefined()
		expect(getShiftPreset('12x36')).toBeUndefined()
		expect(getShiftPreset('48-on-96-off')?.releaseEligibility).toBe(
			'releasable',
		)
	})

	it('verifies Europe/Berlin spring-forward and autumn fold examples', () => {
		const clock = () => new Date('2026-01-01T00:00:00.000Z')
		function berlinSchedule (
			assignmentDate: string,
			startTime: string,
			nominalDurationMinutes: number,
		) {
			const work = createWorkShiftDefinition({
				id: 'w',
				shortName: 'W',
				kind: 'work',
				startTime,
				nominalDurationMinutes,
			})
			return createCustomSchedule({
				name: 'berlin',
				anchorDate: assignmentDate,
				timezone: 'Europe/Berlin',
				cycle: ['w'],
				shiftDefinitions: [work],
				idFactory: createIncrementalIdFactory('berlin'),
				clock,
			})
		}

		// 2027-03-28 is the EU spring-forward Sunday.
		const spring = berlinSchedule('2027-03-27', '12:00', 24 * 60)
		const springAssignment = resolveEffectiveAssignment(
			spring,
			'2027-03-27',
		)
		const springResolved = resolveWorkInterval(spring, springAssignment)
		expect(springResolved.ok).toBe(true)
		if (springResolved.ok) {
			expect(springResolved.interval.elapsedDurationMinutes).toBe(
				23 * 60,
			)
			expect(springResolved.interval.nominalDurationMinutes).toBe(
				24 * 60,
			)
		}

		// 2027-10-31 is the EU fall-back Sunday.
		const autumn = berlinSchedule('2027-10-30', '12:00', 24 * 60)
		const autumnAssignment = resolveEffectiveAssignment(
			autumn,
			'2027-10-30',
		)
		const autumnResolved = resolveWorkInterval(autumn, autumnAssignment)
		expect(autumnResolved.ok).toBe(true)
		if (autumnResolved.ok) {
			expect(autumnResolved.interval.elapsedDurationMinutes).toBe(
				25 * 60,
			)
			expect(autumnResolved.interval.nominalDurationMinutes).toBe(
				24 * 60,
			)
		}
	})
})
