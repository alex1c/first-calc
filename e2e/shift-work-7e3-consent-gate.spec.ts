/**
 * Phase 7E.3 — targeted Consent Manager quality gate.
 *
 * Network evidence is MOCKED via route interception. It proves First Calc does
 * not initiate optional vendor requests before/without consent in these
 * scenarios. It is not live provider behaviour evidence.
 */

import { test, expect, type Browser, type Page, type Route } from '@playwright/test'

const VENDOR_HOST_RE =
	/mc\.yandex\.(ru|com)|yandex\.ru\/ads|webvisor|an\.yandex\.ru/

async function mockVendors (page: Page) {
	await page.route(VENDOR_HOST_RE, async (route: Route) => {
		await route.fulfill({
			status: 204,
			contentType: 'text/plain',
			body: '',
		})
	})
	/* Phase 9A.1: allow localhost Metrika mounting under mocked vendors only. */
	await page.addInitScript(() => {
		;(window as Window & {
			__FIRST_CALC_ALLOW_ANALYTICS_TEST__?: boolean
		}).__FIRST_CALC_ALLOW_ANALYTICS_TEST__ = true
	})
}

function collectVendorRequests (page: Page): string[] {
	const hits: string[] = []
	page.on('request', (request) => {
		const url = request.url()
		if (VENDOR_HOST_RE.test(url)) {
			hits.push(url)
		}
	})
	return hits
}

test.describe('Phase 7E.3 Consent quality gate (mocked vendors)', () => {
	test('reject all keeps calculators usable and banner stays dismissed', async ({
		page,
	}) => {
		await mockVendors(page)
		await page.goto('/')
		await page.getByTestId('consent-reject-all').click()
		await expect(page.getByTestId('consent-banner')).toHaveCount(0)
		const hits = collectVendorRequests(page)
		await page.goto('/calculators')
		await expect(page.getByTestId('consent-banner')).toHaveCount(0)
		await expect(page.locator('main')).toBeVisible()
		await expect(page.locator('#yandex-metrika')).toHaveCount(0)
		expect(hits).toEqual([])
	})

	test('accept all persists across soft navigation and reload', async ({
		page,
	}) => {
		await mockVendors(page)
		await page.goto('/')
		await page.getByTestId('consent-accept-all').click()
		await page.goto('/calculators')
		await expect(page.getByTestId('consent-banner')).toHaveCount(0)
		await expect(page.locator('#yandex-metrika')).toHaveCount(1)
		await page.reload()
		await expect(page.getByTestId('consent-banner')).toHaveCount(0)
		await expect(page.locator('#yandex-metrika')).toHaveCount(1)
		await expect(page.locator('script[src*="yandex.ru/ads"]')).toHaveCount(2)
	})

	test('hard navigation tracked → privacy keeps Shift Work ads-free', async ({
		page,
	}) => {
		await mockVendors(page)
		await page.goto('/')
		await page.getByTestId('consent-accept-all').click()
		const hits = collectVendorRequests(page)
		await page.goto('/shift-work/calendar')
		await expect(page.locator('html')).toHaveAttribute(
			'data-privacy-surface',
			'shift-work',
		)
		await expect(page.locator('script[src*="yandex.ru/ads"]')).toHaveCount(0)
		await expect(page.getByTestId('consent-footer-preferences')).toBeVisible()
		const optionB =
			(await page.locator('html').getAttribute('data-analytics-policy')) ===
			'option-b'
		if (optionB) {
			await expect(page.locator('#yandex-metrika')).toHaveCount(1)
			expect(hits.filter((u) => /yandex\.ru\/ads|an\.yandex/.test(u))).toEqual(
				[],
			)
		} else {
			await expect(page.locator('#yandex-metrika')).toHaveCount(0)
			expect(hits).toEqual([])
		}
	})

	test('footer preferences remain available after reject all', async ({
		page,
	}) => {
		await mockVendors(page)
		await page.goto('/')
		await page.getByTestId('consent-reject-all').click()
		await page.getByTestId('consent-footer-preferences').click()
		await expect(page.getByTestId('consent-preferences-dialog')).toBeVisible()
		await expect(page.getByTestId('consent-toggle-analytics')).not.toBeChecked()
		await expect(page.getByTestId('consent-toggle-advertising')).not.toBeChecked()
	})

	test('cross-tab withdrawal clears vendors after reload semantics', async ({
		browser,
	}: {
		browser: Browser
	}) => {
		const context = await browser.newContext()
		const pageA = await context.newPage()
		const pageB = await context.newPage()
		await mockVendors(pageA)
		await mockVendors(pageB)

		await pageA.goto('/')
		await pageA.getByTestId('consent-accept-all').click()
		await expect(pageA.locator('#yandex-metrika')).toHaveCount(1)

		await pageB.goto('/')
		await expect(pageB.getByTestId('consent-banner')).toHaveCount(0)
		await pageB.getByTestId('consent-footer-preferences').click()
		await expect(pageB.getByTestId('consent-preferences-dialog')).toBeVisible()
		await pageB.getByTestId('consent-toggle-analytics').uncheck()
		await pageB.getByTestId('consent-toggle-advertising').uncheck()
		await expect(pageB.getByTestId('consent-toggle-analytics')).not.toBeChecked()
		await expect(pageB.getByTestId('consent-toggle-advertising')).not.toBeChecked()
		await pageB.getByTestId('consent-save-preferences').click()
		/*
		 * Persist on B first (TrackedVendorGate may hard-reload). Then prove
		 * page A picks up the withdrawn record on its own reload.
		 */
		await expect
			.poll(
				async () => {
					return pageB.evaluate(() => {
						try {
							const raw = window.localStorage.getItem('first-calc-consent')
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
				},
				{ timeout: 15000 },
			)
			.toBe(true)
		await pageB.reload({ waitUntil: 'domcontentloaded' })
		await expect(pageB.locator('#yandex-metrika')).toHaveCount(0, {
			timeout: 15000,
		})
		await expect(pageB.locator('script[src*="yandex.ru/ads"]')).toHaveCount(0)

		await pageA.reload({ waitUntil: 'domcontentloaded' })
		await expect(pageA.locator('#yandex-metrika')).toHaveCount(0, {
			timeout: 15000,
		})
		await expect(pageA.locator('script[src*="yandex.ru/ads"]')).toHaveCount(0)
		await context.close()
	})

	test('localStorage unavailable fails closed for optional vendors', async ({
		page,
	}) => {
		await mockVendors(page)
		await page.addInitScript(() => {
			const boom = () => {
				throw new Error('storage blocked')
			}
			Object.defineProperty(window, 'localStorage', {
				configurable: true,
				get () {
					return {
						getItem: boom,
						setItem: boom,
						removeItem: boom,
						clear: boom,
						key: boom,
						length: 0,
					}
				},
			})
		})
		const hits = collectVendorRequests(page)
		await page.goto('/')
		await expect(page.getByTestId('consent-banner')).toBeVisible()
		await expect(page.locator('#yandex-metrika')).toHaveCount(0)
		expect(hits).toEqual([])
	})

	test('accept all does not duplicate Metrika script nodes', async ({
		page,
	}) => {
		await mockVendors(page)
		await page.goto('/')
		await page.getByTestId('consent-accept-all').click()
		await expect(page.locator('#yandex-metrika')).toHaveCount(1)
		await page.goto('/about')
		await expect(page.locator('#yandex-metrika')).toHaveCount(1)
	})

	test('saved schedules survive consent accept and withdraw', async ({
		page,
	}) => {
		await mockVendors(page)
		const scheduleKey = 'first-calc.shift-work.v1.workspace'
		await page.goto('/shift-work/calendar')
		await page.evaluate((key) => {
			window.localStorage.setItem(
				key,
				JSON.stringify({ marker: 'KEEP_SCHEDULE', version: 1 }),
			)
		}, scheduleKey)
		await page.goto('/')
		await page.getByTestId('consent-accept-all').click()
		await page.getByTestId('consent-footer-preferences').click()
		await page.getByTestId('consent-toggle-analytics').uncheck()
		await page.getByTestId('consent-toggle-advertising').uncheck()
		await page.getByTestId('consent-save-preferences').click()
		await page.waitForLoadState('domcontentloaded')
		const preserved = await page.evaluate(
			(key) => window.localStorage.getItem(key),
			scheduleKey,
		)
		expect(preserved).toContain('KEEP_SCHEDULE')
	})

	test('keyboard: reject and accept are reachable and Escape closes dialog', async ({
		page,
	}) => {
		await mockVendors(page)
		await page.goto('/')
		await page.getByTestId('consent-customize').focus()
		await page.keyboard.press('Enter')
		await expect(page.getByTestId('consent-preferences-dialog')).toBeVisible()
		await page.keyboard.press('Escape')
		await expect(page.getByTestId('consent-preferences-dialog')).toHaveCount(0)
		await expect(page.getByTestId('consent-reject-all')).toBeVisible()
		await expect(page.getByTestId('consent-accept-all')).toBeVisible()
	})

	test('DE and pt-BR privacy disclosures render localized content', async ({
		page,
	}) => {
		await mockVendors(page)
		await page.goto('/de/privacy')
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(
			'Datenschutz',
		)
		await expect(page.getByText(/Einwilligungspräferenzen/i).first()).toBeVisible()
		await page.goto('/pt-BR/privacy')
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(
			'Política de Privacidade',
		)
		await expect(
			page.getByText(/Preferências de consentimento/i).first(),
		).toBeVisible()
	})

	test('mobile viewport shows reject and accept without trapping the page', async ({
		page,
	}) => {
		await mockVendors(page)
		await page.setViewportSize({ width: 390, height: 844 })
		await page.goto('/')
		await expect(page.getByTestId('consent-banner')).toBeVisible()
		await expect(page.getByTestId('consent-reject-all')).toBeVisible()
		await expect(page.getByTestId('consent-accept-all')).toBeVisible()
		await expect(page.locator('main')).toBeVisible()
		await page.getByTestId('consent-reject-all').click()
		await expect(page.getByTestId('consent-banner')).toHaveCount(0)
	})
})
