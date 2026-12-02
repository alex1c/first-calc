/**
 * Phase 6B — international localization architecture tests.
 * Fixtures only — does not publish incomplete pt-BR/de pages.
 */

import { readFileSync, existsSync } from 'fs'
import path from 'path'
import { describe, expect, it } from 'vitest'
import {
	isRoutingLocale,
	isSiteLocale,
	isShiftWorkMarketLocale,
	siteLocales,
	shiftWorkMarketLocales,
	routingLocales,
	locales,
} from '@/lib/i18n'
import { languageAlternates, localePath, localeUrl } from '@/lib/site-url'
import {
	SHIFT_WORK_LOCALES,
	applyLocaleChangeToWeekStartPreference,
	checkPageUiCompleteness,
	defaultWeekStartForLocale,
	diffDictionaryKeys,
	explicitWeekStartPreference,
	formatCivilDate,
	formatHours,
	formatNumber,
	formatWeekdayNames,
	isPageUiCompleteForLocale,
	isShiftWorkPageRecordAvailableInLocale,
	listMissingUiSections,
	resolveShiftWorkExportCopy,
	resolveShiftWorkPageLocale,
	resolveShiftWorkPathname,
	resolveWeekStartForNewSchedule,
	unwrapShiftWorkUiDictionary,
} from '@/lib/shift-work/i18n'
import {
	WORKSPACE_STORAGE_KEY,
} from '@/lib/shift-work/persistence/constants'
import { parsePersistedWorkspace } from '@/lib/shift-work/persistence/validate-workspace'
import {
	buildShiftWorkLanguageAlternates,
	buildShiftWorkPageMetadata,
	listShiftWorkSeoPages,
	requireShiftWorkSeoPage,
	validateShiftWorkSeoRegistry,
} from '@/lib/shift-work/seo'
import { buildExportModel } from '@/lib/shift-work/export/model'
import { createIncrementalIdFactory } from '@/lib/shift-work/domain/boundaries'
import { createScheduleFromPreset } from '@/lib/shift-work/domain/schedule-factory'
import enUi from '@/locales/en/shift-work/ui.json'
import ptPartial from '../../fixtures/shift-work/i18n/pt-BR-ui-partial.json'
import dePartial from '../../fixtures/shift-work/i18n/de-ui-partial.json'

describe('Phase 6B locale routing architecture', () => {
	it('keeps English URLs without /en and prefixes market locales', () => {
		expect(localePath('en', '/shift-work/calendar')).toBe(
			'/shift-work/calendar',
		)
		expect(localePath('pt-BR', '/shift-work/calendar')).toBe(
			'/pt-BR/shift-work/calendar',
		)
		expect(localePath('de', '/shift-work/calendar')).toBe(
			'/de/shift-work/calendar',
		)
		expect(localeUrl('en', '/shift-work')).toContain('https://')
		expect(localeUrl('en', '/shift-work')).not.toContain('/en/')
	})

	it('adds pt-BR and de as routable market locales without expanding site chrome', () => {
		expect(routingLocales).toContain('pt-BR')
		expect(routingLocales).toContain('de')
		expect(locales).not.toContain('pt-BR')
		expect(isShiftWorkMarketLocale('pt-BR')).toBe(true)
		expect(isShiftWorkMarketLocale('de')).toBe(true)
		expect(siteLocales).not.toContain('pt-BR')
		expect(siteLocales).not.toContain('de')
		expect(isSiteLocale('ru')).toBe(true)
		expect(isRoutingLocale('pt-BR')).toBe(true)
		expect(SHIFT_WORK_LOCALES).toEqual(['en', 'pt-BR', 'de'])
		expect(shiftWorkMarketLocales).toEqual(['pt-BR', 'de'])
	})

	it('supports partial coverage — market matrices + EN-only FIFO; ru stays unavailable', () => {
		expect(resolveShiftWorkPageLocale('SW-002', 'en')).toBe('en')
		expect(resolveShiftWorkPageLocale('SW-002', 'pt-BR')).toBe('pt-BR')
		expect(resolveShiftWorkPageLocale('SW-002', 'de')).toBe('de')
		expect(resolveShiftWorkPageLocale('SW-FIFO-HUB', 'pt-BR')).toBeNull()
		expect(resolveShiftWorkPageLocale('SW-FIFO-HUB', 'de')).toBeNull()
		expect(resolveShiftWorkPageLocale('SW-002', 'ru')).toBeNull()
		expect(resolveShiftWorkPageLocale('SW-TOOL-AM-I-WORKING', 'en')).toBeNull()
	})

	it('resolves optional localeRoutes overrides under /shift-work', () => {
		const page = {
			route: '/shift-work/calendar',
			localeRoutes: {
				de: '/shift-work/schichtkalender',
			} as const,
		}
		expect(resolveShiftWorkPathname(page, 'en')).toBe('/shift-work/calendar')
		expect(resolveShiftWorkPathname(page, 'de')).toBe(
			'/shift-work/schichtkalender',
		)
	})
})

describe('Phase 6B dictionary completeness contracts', () => {
	it('English UI dictionary has all required sections', () => {
		expect(listMissingUiSections(enUi as Record<string, unknown>)).toEqual([])
	})

	it('flags incomplete pt-BR/de fixtures against English hub+a11y keys', () => {
		const issues = checkPageUiCompleteness({
			pageId: 'SW-001',
			referenceUi: enUi as Record<string, unknown>,
			candidateUi: ptPartial as Record<string, unknown>,
		})
		// Partial fixture covers hub+a11y leaves present in the fixture shape.
		expect(
			isPageUiCompleteForLocale({
				pageId: 'SW-001',
				referenceUi: enUi as Record<string, unknown>,
				candidateUi: ptPartial as Record<string, unknown>,
			}),
		).toBe(true)

		const calendarIssues = checkPageUiCompleteness({
			pageId: 'SW-002',
			referenceUi: enUi as Record<string, unknown>,
			candidateUi: dePartial as Record<string, unknown>,
		})
		expect(calendarIssues.length).toBeGreaterThan(0)
		expect(calendarIssues.some((i) => i.reason === 'missing')).toBe(true)
	})

	it('diffDictionaryKeys reports missing leaves', () => {
		const issues = diffDictionaryKeys(
			{ a: { b: 'x' } },
			{ a: {} },
		)
		expect(issues).toEqual([{ path: 'a.b', reason: 'missing' }])
	})

	it('unwraps loadNamespaces merge shape', () => {
		expect(
			unwrapShiftWorkUiDictionary({
				'shift-work': { ui: { hub: { title: 'T' } } },
			}),
		).toEqual({ hub: { title: 'T' } })
	})
})

describe('Phase 6B formatting and week-start', () => {
	it('formats civil dates and numbers per locale', () => {
		const en = formatCivilDate('2027-01-15', 'en')
		const de = formatCivilDate('2027-01-15', 'de')
		const pt = formatCivilDate('2027-01-15', 'pt-BR')
		expect(en).toMatch(/2027/)
		expect(de).toMatch(/2027/)
		expect(pt).toMatch(/2027/)
		expect(formatNumber(12.5, 'en')).toBe('12.5')
		expect(formatNumber(12.5, 'de')).toMatch(/12/)
		expect(formatHours(12.5, 'pt-BR')).toMatch(/12/)
	})

	it('orders weekday names by weekStart', () => {
		const sundayFirst = formatWeekdayNames('en', 0, 'short')
		const mondayFirst = formatWeekdayNames('en', 1, 'short')
		expect(sundayFirst).toHaveLength(7)
		expect(mondayFirst).toHaveLength(7)
		expect(sundayFirst[0]).not.toBe(mondayFirst[0])
	})

	it('uses locale week-start defaults without overwriting explicit preference', () => {
		expect(defaultWeekStartForLocale('en')).toBe(0)
		expect(defaultWeekStartForLocale('pt-BR')).toBe(1)
		expect(defaultWeekStartForLocale('de')).toBe(1)

		const explicit = explicitWeekStartPreference(0)
		expect(
			resolveWeekStartForNewSchedule({
				locale: 'de',
				preference: explicit,
			}),
		).toBe(0)

		expect(
			applyLocaleChangeToWeekStartPreference(explicit, 'de'),
		).toEqual(explicit)

		const localeDefault = applyLocaleChangeToWeekStartPreference(
			{ weekStart: 0, source: 'locale-default' },
			'de',
		)
		expect(localeDefault).toEqual({
			weekStart: 1,
			source: 'locale-default',
		})
	})
})

describe('Phase 6B SEO hreflang and metadata', () => {
	it('registry remains valid; Phase 6D/6E pages expose market locales, FIFO stays EN-only', () => {
		expect(validateShiftWorkSeoRegistry()).toEqual([])
		const calendar = requireShiftWorkSeoPage('SW-002')
		expect(calendar.availableLocales).toEqual(['en', 'pt-BR', 'de'])
		const fifo = requireShiftWorkSeoPage('SW-FIFO-HUB')
		expect(fifo.availableLocales).toEqual(['en'])
		const fortyEight = requireShiftWorkSeoPage('SW-SCH-48-96')
		expect(fortyEight.availableLocales).toEqual(['en', 'de'])
	})

	it('emits reciprocal alternates only for available locales with correct x-default', () => {
		const page = requireShiftWorkSeoPage('SW-002')
		const languages = buildShiftWorkLanguageAlternates(page)
		expect(Object.keys(languages || {}).sort()).toEqual([
			'de',
			'en',
			'pt-BR',
			'x-default',
		])
		expect(languages?.['x-default']).toBe(languages?.en)

		const nationalOnly = {
			...page,
			hreflangPolicy: 'national-only' as const,
			availableLocales: ['pt-BR', 'de'] as const,
			localeRoutes: {
				'pt-BR': '/shift-work/calendario',
				de: '/shift-work/schichtkalender',
			},
		}
		const national = buildShiftWorkLanguageAlternates(nationalOnly)
		expect(national?.en).toBeUndefined()
		expect(national?.['x-default']).toBeUndefined()
		expect(national?.['pt-BR']).toContain('/pt-BR/shift-work/calendario')
		expect(national?.de).toContain('/de/shift-work/schichtkalender')
	})

	it('self-canonical stays noindex for unreleased pages in every locale', () => {
		const meta = buildShiftWorkPageMetadata({
			locale: 'en',
			page: requireShiftWorkSeoPage('SW-001'),
		})
		expect(meta.robots).toEqual({ index: false, follow: false })
		expect(String(meta.alternates?.canonical)).toContain('/shift-work')
		expect(String(meta.alternates?.canonical)).not.toContain('/en/')
	})

	it('languageAlternates omits x-default when requested', () => {
		const languages = languageAlternates('/shift-work', ['pt-BR'], {
			xDefaultLocale: null,
			useBcp47Keys: true,
		})
		expect(languages['x-default']).toBeUndefined()
		expect(languages['pt-BR']).toContain('/pt-BR/shift-work')
	})

	it('availability helper respects releaseStatus and availableLocales', () => {
		expect(
			isShiftWorkPageRecordAvailableInLocale(
				{ availableLocales: ['en'], releaseStatus: 'implemented' },
				'en',
			),
		).toBe(true)
		expect(
			isShiftWorkPageRecordAvailableInLocale(
				{ availableLocales: ['en', 'de'], releaseStatus: 'candidate' },
				'de',
			),
		).toBe(false)
	})
})

describe('Phase 6B persistence compatibility', () => {
	it('keeps a single locale-independent storage key', () => {
		expect(WORKSPACE_STORAGE_KEY).toBe(
			'first-calc.shift-work.v1.workspace',
		)
	})

	it('accepts weekStart preferences without breaking older workspaces', () => {
		const base = {
			schemaVersion: 1 as const,
			scheduleId: 'sched_test_phase6b',
			config: {
				presetId: '2-on-2-off',
				anchorDate: '2027-01-01',
				cycleOffset: 0,
				startTime: '08:00',
				durationHours: 12,
				timezone: 'UTC',
			},
			customDraft: null,
			nurseTemplateId: null,
			fifoTemplateId: null,
			overrides: {},
			preferences: {},
		}
		const legacy = parsePersistedWorkspace(base)
		expect(legacy.ok).toBe(true)

		const withWeek = parsePersistedWorkspace({
			...base,
			preferences: {
				weekStart: 0,
				weekStartSource: 'explicit',
			},
		})
		expect(withWeek.ok).toBe(true)
		if (withWeek.ok) {
			expect(withWeek.workspace.preferences.weekStart).toBe(0)
			expect(withWeek.workspace.preferences.weekStartSource).toBe(
				'explicit',
			)
		}
	})
})

describe('Phase 6B export localization foundation', () => {
	it('builds locale-aware legend copy and public source URLs', () => {
		const schedule = createScheduleFromPreset({
			presetId: '2-on-2-off',
			anchorDate: '2027-01-01',
			timezone: 'UTC',
			idFactory: createIncrementalIdFactory('p6b'),
			clock: () => new Date('2026-06-15T12:00:00.000Z'),
		})
		const model = buildExportModel({
			schedule,
			period: { kind: 'month', year: 2027, month: 1 },
			sharePath: '/shift-work/calendar',
			locale: 'de',
		})
		expect(model.sourceUrl).toContain('/de/shift-work/calendar')
		expect(model.legend.occupied.length).toBeGreaterThan(0)

		const copy = resolveShiftWorkExportCopy('pt-BR', {
			'shift-work': {
				ui: {
					calendar: {
						occupied: 'Dia ocupado',
						fullyFree: 'Dia livre',
						carryIn: 'Continuação',
					},
				},
			},
		})
		expect(copy.legend.occupied).toBe('Dia ocupado')
		expect(copy.share.sourceLabel).toBe('Source')
	})

	it('self-hosted Noto Sans font file exists for PDF Unicode coverage', () => {
		const fontPath = path.join(
			process.cwd(),
			'public',
			'fonts',
			'NotoSans-Regular.ttf',
		)
		expect(existsSync(fontPath)).toBe(true)
		const bytes = readFileSync(fontPath)
		expect(bytes.byteLength).toBeGreaterThan(1000)
	})
})
