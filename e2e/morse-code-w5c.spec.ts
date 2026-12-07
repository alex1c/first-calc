/**
 * Phase W5C Morse analytics and advertising reuse.
 *
 * Option B and advertising follow the existing sitewide gates.
 * Vendor hosts are mocked so tests do not send production hits.
 */

import { expect, test, type Page } from '@playwright/test'

declare global {
	interface Window {
		__ymCalls: unknown[][]
		__FIRST_CALC_OPTION_B_TEST__?: boolean
		__FIRST_CALC_ALLOW_ANALYTICS_TEST__?: boolean
	}
}

const VENDOR_RE =
	/mc\.yandex\.(ru|com)|yandex\.ru\/ads|webvisor|an\.yandex\.ru/

async function prepareOptionB (page: Page) {
	await page.route(VENDOR_RE, async (route) => {
		await route.abort()
	})
	await page.addInitScript(() => {
		window.__FIRST_CALC_OPTION_B_TEST__ = true
		window.__FIRST_CALC_ALLOW_ANALYTICS_TEST__ = true
		window.__ymCalls = []
		window.ym = (...args: unknown[]) => window.__ymCalls.push(args)
	})
}

test.describe('Morse Code W5C', () => {
	test('Morse hub reuses Option B Metrika without ads or message payloads', async ({
		page,
	}) => {
		await prepareOptionB(page)
		await page.goto('/morse-code/translator')
		/*
		 * SSR attribute follows the build-time Option B bake. Local standalone
		 * builds may still emit prior-opt-in; the client test flag enables the
		 * same Option B collection policy used in production.
		 */
		await expect(page.locator('html')).toHaveAttribute(
			'data-analytics-policy',
			/option-b|prior-opt-in/,
		)
		await expect(page.getByTestId('consent-banner')).toBeVisible()
		await expect
			.poll(() =>
				page.evaluate(
					() =>
						window.__ymCalls.filter((call) => call[1] === 'init').length,
				),
			)
			.toBe(1)
		await expect(page.locator('#yandex-metrika')).toHaveCount(1)
		const bootstrap = await page.locator('#yandex-metrika').innerText()
		expect(bootstrap).toContain('webvisor: false')
		expect(bootstrap).toContain('clickmap: false')
		await expect(page.locator('script[src*="yandex.ru/ads"]')).toHaveCount(0)

		await page.getByRole('button', { name: 'SOS', exact: true }).click()
		await expect(page.locator('#morse-translator-input')).toHaveValue('SOS')
		expect(page.url()).toBe('http://localhost:3000/morse-code/translator')

		const hitUrls = await page.evaluate(() =>
			window.__ymCalls
				.filter((call) => call[1] === 'hit')
				.map((call) => String(call[2] ?? '')),
		)
		expect(hitUrls.some((url) => url.includes('SOS'))).toBe(false)
		expect(
			hitUrls.every(
				(url) => !url || url === 'http://localhost:3000/morse-code/translator',
			),
		).toBe(true)
	})

	test('advertising stays consent-gated and follows the tracked-root policy', async ({
		page,
	}) => {
		await prepareOptionB(page)
		await page.goto('/morse-code')
		await expect(page.locator('script[src*="yandex.ru/ads"]')).toHaveCount(0)

		await page.getByTestId('consent-accept-all').click()
		await expect(page.locator('script[src*="yandex.ru/ads"]')).toHaveCount(2)
	})
})
