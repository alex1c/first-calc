/**
 * Phase 6D — Brazilian Portuguese localization contracts.
 */

import { describe, expect, it } from 'vitest'
import enUi from '../../../locales/en/shift-work/ui.json'
import ptUi from '../../../locales/pt-BR/shift-work/ui.json'
import enSeo from '../../../locales/en/shift-work/seo.json'
import ptSeo from '../../../locales/pt-BR/shift-work/seo.json'
import {
	PT_BR_PHASE_6D_EXCLUSIONS,
	PT_BR_PHASE_6D_PAGE_IDS,
	PT_BR_LOCALE_ROUTES,
	PT_BR_PATH_REWRITES,
} from '@/lib/shift-work/i18n/pt-br-page-matrix'
import {
	diffDictionaryKeys,
	unwrapShiftWorkUiDictionary,
} from '@/lib/shift-work/i18n/completeness'
import { resolveShiftWorkPageLocale } from '@/lib/shift-work/i18n/access'
import {
	resolveShiftWorkLocalePath,
	resolveShiftWorkPathname,
} from '@/lib/shift-work/i18n/routes'
import { resolveShiftWorkLanguageSwitchHref } from '@/lib/shift-work/i18n/language-switch'
import {
	buildShiftWorkLanguageAlternates,
	buildShiftWorkMetadataById,
	isShiftWorkIndexable,
	isShiftWorkSitemapEligible,
	requireShiftWorkSeoPage,
	validateShiftWorkSeoRegistry,
} from '@/lib/shift-work/seo'
import { getShiftPreset } from '@/lib/shift-work/domain/presets/catalog'
import { defaultWeekStartForLocale } from '@/lib/shift-work/i18n/week-start'

describe('Phase 6D page matrix', () => {
	it('selects 17 genuinely useful pt-BR pages without FIFO/long-swing cluster', () => {
		expect(PT_BR_PHASE_6D_PAGE_IDS).toHaveLength(17)
		expect(PT_BR_PHASE_6D_PAGE_IDS).toContain('SW-001')
		expect(PT_BR_PHASE_6D_PAGE_IDS).toContain('SW-DAYS-OFF-TOGETHER')
		expect(PT_BR_PHASE_6D_PAGE_IDS).not.toContain('SW-FIFO-HUB')
		expect(PT_BR_PHASE_6D_EXCLUSIONS.map((e) => e.pageId)).toContain(
			'SW-FIFO-HUB',
		)
	})

	it('maps justified localized pathnames and middleware rewrites', () => {
		expect(PT_BR_LOCALE_ROUTES['SW-002']).toBe('/shift-work/calendario')
		expect(PT_BR_PATH_REWRITES.some((r) => r.from === '/shift-work/calendario')).toBe(
			true,
		)
		const page = requireShiftWorkSeoPage('SW-002')
		expect(resolveShiftWorkPathname(page, 'pt-BR')).toBe(
			'/shift-work/calendario',
		)
		expect(resolveShiftWorkLocalePath(page, 'pt-BR')).toBe(
			'/pt-BR/shift-work/calendario',
		)
	})
})

describe('Phase 6D dictionary completeness', () => {
	it('pt-BR UI dictionary matches English leaf keys', () => {
		const issues = diffDictionaryKeys(
			enUi as Record<string, unknown>,
			ptUi as Record<string, unknown>,
		)
		expect(issues).toEqual([])
		expect(
			unwrapShiftWorkUiDictionary({
				'shift-work': { ui: ptUi },
			}),
		).toEqual(ptUi)
	})

	it('pt-BR SEO dictionary matches English leaf keys', () => {
		expect(
			diffDictionaryKeys(
				enSeo as Record<string, unknown>,
				ptSeo as Record<string, unknown>,
			),
		).toEqual([])
	})
})

describe('Phase 6D routing and SEO', () => {
	it('registry validates with reciprocal EN↔pt-BR on matrix pages only', () => {
		expect(validateShiftWorkSeoRegistry()).toEqual([])
		for (const id of PT_BR_PHASE_6D_PAGE_IDS) {
			expect(resolveShiftWorkPageLocale(id, 'pt-BR')).toBe('pt-BR')
			const page = requireShiftWorkSeoPage(id)
			expect(page.availableLocales).toContain('en')
			expect(page.availableLocales).toContain('pt-BR')
			const languages = buildShiftWorkLanguageAlternates(page)
			expect(languages?.en).toBeTruthy()
			expect(languages?.['pt-BR']).toBeTruthy()
			expect(languages?.['x-default']).toBe(languages?.en)
		}
		expect(resolveShiftWorkPageLocale('SW-FIFO-HUB', 'pt-BR')).toBeNull()
		expect(resolveShiftWorkPageLocale('SW-SCH-14-14', 'pt-BR')).toBeNull()
		// Shared hub is also published in German after Phase 6E.
		expect(resolveShiftWorkPageLocale('SW-001', 'de')).toBe('de')
	})

	it('language switch preserves equivalent paths when available', () => {
		expect(
			resolveShiftWorkLanguageSwitchHref(
				'/shift-work/calendar',
				'en',
				'pt-BR',
			),
		).toBe('/pt-BR/shift-work/calendario')
		expect(
			resolveShiftWorkLanguageSwitchHref(
				'/pt-BR/shift-work/calendario',
				'pt-BR',
				'en',
			),
		).toBe('/shift-work/calendar')
		// FIFO is EN-only — switching from FIFO lands on pt-BR hub.
		expect(
			resolveShiftWorkLanguageSwitchHref('/shift-work/fifo', 'en', 'pt-BR'),
		).toBe('/pt-BR/shift-work')
	})

	it('keeps pt-BR matrix pages release-approved and indexable', () => {
		for (const id of PT_BR_PHASE_6D_PAGE_IDS) {
			const page = requireShiftWorkSeoPage(id)
			expect(page.releaseStatus).toBe('release-approved')
			expect(isShiftWorkIndexable(page)).toBe(true)
			expect(isShiftWorkSitemapEligible(page)).toBe(true)
			const metadata = buildShiftWorkMetadataById('pt-BR', page.id)
			expect(metadata.robots).toEqual({ index: true, follow: true })
		}
	})
})

describe('Phase 6D national pattern validation posture', () => {
	it('does not silently unblock BR-named national presets', () => {
		expect(getShiftPreset('12x36')).toBeUndefined()
		expect(getShiftPreset('6x1')).toBeUndefined()
		// Verified international 5-on-2-off remains releasable; not a BR national pack.
		const fiveTwo = getShiftPreset('5-on-2-off')
		expect(fiveTwo?.releaseEligibility).toBe('releasable')
		expect(defaultWeekStartForLocale('pt-BR')).toBe(1)
	})
})
