/**
 * Phase 8C.1 — market-locale Home crumbs must not target nonexistent roots.
 */

import { describe, expect, it } from 'vitest'
import {
	getShiftWorkBreadcrumbs,
	resolveShiftWorkHomeBreadcrumbHref,
	listShiftWorkPagesByReleaseStatus,
} from '@/lib/shift-work/seo'
import { resolveShiftWorkLocalePath } from '@/lib/shift-work/i18n/routes'
import type { RoutingLocale } from '@/lib/i18n'

const MARKET: RoutingLocale[] = ['pt-BR', 'de']

describe('Phase 8C.1 Shift Work home breadcrumbs', () => {
	it('market locales resolve Home to the English site root', () => {
		expect(resolveShiftWorkHomeBreadcrumbHref('pt-BR')).toBe('/')
		expect(resolveShiftWorkHomeBreadcrumbHref('de')).toBe('/')
		expect(resolveShiftWorkHomeBreadcrumbHref('en')).toBe('/')
		expect(resolveShiftWorkHomeBreadcrumbHref('ru')).toBe('/ru')
	})

	it('covers all 59 implemented page-locale combinations without locale-root Homes', () => {
		const implemented = listShiftWorkPagesByReleaseStatus('implemented')
		let combinations = 0
		for (const page of implemented) {
			for (const locale of page.availableLocales) {
				combinations += 1
				const crumbs = getShiftWorkBreadcrumbs(locale, page.id)
				const home = crumbs[0]
				expect(home).toBeTruthy()
				expect(home!.href).not.toBe('/de')
				expect(home!.href).not.toBe('/pt-BR')
				expect(home!.href).not.toMatch(/^\/de\/?$/)
				expect(home!.href).not.toMatch(/^\/pt-BR\/?$/)

				if (MARKET.includes(locale)) {
					expect(home!.href).toBe('/')
					expect(home!.label.length).toBeGreaterThan(0)
				}

				// Every crumb after Home must stay on an implemented locale path.
				for (let i = 1; i < crumbs.length; i += 1) {
					const crumb = crumbs[i]!
					expect(crumb.href.startsWith('http')).toBe(false)
					expect(crumb.href.includes('am-i-working')).toBe(false)
				}
			}
		}
		expect(combinations).toBe(59)
	})

	it('visible trail destinations match resolveShiftWorkLocalePath for page nodes', () => {
		for (const page of listShiftWorkPagesByReleaseStatus('implemented')) {
			for (const locale of page.availableLocales) {
				const crumbs = getShiftWorkBreadcrumbs(locale, page.id)
				const leaf = crumbs.at(-1)
				expect(leaf?.href).toBe(resolveShiftWorkLocalePath(page, locale))
			}
		}
	})
})
