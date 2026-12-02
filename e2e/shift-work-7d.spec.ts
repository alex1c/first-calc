/**
 * Phase 7D — App promo visibility and privacy surface checks.
 *
 * International EN / pt-BR / de RuStore promotion is temporarily disabled.
 * Distinguishes real browser evidence from unit mocks.
 */

import { expect, test } from '@playwright/test'

test.describe('Phase 7D app ecosystem', () => {
	test('hub keeps promo infrastructure idle without store SDKs', async ({
		page,
	}) => {
		const thirdPartyHits: string[] = []
		page.on('request', (request) => {
			const url = request.url()
			if (
				/play\.google\.com|googleusercontent\.com\/google-play|apps\.apple\.com|itunes\.apple\.com|rustore\.ru/i.test(
					url,
				)
			) {
				thirdPartyHits.push(url)
			}
		})

		const response = await page.goto('/shift-work', {
			waitUntil: 'domcontentloaded',
		})
		expect(response?.status()).toBe(200)

		// International EN hub must not render RuStore or Google Play CTAs.
		await expect(page.getByTestId('app-promo-card')).toHaveCount(0)
		await expect(page.getByTestId('app-promo-link-rustore')).toHaveCount(0)
		await expect(page.getByTestId('app-promo-link-google_play')).toHaveCount(0)

		const trackingMeta = page.locator('meta[name="first-calc-tracking"]')
		await expect(trackingMeta).toHaveAttribute('content', 'disabled')
		expect(
			await page.locator('script[src*="mc.yandex.ru"]').count(),
		).toBe(0)
		expect(
			await page.locator('script[src*="yandex.ru/ads"]').count(),
		).toBe(0)

		expect(thirdPartyHits).toEqual([])
	})

	test('main calendar stays tool-first without store promo CTAs', async ({
		page,
	}) => {
		const response = await page.goto('/shift-work/calendar', {
			waitUntil: 'domcontentloaded',
		})
		expect(response?.status()).toBe(200)

		await expect(page.getByTestId('app-promo-card')).toHaveCount(0)

		await expect(
			page.getByRole('button', { name: /Share|Teilen|Compartilhar/i }).first(),
		).toBeVisible({ timeout: 15000 })
		await expect(page.getByRole('button', { name: /^Month$/i })).toBeVisible()
	})
})
