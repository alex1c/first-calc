/**
 * Phase 7B — Shift Work analytics stay unloaded.
 * This is a real browser check, not a mocked unit test.
 * It must not send schedule data to the production counter.
 */

import { test, expect } from '@playwright/test'

test.describe('Phase 7B disabled Shift Work analytics', () => {
	test('calendar does not load Metrika or ads', async ({ page }) => {
		const vendor: string[] = []
		page.on('request', (request) => {
			const url = request.url()
			if (
				url.includes('mc.yandex.ru') ||
				url.includes('yandex.ru/ads') ||
				url.includes('webvisor')
			) {
				vendor.push(url)
			}
		})
		const response = await page.goto('/shift-work/calendar')
		expect(response?.status()).toBe(200)
		await expect(page.locator('html')).toHaveAttribute(
			'data-privacy-surface',
			'shift-work',
		)
		await expect(
			page.locator('meta[name="first-calc-tracking"]'),
		).toHaveAttribute('content', 'disabled')
		await expect(page.locator('script[src*="mc.yandex.ru"]')).toHaveCount(0)
		await expect(page.locator('script[src*="yandex.ru/ads"]')).toHaveCount(0)
		expect(vendor).toEqual([])
	})
})
