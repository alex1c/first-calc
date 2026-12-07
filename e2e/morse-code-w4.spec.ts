/**
 * Phase W4 Morse SEO/AEO/GEO: metadata, SSR explanations, noindex, sitemap.
 */

import { expect, test } from '@playwright/test'

async function assertPlatformVendorDefaults (
	page: import('@playwright/test').Page,
) {
	await expect(page.locator('html')).toHaveAttribute(
		'data-privacy-surface',
		'morse-code',
	)
	await expect(page.locator('html')).toHaveAttribute(
		'data-analytics-policy',
		/option-b|prior-opt-in/,
	)
	await expect(page.locator('#yandex-metrika')).toHaveCount(0)
	await expect(page.locator('script[src*="mc.yandex.ru"]')).toHaveCount(0)
	await expect(page.locator('script[src*="yandex.ru/ads"]')).toHaveCount(0)
}

test.describe('Morse Code W4', () => {
	test('EN hub has unique metadata, SSR content, and release indexing', async ({
		page,
	}) => {
		await page.goto('/morse-code')
		await expect(
			page.getByRole('heading', { level: 1, name: 'Morse Code Tools' }),
		).toBeVisible()
		await assertPlatformVendorDefaults(page)
		await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
			'content',
			/index,\s*follow/i,
		)
		await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
			'href',
			'https://first-calc.com/morse-code',
		)
		await expect(
			page.getByTestId('morse-app-promo-link-rustore'),
		).toHaveAttribute(
			'href',
			'https://www.rustore.ru/catalog/app/com.calculatorplatform.morsecodetrainer',
		)
		await expect(page.locator('a[href*="play.google.com"]')).toHaveCount(0)
		await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
			'href',
			'https://first-calc.com/morse-code',
		)
		await expect(page.locator('link[rel="alternate"][hreflang="ru"]')).toHaveAttribute(
			'href',
			'https://first-calc.com/ru/morse-code',
		)
		await expect(
			page.locator('link[rel="alternate"][hreflang="de"]'),
		).toHaveAttribute('href', 'https://first-calc.com/de/morse-code')
		await expect(
			page.locator('link[rel="alternate"][hreflang="fr"]'),
		).toHaveAttribute('href', 'https://first-calc.com/fr/morse-code')
		await expect(
			page.locator('link[rel="alternate"][hreflang="id"]'),
		).toHaveAttribute('href', 'https://first-calc.com/id/morse-code')
		await expect(
			page.locator('link[rel="alternate"][hreflang="tr"]'),
		).toHaveAttribute('href', 'https://first-calc.com/tr/morse-code')
		await expect(page.locator('[data-morse-ssr-content="MC-HUB"]')).toBeVisible()
		await expect(page.getByText('... --- ...')).toBeVisible()
		await expect(
			page.getByRole('heading', {
				level: 2,
				name: 'Frequently asked questions',
			}),
		).toBeVisible()
		const jsonLd = page.locator('script[type="application/ld+json"]')
		await expect(jsonLd).toHaveCount(3)
	})

	test('EN translator and alphabet expose engine tables', async ({ page }) => {
		await page.goto('/morse-code/translator')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Morse Code Translator',
			}),
		).toBeVisible()
		await expect(page.locator('[data-morse-ssr-content="MC-TR"]')).toContainText(
			'Latin / Russian pattern collisions',
		)
		await expect(page.locator('[data-morse-ssr-content="MC-TR"]')).toContainText(
			'-..-',
		)

		await page.goto('/morse-code/alphabet')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Morse Code Alphabet',
			}),
		).toBeVisible()
		const ssr = page.locator('[data-morse-ssr-content="MC-AB"]')
		await expect(ssr.getByRole('cell', { name: 'A', exact: true })).toBeVisible()
		await expect(ssr.getByRole('cell', { name: 'Ь', exact: true })).toBeVisible()
	})

	test('RU pages use genuine Russian SEO copy', async ({ page }) => {
		await page.goto('/ru/morse-code/audio-generator')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Генератор звука азбуки Морзе',
			}),
		).toBeVisible()
		await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
			'href',
			'https://first-calc.com/ru/morse-code/audio-generator',
		)
		await expect(
			page.locator('[data-morse-ssr-content="MC-AU"]'),
		).toContainText('Частые вопросы')
		await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
			'content',
			/index,\s*follow/i,
		)
	})

	test('DE hub is genuinely localized and unpublished locales stay closed', async ({
		page,
	}) => {
		await page.goto('/de/morse-code')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Morsecode-Werkzeuge',
			}),
		).toBeVisible()
		await expect(page.locator('html')).toHaveAttribute('lang', 'de')
		await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
			'href',
			'https://first-calc.com/de/morse-code',
		)
		await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
			'content',
			/index,\s*follow/i,
		)
		await expect(
			page.locator('[data-morse-ssr-content="MC-HUB"]'),
		).toContainText('Häufige Fragen')

		const sitemap = await page.request.get('/sitemap.xml')
		expect(sitemap.ok()).toBeTruthy()
		const body = await sitemap.text()
		expect(body).toMatch(/https:\/\/first-calc\.com\/morse-code/)
		expect(body).toMatch(
			/https:\/\/first-calc\.com\/id\/morse-code\/audio-generator/,
		)
		expect(body).not.toMatch(/\/hi\/morse-code/)

		await page.goto('/fr/morse-code')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Outils de code Morse',
			}),
		).toBeVisible()
		await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
		await page.goto('/tr/morse-code')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Mors kodu araçları',
			}),
		).toBeVisible()
		await page.goto('/id/morse-code')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Alat kode Morse',
			}),
		).toBeVisible()
		const homeDe = await page.goto('/de')
		expect(homeDe?.status()).toBe(404)
		const hiMorse = await page.goto('/hi/morse-code')
		expect(hiMorse?.status()).toBe(404)
	})
})
