/**
 * Phase W4 Morse SEO registry, metadata, engine tables, and sitemap gate.
 * W4.1 expands available locales as genuine dictionaries ship.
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
import { MORSE_UI_LOCALES } from '@/lib/morse-code/paths'
import { listApprovedShiftWorkCanonicalUrls } from '@/lib/seo/indexnow'
import enSeo from '@/locales/en/morse-code/seo.json'
import ruSeo from '@/locales/ru/morse-code/seo.json'

describe('Morse W4 SEO registry', () => {
	it('registers all shipped Morse pages as release-approved and indexable', () => {
		expect(MORSE_SEO_PAGES.map((page) => page.id)).toEqual([
			'MC-HUB',
			'MC-TR',
			'MC-AB',
			'MC-AU',
			'MC-TRN',
			'MC-PR',
			'MC-KOCH',
			'MC-FARN',
		])
		for (const page of MORSE_SEO_PAGES) {
			expect(page.releaseStatus).toBe('release-approved')
			expect(page.availableLocales).toEqual([...MORSE_UI_LOCALES])
			expect(isMorseIndexable(page)).toBe(true)
		}
		expect(listSitemapEligibleMorsePages()).toHaveLength(8)
		expect(MORSE_INDEXNOW_REQUIREMENTS.productionIntegrationAuthorized).toBe(
			true,
		)
	})

	it('builds self-canonical indexable metadata with reciprocal shipped hreflang', () => {
		const hub = buildMorseMetadataById('en', 'MC-HUB')
		expect(hub.title).toBe('Morse Code Tools | First Calc')
		expect(hub.alternates?.canonical).toBe('https://first-calc.com/morse-code')
		expect(hub.robots).toEqual({ index: true, follow: true })
		expect(hub.alternates?.languages).toMatchObject({
			en: 'https://first-calc.com/morse-code',
			ru: 'https://first-calc.com/ru/morse-code',
			'x-default': 'https://first-calc.com/morse-code',
		})
		for (const locale of MORSE_UI_LOCALES) {
			expect(hub.alternates?.languages).toHaveProperty(locale)
		}
		expect(hub.alternates?.languages).toHaveProperty('fr')
		expect(hub.alternates?.languages).toHaveProperty('tr')
		expect(hub.alternates?.languages).toHaveProperty('id')
		expect(Object.keys(hub.alternates?.languages ?? {})).toHaveLength(11)

		const ruTranslator = buildMorseMetadataById('ru', 'MC-TR')
		expect(ruTranslator.alternates?.canonical).toBe(
			'https://first-calc.com/ru/morse-code/translator',
		)
		expect(String(ruTranslator.title)).toContain('Переводчик')
	})

	it('keeps unpublished locales noindex and without Morse URLs', async () => {
		const metadata = await generateMorsePageMetadata('hub', 'hi')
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

	it('includes exactly 80 Morse URLs in the sitemap after W7 release', async () => {
		const entries = await buildSitemapEntries()
		const morseUrls = entries
			.map((entry) => entry.url)
			.filter((url) => url.includes('/morse-code'))
		expect(morseUrls).toHaveLength(80)
		expect(morseUrls).toContain('https://first-calc.com/morse-code')
		expect(morseUrls).toContain(
			'https://first-calc.com/pt-BR/morse-code/translator',
		)
		expect(morseUrls).toContain(
			'https://first-calc.com/id/morse-code/audio-generator',
		)
		expect(morseUrls).toContain('https://first-calc.com/morse-code/trainer')
		expect(morseUrls).toContain(
			'https://first-calc.com/id/morse-code/practice',
		)
		expect(morseUrls).toContain(
			'https://first-calc.com/morse-code/koch-trainer',
		)
		expect(morseUrls).toContain(
			'https://first-calc.com/id/morse-code/farnsworth-trainer',
		)
		expect(morseUrls.some((url) => url.includes('/hi/morse-code'))).toBe(
			false,
		)
		expect(
			listApprovedShiftWorkCanonicalUrls().some((url) =>
				url.includes('/morse-code'),
			),
		).toBe(false)
	})

	it('hreflang helper lists only shipped Morse locales', () => {
		const languages = buildMorseLanguageAlternates(
			requireMorseSeoPage('MC-AU'),
		)
		expect(Object.keys(languages ?? {}).sort()).toEqual(
			[...MORSE_UI_LOCALES, 'x-default'].sort(),
		)
		expect(languages?.en).toBe(
			'https://first-calc.com/morse-code/audio-generator',
		)
	})
})
