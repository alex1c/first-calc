/**
 * Phase 6F — consolidated international localization quality gate.
 *
 * Covers all 59 implemented page×locale combinations for routing, SEO,
 * dictionaries, privacy gates, and calculator market isolation.
 */

import { describe, expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import path from 'node:path'
import enUi from '../../../locales/en/shift-work/ui.json'
import ptUi from '../../../locales/pt-BR/shift-work/ui.json'
import deUi from '../../../locales/de/shift-work/ui.json'
import enSeo from '../../../locales/en/shift-work/seo.json'
import ptSeo from '../../../locales/pt-BR/shift-work/seo.json'
import deSeo from '../../../locales/de/shift-work/seo.json'
import { PT_BR_PHASE_6D_PAGE_IDS } from '@/lib/shift-work/i18n/pt-br-page-matrix'
import { DE_PHASE_6E_PAGE_IDS } from '@/lib/shift-work/i18n/de-page-matrix'
import { diffDictionaryKeys } from '@/lib/shift-work/i18n/completeness'
import {
	isShiftWorkPageAvailableInLocale,
	resolveShiftWorkPageLocale,
} from '@/lib/shift-work/i18n/access'
import { resolveShiftWorkLocalePath } from '@/lib/shift-work/i18n/routes'
import { resolveShiftWorkLanguageSwitchHref } from '@/lib/shift-work/i18n/language-switch'
import {
	buildShiftWorkLanguageAlternates,
	buildShiftWorkMetadataById,
	getShiftWorkBreadcrumbs,
	isShiftWorkIndexable,
	isShiftWorkSitemapEligible,
	listShiftWorkPagesByReleaseStatus,
	listShiftWorkSeoPages,
	requireShiftWorkSeoPage,
	validateShiftWorkSeoRegistry,
	type ShiftWorkPageId,
} from '@/lib/shift-work/seo'
import { siteLocales } from '@/lib/i18n'
import { calculatorContentLocales } from '@/lib/i18n/content-availability'
import { getShiftPreset } from '@/lib/shift-work/domain/presets/catalog'
import {
	createCustomSchedule,
	createIncrementalIdFactory,
	createOffShiftDefinition,
	createWorkShiftDefinition,
	resolveEffectiveAssignment,
	resolveWorkInterval,
} from '@/lib/shift-work/domain'
import { defaultWeekStartForLocale } from '@/lib/shift-work/i18n/week-start'

const EN_IMPLEMENTED = listShiftWorkPagesByReleaseStatus('implemented')
const EN_IDS = EN_IMPLEMENTED.map((p) => p.id)

function combinations (): {
	pageId: ShiftWorkPageId
	locale: 'en' | 'pt-BR' | 'de'
}[] {
	const out: { pageId: ShiftWorkPageId; locale: 'en' | 'pt-BR' | 'de' }[] =
		[]
	for (const id of EN_IDS) {
		out.push({ pageId: id, locale: 'en' })
	}
	for (const id of PT_BR_PHASE_6D_PAGE_IDS) {
		out.push({ pageId: id, locale: 'pt-BR' })
	}
	for (const id of DE_PHASE_6E_PAGE_IDS) {
		out.push({ pageId: id, locale: 'de' })
	}
	return out
}

describe('Phase 6F page×locale inventory', () => {
	it('counts exactly 59 implemented combinations (24+17+18)', () => {
		expect(EN_IDS).toHaveLength(24)
		expect(PT_BR_PHASE_6D_PAGE_IDS).toHaveLength(17)
		expect(DE_PHASE_6E_PAGE_IDS).toHaveLength(18)
		expect(combinations()).toHaveLength(59)
	})

	it('registry remains valid', () => {
		expect(validateShiftWorkSeoRegistry()).toEqual([])
	})
})

describe('Phase 6F dictionary completeness', () => {
	it('pt-BR and de UI/SEO dictionaries match English leaf keys', () => {
		expect(
			diffDictionaryKeys(
				enUi as Record<string, unknown>,
				ptUi as Record<string, unknown>,
			),
		).toEqual([])
		expect(
			diffDictionaryKeys(
				enUi as Record<string, unknown>,
				deUi as Record<string, unknown>,
			),
		).toEqual([])
		expect(
			diffDictionaryKeys(
				enSeo as Record<string, unknown>,
				ptSeo as Record<string, unknown>,
			),
		).toEqual([])
		expect(
			diffDictionaryKeys(
				enSeo as Record<string, unknown>,
				deSeo as Record<string, unknown>,
			),
		).toEqual([])
	})

	it('market chrome dictionaries exist', () => {
		for (const locale of ['pt-BR', 'de'] as const) {
			for (const file of ['navigation.json', 'footer.json', 'common.json']) {
				expect(
					existsSync(
						path.join(process.cwd(), 'locales', locale, file),
					),
				).toBe(true)
			}
		}
	})
})

describe('Phase 6F SEO / AEO / GEO across 59 combinations', () => {
	it('every implemented combination has reciprocal-safe metadata gates', () => {
		for (const { pageId, locale } of combinations()) {
			expect(resolveShiftWorkPageLocale(pageId, locale)).toBe(locale)
			const page = requireShiftWorkSeoPage(pageId)
			expect(isShiftWorkIndexable(page)).toBe(false)
			expect(isShiftWorkSitemapEligible(page)).toBe(false)
			expect(page.privacySurface).toBe('privacy')

			const metadata = buildShiftWorkMetadataById(locale, page.id)
			expect(metadata.robots).toEqual({ index: false, follow: false })
			const canonical = String(metadata.alternates?.canonical || '')
			expect(canonical.startsWith('https://first-calc.com')).toBe(true)
			expect(canonical).not.toContain('/en/')
			const path = resolveShiftWorkLocalePath(page, locale)
			expect(canonical.endsWith(path) || canonical.includes(path)).toBe(
				true,
			)

			const languages = buildShiftWorkLanguageAlternates(page)
			expect(languages?.en).toBeTruthy()
			expect(languages?.['x-default']).toBe(languages?.en)
			for (const available of page.availableLocales) {
				expect(languages?.[available]).toBeTruthy()
			}
			// Never invent unavailable translations.
			if (!page.availableLocales.includes('pt-BR')) {
				expect(languages?.['pt-BR']).toBeUndefined()
			}
			if (!page.availableLocales.includes('de')) {
				expect(languages?.de).toBeUndefined()
			}
		}
	})

	it('unavailable locale/page pairs stay gated', () => {
		expect(resolveShiftWorkPageLocale('SW-FIFO-HUB', 'pt-BR')).toBeNull()
		expect(resolveShiftWorkPageLocale('SW-FIFO-HUB', 'de')).toBeNull()
		expect(resolveShiftWorkPageLocale('SW-SCH-48-96', 'pt-BR')).toBeNull()
		expect(resolveShiftWorkPageLocale('SW-SCH-24-72', 'de')).toBeNull()
		expect(resolveShiftWorkPageLocale('SW-SCH-14-14', 'de')).toBeNull()
		expect(
			isShiftWorkPageAvailableInLocale('SW-TOOL-AM-I-WORKING', 'en'),
		).toBe(false)
	})

	it('breadcrumbs are locale-aware and self-consistent', () => {
		const en = getShiftWorkBreadcrumbs('en', 'SW-002')
		expect(en[0]?.label).toBe('Home')
		expect(en[0]?.href).toBe('/')
		expect(en.map((c) => c.label)).toEqual(['Home', 'Shift Work', 'Calendar'])
		const pt = getShiftWorkBreadcrumbs('pt-BR', 'SW-002')
		expect(pt[0]?.label).toBe('Início')
		// Market locales have no site homepage — Home points at English `/`.
		expect(pt[0]?.href).toBe('/')
		expect(pt.map((c) => c.label)).toEqual([
			'Início',
			'Escala de Trabalho',
			'Calendário',
		])
		expect(pt.at(-1)?.href).toBe('/pt-BR/shift-work/calendario')
		const de = getShiftWorkBreadcrumbs('de', 'SW-002')
		expect(de[0]?.label).toBe('Start')
		expect(de[0]?.href).toBe('/')
		expect(de.map((c) => c.label)).toEqual([
			'Start',
			'Schichtarbeit',
			'Schichtkalender',
		])
		expect(de.at(-1)?.href).toBe('/de/shift-work/schichtkalender')
	})

	it('intermediate schedule crumbs stay localized for pt-BR and de', () => {
		const pt = getShiftWorkBreadcrumbs('pt-BR', 'SW-SCH-5-2')
		expect(pt.map((c) => c.label)).toEqual([
			'Início',
			'Escala de Trabalho',
			'Escalas',
			'5x2',
		])
		const de = getShiftWorkBreadcrumbs('de', 'SW-SCH-4-4')
		expect(de.map((c) => c.label)).toEqual([
			'Start',
			'Schichtarbeit',
			'Schichtpläne',
			'4 an 4 frei',
		])
		const deFf = getShiftWorkBreadcrumbs('de', 'SW-FF-TOOL')
		expect(deFf.map((c) => c.label)).toEqual([
			'Start',
			'Schichtarbeit',
			'Feuerwehr',
			'Kalender',
		])
	})
})

describe('Phase 6F cross-language functionality contracts', () => {
	it('language switch preserves equivalents and falls back to hubs', () => {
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
				'pt-BR',
			),
		).toBe('/pt-BR/shift-work/calendario')
		expect(
			resolveShiftWorkLanguageSwitchHref('/shift-work/fifo', 'en', 'de'),
		).toBe('/de/shift-work')
	})

	it('week-start defaults differ by market without mutating calculation semantics', () => {
		expect(defaultWeekStartForLocale('en')).toBe(0)
		expect(defaultWeekStartForLocale('pt-BR')).toBe(1)
		expect(defaultWeekStartForLocale('de')).toBe(1)

		const clock = () => new Date('2026-01-01T00:00:00.000Z')
		const work = createWorkShiftDefinition({
			id: 'w',
			shortName: 'W',
			kind: 'work',
			startTime: '08:00',
			nominalDurationMinutes: 12 * 60,
		})
		const off = createOffShiftDefinition({ id: 'off', shortName: 'Off' })
		const schedule = createCustomSchedule({
			name: 'cross-locale',
			anchorDate: '2027-01-01',
			timezone: 'UTC',
			cycle: ['w', 'off'],
			shiftDefinitions: [work, off],
			idFactory: createIncrementalIdFactory('cross'),
			clock,
		})
		const assignment = resolveEffectiveAssignment(schedule, '2027-01-01')
		const resolved = resolveWorkInterval(schedule, assignment)
		expect(resolved.ok).toBe(true)
		if (resolved.ok) {
			expect(resolved.interval.nominalDurationMinutes).toBe(12 * 60)
			expect(resolved.interval.elapsedDurationMinutes).toBe(12 * 60)
		}
	})
})

describe('Phase 6F national presets remain blocked', () => {
	it('does not expose BR/DE national named presets', () => {
		expect(getShiftPreset('12x36')).toBeUndefined()
		expect(getShiftPreset('6x1')).toBeUndefined()
		expect(getShiftPreset('kontischicht')).toBeUndefined()
		expect(getShiftPreset('Kontischicht')).toBeUndefined()
		expect(getShiftPreset('5-on-2-off')?.releaseEligibility).toBe(
			'releasable',
		)
		expect(getShiftPreset('continental')?.releaseEligibility).toBe(
			'blocked',
		)
	})
})

describe('Phase 6F calculator market isolation', () => {
	it('pt-BR and de never appear as calculator content locales', () => {
		const sampleSlug = 'percentage-calculator'
		const locales = calculatorContentLocales(sampleSlug)
		expect(locales.every((l) => (siteLocales as readonly string[]).includes(l))).toBe(
			true,
		)
		expect(locales).not.toContain('pt-BR')
		expect(locales).not.toContain('de')
	})

	it('implemented Shift Work pages stay privacy-only', () => {
		for (const page of listShiftWorkSeoPages()) {
			if (page.releaseStatus === 'implemented') {
				expect(page.privacySurface).toBe('privacy')
				expect(page.indexabilityPolicy).not.toBe('indexable')
			}
		}
	})
})
