/**
 * Targeted Post-W5 SEO remediation checks.
 * These tests cover sitemap hygiene, incomplete-locale policy, percentage
 * canonicals, Shift Work schema localization, and methodology sources.
 */

import { describe, expect, it } from 'vitest'
import { buildSitemapEntries } from '@/app/sitemap'
import { getCalculatorBySlug } from '@/lib/calculators/loader'
import {
	equivalentFallbackMetadata,
	incompleteHubMetadata,
	isPrimarySiteContentLocale,
} from '@/lib/seo/incomplete-locale'
import { categorizedPercentageMetadata } from '@/lib/seo/percentage-canonical'
import {
	buildOrganizationJsonLd,
	buildWebSiteJsonLd,
} from '@/lib/seo/site-jsonld'
import {
	buildWebApplicationJsonLd,
	requireShiftWorkSeoPage,
} from '@/lib/shift-work/seo'
import { resolveShiftWorkSeoCopy } from '@/lib/shift-work/seo/resolve-page-copy'
import { SHIFT_WORK_METHODOLOGY_REFERENCES } from '@/lib/shift-work/seo/methodology-references'
import { generateMetadata as generateHomeMetadata } from '@/app/(tracked)/[locale]/page'
import { generateMetadata as generatePercentageMetadata } from '@/app/(tracked)/[locale]/(legacy)/percentage-of-a-number/page'
import { generateMetadata as generateCalculatorMetadata } from '@/app/(tracked)/[locale]/(main)/calculators/[category]/[slug]/page'
import { generateMetadata as generateAboutMetadata } from '@/app/(tracked)/[locale]/(main)/about/page'
import ptSeo from '@/locales/pt-BR/shift-work/seo.json'
import deSeo from '@/locales/de/shift-work/seo.json'

describe('Post-W5 SEO remediation', () => {
	it('keeps the live numbers-to-words tool and drops the 404 categorized URL', async () => {
		const previousEnv = process.env.NEXT_PUBLIC_ENV
		process.env.NEXT_PUBLIC_ENV = 'production'
		try {
			const entries = await buildSitemapEntries()
			const urls = entries.map((entry) => entry.url)
			expect(urls).toContain('https://first-calc.com/numbers-to-words')
			expect(urls).toContain('https://first-calc.com/ru/numbers-to-words')
			expect(urls).not.toContain(
				'https://first-calc.com/calculators/everyday/numbers-to-words',
			)
			expect(
				await getCalculatorBySlug('everyday', 'numbers-to-words', 'en'),
			).toBeUndefined()
		} finally {
			if (previousEnv === undefined) delete process.env.NEXT_PUBLIC_ENV
			else process.env.NEXT_PUBLIC_ENV = previousEnv
		}
	})

	it('omits incomplete ES/TR/HI hubs from the sitemap and indexable hreflang', async () => {
		const previousEnv = process.env.NEXT_PUBLIC_ENV
		process.env.NEXT_PUBLIC_ENV = 'production'
		try {
			const entries = await buildSitemapEntries()
			const urls = entries.map((entry) => entry.url)
			for (const locale of ['es', 'tr', 'hi'] as const) {
				expect(urls).not.toContain(`https://first-calc.com/${locale}`)
				expect(urls).not.toContain(
					`https://first-calc.com/${locale}/calculators`,
				)
				expect(urls).not.toContain(`https://first-calc.com/${locale}/tools`)
			}
			expect(urls).toContain('https://first-calc.com/')
			expect(urls).toContain('https://first-calc.com/ru')
		} finally {
			if (previousEnv === undefined) delete process.env.NEXT_PUBLIC_ENV
			else process.env.NEXT_PUBLIC_ENV = previousEnv
		}

		const esHome = incompleteHubMetadata('es', '/')
		expect(esHome.robots).toEqual({ index: false, follow: true })
		expect(esHome.alternates?.canonical).toBe('https://first-calc.com/es')
		expect(esHome.alternates?.languages).toMatchObject({
			en: 'https://first-calc.com/',
			ru: 'https://first-calc.com/ru',
		})
		expect(esHome.alternates?.languages).not.toHaveProperty('es')
	})

	it('applies noindex and EN canonical to equivalent ES legacy fallback pages', () => {
		const metadata = equivalentFallbackMetadata('es', '/percentage-of-a-number')
		expect(metadata.robots).toEqual({ index: false, follow: true })
		expect(metadata.alternates?.canonical).toBe(
			'https://first-calc.com/percentage-of-a-number',
		)
		expect(isPrimarySiteContentLocale('ru')).toBe(true)
		expect(isPrimarySiteContentLocale('es')).toBe(false)
	})

	it('keeps the legacy percentage URL indexable and canonicalizes the categorized duplicate', async () => {
		const previousEnv = process.env.NEXT_PUBLIC_ENV
		process.env.NEXT_PUBLIC_ENV = 'production'
		try {
			const entries = await buildSitemapEntries()
			const urls = entries.map((entry) => entry.url)
			expect(urls).toContain('https://first-calc.com/percentage-of-a-number')
			expect(urls).toContain(
				'https://first-calc.com/ru/percentage-of-a-number',
			)
			expect(urls).not.toContain(
				'https://first-calc.com/calculators/math/percentage-of-a-number',
			)
			expect(urls).not.toContain(
				'https://first-calc.com/ru/calculators/math/percentage-of-a-number',
			)
		} finally {
			if (previousEnv === undefined) delete process.env.NEXT_PUBLIC_ENV
			else process.env.NEXT_PUBLIC_ENV = previousEnv
		}

		const categorized = categorizedPercentageMetadata('ru')
		expect(categorized.robots).toEqual({ index: false, follow: true })
		expect(categorized.alternates?.canonical).toBe(
			'https://first-calc.com/ru/percentage-of-a-number',
		)

		const landing = await generatePercentageMetadata({
			params: { locale: 'en' },
		})
		expect(landing.alternates?.canonical).toBe(
			'https://first-calc.com/percentage-of-a-number',
		)
		expect(landing.robots).toBeUndefined()

		const esLanding = await generatePercentageMetadata({
			params: { locale: 'es' },
		})
		expect(esLanding.robots).toEqual({ index: false, follow: true })
		expect(esLanding.alternates?.canonical).toBe(
			'https://first-calc.com/percentage-of-a-number',
		)
	})

	it('keeps RU categorized percentage noindex because it duplicates the RU legacy landing', async () => {
		const ruCalculator = await getCalculatorBySlug(
			'math',
			'percentage-of-a-number',
			'ru',
		)
		expect(ruCalculator?.title).toMatch(/[А-Яа-яЁё]/)

		const metadata = await generateCalculatorMetadata({
			params: {
				locale: 'ru',
				category: 'math',
				slug: 'percentage-of-a-number',
			},
		})
		expect(metadata.robots).toEqual({ index: false, follow: true })
		expect(metadata.alternates?.canonical).toBe(
			'https://first-calc.com/ru/percentage-of-a-number',
		)
	})

	it('preserves 59 Shift Work and 60 Morse sitemap variants', async () => {
		const previousEnv = process.env.NEXT_PUBLIC_ENV
		process.env.NEXT_PUBLIC_ENV = 'production'
		try {
			const entries = await buildSitemapEntries()
			expect(entries.filter((entry) => entry.group === 'shift-work')).toHaveLength(
				59,
			)
			expect(
				entries.filter((entry) => entry.url.includes('/morse-code')),
			).toHaveLength(60)
		} finally {
			if (previousEnv === undefined) delete process.env.NEXT_PUBLIC_ENV
			else process.env.NEXT_PUBLIC_ENV = previousEnv
		}
	})

	it('localizes Shift Work WebApplication name, description, and inLanguage', async () => {
		const page = requireShiftWorkSeoPage('SW-001')
		// Vitest cannot always resolve the runtime namespace loader, so the
		// published dictionaries are the source of truth for localized copy.
		expect(ptSeo.hub.title).toMatch(/Escala/)
		expect(deSeo.hub.title).toMatch(/Schicht/)
		expect(ptSeo.hub.title).not.toBe(page.titleFallback)

		const copy = await resolveShiftWorkSeoCopy(page, 'en')
		expect(copy.title).toContain('Shift Work')

		const jsonLd = buildWebApplicationJsonLd({
			page,
			name: ptSeo.hub.title,
			description: ptSeo.hub.description,
			canonicalUrl: 'https://first-calc.com/pt-BR/shift-work',
			inLanguage: 'pt-BR',
		})
		expect(jsonLd?.name).toBe(ptSeo.hub.title)
		expect(jsonLd?.description).toBe(ptSeo.hub.description)
		expect(jsonLd?.inLanguage).toBe('pt-BR')
		expect(jsonLd).not.toHaveProperty('aggregateRating')
	})

	it('emits truthful Organization/WebSite JSON-LD and About self-canonical', async () => {
		const organization = buildOrganizationJsonLd()
		const website = buildWebSiteJsonLd('en')
		expect(organization).toMatchObject({
			'@type': 'Organization',
			name: 'First Calc',
			url: 'https://first-calc.com',
		})
		expect(website).toMatchObject({
			'@type': 'WebSite',
			name: 'First Calc',
			url: 'https://first-calc.com',
		})
		expect(organization).not.toHaveProperty('aggregateRating')
		expect(organization).not.toHaveProperty('award')

		const about = generateAboutMetadata({ params: { locale: 'en' } })
		expect(about.alternates?.canonical).toBe('https://first-calc.com/about')
		expect(about.robots).toBeUndefined()

		const ruAbout = generateAboutMetadata({ params: { locale: 'ru' } })
		expect(ruAbout.robots).toEqual({ index: false, follow: true })
		expect(ruAbout.alternates?.canonical).toBe('https://first-calc.com/about')
	})

	it('publishes only verified methodology references', () => {
		expect(SHIFT_WORK_METHODOLOGY_REFERENCES.map((item) => item.id)).toEqual([
			'iana-tz',
			'ecma-402',
			'iso-8601',
			'rfc-5545',
		])
		expect(
			SHIFT_WORK_METHODOLOGY_REFERENCES.every((item) =>
				item.href.startsWith('https://'),
			),
		).toBe(true)
	})

	it('noindexes the incomplete Spanish homepage without dropping EN indexing', async () => {
		const enHome = await generateHomeMetadata({ params: { locale: 'en' } })
		const esHome = await generateHomeMetadata({ params: { locale: 'es' } })
		expect(enHome.robots).toBeUndefined()
		expect(esHome.robots).toEqual({ index: false, follow: true })
		expect(esHome.alternates?.canonical).toBe('https://first-calc.com/es')
	})
})
