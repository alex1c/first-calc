/**
 * Phase W4.1 Morse localization quality gate.
 * Shipped dictionaries must match English keys and must not copy English copy.
 */

import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
	isRoutingLocale,
	morseMarketLocales,
	routingLocales,
	siteLocales,
} from '@/lib/i18n'
import { languageAlternates } from '@/lib/site-url'
import {
	isMorseUiLocale,
	MORSE_UI_LOCALES,
	morseHomeBreadcrumbHref,
	morseLocalePath,
} from '@/lib/morse-code/paths'
import { defaultAlphabetForUiLocale } from '@/lib/morse-code/convert'
import enUi from '@/locales/en/morse-code/ui.json'
import enSeo from '@/locales/en/morse-code/seo.json'

function leafKeys (value: unknown, prefix = ''): string[] {
	if (Array.isArray(value)) {
		return value.flatMap((item, index) =>
			leafKeys(item, `${prefix}[${index}]`),
		)
	}
	if (value && typeof value === 'object') {
		return Object.entries(value as Record<string, unknown>).flatMap(
			([key, child]) => leafKeys(child, prefix ? `${prefix}.${key}` : key),
		)
	}
	return prefix ? [prefix] : []
}

function loadLocaleJson (locale: string, file: 'ui' | 'seo') {
	const raw = readFileSync(
		join(process.cwd(), 'locales', locale, 'morse-code', `${file}.json`),
		'utf8',
	)
	return JSON.parse(raw) as Record<string, unknown>
}

describe('Morse W4.1 localization', () => {
	it('routes Morse market locales without expanding site chrome', () => {
		expect(morseMarketLocales).toEqual(['fr', 'it', 'pl', 'id'])
		for (const locale of morseMarketLocales) {
			expect(routingLocales).toContain(locale)
			expect(siteLocales).not.toContain(locale)
			expect(isRoutingLocale(locale)).toBe(true)
		}
	})

	it('keeps unpublished Morse locales off the shipped UI list', () => {
		expect(isMorseUiLocale('en')).toBe(true)
		expect(isMorseUiLocale('de')).toBe(true)
		expect(isMorseUiLocale('es')).toBe(true)
		expect(isMorseUiLocale('pt-BR')).toBe(true)
		expect(isMorseUiLocale('fr')).toBe(true)
		expect(isMorseUiLocale('it')).toBe(true)
		expect(isMorseUiLocale('pl')).toBe(true)
		expect(isMorseUiLocale('tr')).toBe(true)
		expect(isMorseUiLocale('id')).toBe(true)
		expect(isMorseUiLocale('hi')).toBe(false)
		expect(MORSE_UI_LOCALES).toHaveLength(10)
	})

	it('does not advertise Morse-only locales on the default homepage hreflang', () => {
		const languages = languageAlternates('/')
		expect(languages).not.toHaveProperty('fr')
		expect(languages).not.toHaveProperty('it')
		expect(languages).not.toHaveProperty('pl')
		expect(languages).not.toHaveProperty('id')
		expect(languages).not.toHaveProperty('de')
		expect(languages).not.toHaveProperty('pt-BR')
	})

	it('keeps LATIN/RU alphabet defaults independent of most UI locales', () => {
		expect(defaultAlphabetForUiLocale('ru')).toBe('RU')
		expect(defaultAlphabetForUiLocale('en')).toBe('LATIN')
		expect(defaultAlphabetForUiLocale('de')).toBe('LATIN')
		expect(defaultAlphabetForUiLocale('pt-BR')).toBe('LATIN')
	})

	it('points market-locale home crumbs at the English site root', () => {
		expect(morseHomeBreadcrumbHref('en')).toBe('/')
		expect(morseHomeBreadcrumbHref('ru')).toBe('/ru')
		expect(morseHomeBreadcrumbHref('es')).toBe('/es')
		expect(morseHomeBreadcrumbHref('de')).toBe('/')
		expect(morseHomeBreadcrumbHref('pt-BR')).toBe('/')
		expect(morseHomeBreadcrumbHref('fr')).toBe('/')
		expect(morseLocalePath('fr', 'hub')).toBe('/fr/morse-code')
		expect(morseLocalePath('de', 'hub')).toBe('/de/morse-code')
		expect(morseLocalePath('pt-BR', 'translator')).toBe(
			'/pt-BR/morse-code/translator',
		)
	})

	it('ships genuine dictionaries for every currently published Morse locale', () => {
		const enUiKeys = leafKeys(enUi).sort()
		const enSeoKeys = leafKeys(enSeo).sort()

		for (const locale of MORSE_UI_LOCALES) {
			const ui = loadLocaleJson(locale, 'ui')
			const seo = loadLocaleJson(locale, 'seo')
			expect(leafKeys(ui).sort()).toEqual(enUiKeys)
			expect(leafKeys(seo).sort()).toEqual(enSeoKeys)
			if (locale === 'en') continue
			expect((ui as { hub: { h1: string } }).hub.h1).not.toBe(enUi.hub.h1)
			expect((seo as { hub: { title: string } }).hub.title).not.toBe(
				enSeo.hub.title,
			)
			expect((seo as { hub: { definition: string } }).hub.definition).not.toBe(
				enSeo.hub.definition,
			)
		}
	})
})
