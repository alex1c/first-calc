/**
 * Phase W4 Morse SEO registry, metadata, engine tables, and sitemap gate.
 */

import { describe, expect, it } from 'vitest'
import { buildSitemapEntries } from '@/app/sitemap'
import {
	buildMorseLanguageAlternates,
	buildMorseMetadataById,
	isMorseIndexable,
	listLatinMorseRows,
	listMorseCollisionRows,
	listRussianMorseRows,
	listSitemapEligibleMorsePages,
	MORSE_INDEXNOW_REQUIREMENTS,
	MORSE_SEO_PAGES,
	morseSosExamplePattern,
	requireMorseSeoPage,
} from '@/lib/morse-code/seo'
import { generateMorsePageMetadata } from '@/lib/morse-code/metadata'
import { listApprovedShiftWorkCanonicalUrls } from '@/lib/seo/indexnow'
import enSeo from '@/locales/en/morse-code/seo.json'
import ruSeo from '@/locales/ru/morse-code/seo.json'

describe('Morse W4 SEO registry', () => {
	it('registers the four reserved pages as implemented EN/RU only', () => {
		expect(MORSE_SEO_PAGES.map((page) => page.id)).toEqual([
			'MC-HUB',
			'MC-TR',
			'MC-AB',
			'MC-AU',
		])
		for (const page of MORSE_SEO_PAGES) {
			expect(page.releaseStatus).toBe('implemented')
			expect(page.availableLocales).toEqual(['en', 'ru'])
			expect(page.plannedLocales).toContain('de')
			expect(page.plannedLocales).toContain('id')
			expect(isMorseIndexable(page)).toBe(false)
		}
		expect(listSitemapEligibleMorsePages()).toEqual([])
		expect(MORSE_INDEXNOW_REQUIREMENTS.productionIntegrationAuthorized).toBe(
			false,
		)
	})

	it('builds self-canonical noindex metadata with reciprocal EN/RU hreflang', () => {
		const hub = buildMorseMetadataById('en', 'MC-HUB')
		expect(hub.title).toBe('Morse Code Tools | First Calc')
		expect(hub.alternates?.canonical).toBe('https://first-calc.com/morse-code')
		expect(hub.robots).toEqual({ index: false, follow: false })
		expect(hub.alternates?.languages).toMatchObject({
			en: 'https://first-calc.com/morse-code',
			ru: 'https://first-calc.com/ru/morse-code',
			'x-default': 'https://first-calc.com/morse-code',
		})
		expect(hub.alternates?.languages).not.toHaveProperty('de')
		expect(hub.alternates?.languages).not.toHaveProperty('es')

		const ruTranslator = buildMorseMetadataById('ru', 'MC-TR')
		expect(ruTranslator.alternates?.canonical).toBe(
			'https://first-calc.com/ru/morse-code/translator',
		)
		expect(String(ruTranslator.title)).toContain('Переводчик')
	})

	it('keeps unavailable locales noindex and without Morse URLs', async () => {
		const metadata = await generateMorsePageMetadata('hub', 'de')
		expect(metadata.robots).toEqual({ index: false, follow: false })
		expect(metadata.alternates).toBeUndefined()
	})

	it('uses catalog patterns and verified SOS encoding', () => {
		expect(morseSosExamplePattern()).toBe('... --- ...')
		expect(listLatinMorseRows().find((row) => row.character === 'A')?.pattern).toBe(
			'.-',
		)
		expect(
			listRussianMorseRows().find((row) => row.character === 'Ь')?.pattern,
		).toBe('-..-')
		expect(
			listMorseCollisionRows().some(
				(row) => row.pattern === '-..-' && row.latin === 'X' && row.ru === 'Ь',
			),
		).toBe(true)
	})

	it('ships genuine EN/RU SEO copy without English fallback masquerading', () => {
		expect(enSeo.hub.title).not.toBe(ruSeo.hub.title)
		expect(ruSeo.translator.title).toMatch(/[А-Яа-яЁё]/)
		expect(ruSeo.audio.definition).toMatch(/[А-Яа-яЁё]/)
		expect(enSeo.alphabet.faq).toHaveLength(3)
		expect(ruSeo.alphabet.faq).toHaveLength(3)
	})

	it('keeps Morse URLs out of the sitemap and IndexNow set', async () => {
		const entries = await buildSitemapEntries()
		expect(
			entries.some((entry) => entry.url.includes('/morse-code')),
		).toBe(false)
		expect(
			listApprovedShiftWorkCanonicalUrls().some((url) =>
				url.includes('/morse-code'),
			),
		).toBe(false)
	})

	it('hreflang helper never invents planned W4.1 locales', () => {
		const languages = buildMorseLanguageAlternates(
			requireMorseSeoPage('MC-AU'),
		)
		expect(Object.keys(languages ?? {}).sort()).toEqual([
			'en',
			'ru',
			'x-default',
		])
		expect(languages?.en).toBe(
			'https://first-calc.com/morse-code/audio-generator',
		)
	})
})
