/**
 * Phase 7C.1 — Shift Work must not load ads or Metrika while disabled.
 */

import { expect, test } from '@playwright/test'

test.describe('Phase 7C.1 advertising readiness', () => {
	test('Shift Work hub has no Metrika or Yandex ads requests', async ({
		page,
	}) => {
		const vendorHits: string[] = []
		page.on('request', (request) => {
			const url = request.url()
			if (/mc\.yandex\.ru|yandex\.ru\/ads|an\.yandex\.ru/i.test(url)) {
				vendorHits.push(url)
			}
		})

		const response = await page.goto('/shift-work', {
			waitUntil: 'networkidle',
		})
		expect(response?.status()).toBe(200)
		await expect(
			page.locator('meta[name="first-calc-tracking"]'),
		).toHaveAttribute('content', 'disabled')
		expect(await page.locator('script[src*="mc.yandex.ru"]').count()).toBe(0)
		expect(await page.locator('script[src*="yandex.ru/ads"]').count()).toBe(0)
		expect(await page.locator('script[src*="ap-loader"]').count()).toBe(0)
		expect(vendorHits).toEqual([])
	})
})
