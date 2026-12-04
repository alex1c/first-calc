/**
 * Phase 9A.1 Option B browser checks (mocked Metrika — no production hits).
 *
 * Enables Option B via window.__FIRST_CALC_OPTION_B_TEST__ and loopback
 * delivery via __FIRST_CALC_ALLOW_ANALYTICS_TEST__. Vendor hosts are aborted.
 */

import { expect, test, type Page } from '@playwright/test'
import { PRIVACY_SYNTHETIC_MARKERS } from '../lib/shift-work/privacy'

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
	const vendorHits: string[] = []
	await page.route(VENDOR_RE, async (route) => {
		vendorHits.push(route.request().url())
		await route.abort()
	})
	await page.addInitScript(() => {
		window.__FIRST_CALC_OPTION_B_TEST__ = true
		window.__FIRST_CALC_ALLOW_ANALYTICS_TEST__ = true
		window.__ymCalls = []
		window.ym = (...args: unknown[]) => window.__ymCalls.push(args)
	})
	return vendorHits
}

test.describe('Phase 9A.1 Option B (mocked)', () => {
	test('fresh homepage loads Metrika without prior consent', async ({
		page,
	}) => {
		await prepareOptionB(page)
		await page.goto('/')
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
	})

	test('explicit analytics refusal stops Metrika after reload', async ({
		page,
	}) => {
		await prepareOptionB(page)
		await page.goto('/')
		await expect
			.poll(() =>
				page.evaluate(
					() =>
						window.__ymCalls.filter((call) => call[1] === 'init').length,
				),
			)
			.toBe(1)
		await page.getByTestId('consent-reject-all').click()
		await page.waitForLoadState('domcontentloaded')
		await expect
			.poll(async () => {
				return page.evaluate(() => {
					try {
						const raw = localStorage.getItem('first-calc-consent')
						if (!raw) return false
						const parsed = JSON.parse(raw) as {
							analytics?: boolean
							advertising?: boolean
						}
						return (
							parsed.analytics === false && parsed.advertising === false
						)
					} catch {
						return false
					}
				})
			})
			.toBe(true)
		await page.reload({ waitUntil: 'domcontentloaded' })
		await expect(page.locator('#yandex-metrika')).toHaveCount(0, {
			timeout: 15000,
		})
		await expect(page.locator('script[src*="yandex.ru/ads"]')).toHaveCount(0)
	})

	test('Shift Work EN/DE/pt-BR load Metrika without ads under Option B', async ({
		page,
	}) => {
		await prepareOptionB(page)
		for (const path of [
			'/shift-work/calendar',
			'/de/shift-work',
			'/pt-BR/shift-work',
		]) {
			await page.goto(path)
			await expect(page.locator('html')).toHaveAttribute(
				'data-privacy-surface',
				'shift-work',
			)
			await expect
				.poll(() =>
					page.evaluate(
						() =>
							window.__ymCalls.filter((call) => call[1] === 'init')
								.length,
					),
				)
				.toBeGreaterThanOrEqual(1)
			await expect(page.locator('#yandex-metrika')).toHaveCount(1)
			await expect(page.locator('script[src*="yandex.ru/ads"]')).toHaveCount(
				0,
			)
			await page.evaluate(() => {
				window.__ymCalls = []
			})
		}
	})

	test('hit URLs stay path-only and omit synthetic schedule markers', async ({
		page,
	}) => {
		await prepareOptionB(page)
		const marker = PRIVACY_SYNTHETIC_MARKERS[0]
		await page.goto(`/shift-work/calendar?note=${encodeURIComponent(marker)}`)
		await expect
			.poll(() =>
				page.evaluate(
					() =>
						window.__ymCalls.filter((call) => call[1] === 'hit').length,
				),
			)
			.toBeGreaterThanOrEqual(1)
		const hits = await page.evaluate(() =>
			window.__ymCalls
				.filter((call) => call[1] === 'hit')
				.map((call) => String(call[2])),
		)
		for (const hit of hits) {
			expect(hit).not.toContain('?')
			expect(hit).not.toContain('#')
			expect(hit).not.toContain(marker)
			expect(hit).toMatch(/\/shift-work\/calendar$/)
		}
	})

	test('advertising remains off until advertising consent on tracked', async ({
		page,
	}) => {
		await prepareOptionB(page)
		await page.goto('/')
		await expect(page.locator('script[src*="yandex.ru/ads"]')).toHaveCount(0)
		await page.getByTestId('consent-customize').click()
		await page.getByTestId('consent-toggle-advertising').check()
		await page.getByTestId('consent-save-preferences').click()
		await expect(page.locator('script[src*="yandex.ru/ads"]')).toHaveCount(2)
	})
})
