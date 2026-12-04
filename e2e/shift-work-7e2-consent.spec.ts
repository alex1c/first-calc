/**
 * Phase 7E.2 — global Consent Manager behaviour.
 *
 * Vendor hosts are intercepted/mocked so synthetic traffic never hits
 * production Metrika or Yandex Advertising Network endpoints.
 */

import { test, expect, type Page, type Route } from '@playwright/test'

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
	/*
	 * Phase 9A.1 host allowlist blocks real Metrika on localhost. Enable the
	 * test harness so consent-gated script mounting can be asserted while
	 * vendor network remains mocked above.
	 */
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

async function isOptionB (page: Page): Promise<boolean> {
	const policy = await page.locator('html').getAttribute('data-analytics-policy')
	return policy === 'option-b'
}

test.describe('Phase 7E.2 Consent Manager', () => {
	test('fresh tracked page shows banner and keeps ads quiet before choice', async ({
		page,
	}) => {
		await mockVendors(page)
		const hits = collectVendorRequests(page)
		await page.goto('/')
		await expect(page.getByTestId('consent-banner')).toBeVisible()
		await expect(page.getByTestId('consent-reject-all')).toBeVisible()
		await expect(page.getByTestId('consent-accept-all')).toBeVisible()
		await expect(page.locator('script[src*="yandex.ru/ads"]')).toHaveCount(0)
		if (await isOptionB(page)) {
			await expect(page.locator('#yandex-metrika')).toHaveCount(1)
		} else {
			await expect(page.locator('script[src*="mc.yandex"]')).toHaveCount(0)
			expect(hits.filter((u) => /mc\.yandex/.test(u))).toEqual([])
		}
		expect(hits.filter((u) => /yandex\.ru\/ads|an\.yandex/.test(u))).toEqual([])
	})

	test('reject all keeps tracked vendors quiet after reload', async ({
		page,
	}) => {
		await mockVendors(page)
		await page.goto('/')
		await page.getByTestId('consent-reject-all').click()
		await expect(page.getByTestId('consent-banner')).toHaveCount(0)
		/* Collect only post-refusal traffic (Option B may have hit before reject). */
		const hits = collectVendorRequests(page)
		await page.reload()
		await expect(page.getByTestId('consent-banner')).toHaveCount(0)
		await expect(page.locator('#yandex-metrika')).toHaveCount(0)
		await expect(page.locator('script[src*="yandex.ru/ads"]')).toHaveCount(0)
		expect(hits).toEqual([])
	})

	test('analytics-only consent mounts Metrika script but not ads', async ({
		page,
	}) => {
		await mockVendors(page)
		await page.goto('/')
		await page.getByTestId('consent-customize').click()
		await page.getByTestId('consent-toggle-analytics').check()
		await expect(page.getByTestId('consent-toggle-advertising')).not.toBeChecked()
		await page.getByTestId('consent-save-preferences').click()
		await expect(page.locator('#yandex-metrika')).toHaveCount(1)
		await expect(page.locator('script[src*="yandex.ru/ads"]')).toHaveCount(0)
	})

	test('advertising-only consent mounts ads scripts but not Metrika', async ({
		page,
	}) => {
		await mockVendors(page)
		await page.goto('/')
		const optionB = await isOptionB(page)
		await page.getByTestId('consent-customize').click()
		await page.getByTestId('consent-toggle-advertising').check()
		if (!optionB) {
			await expect(
				page.getByTestId('consent-toggle-analytics'),
			).not.toBeChecked()
		} else {
			/* Option B pre-fills analytics as on until explicit opt-out. */
			await page.getByTestId('consent-toggle-analytics').uncheck()
		}
		await page.getByTestId('consent-save-preferences').click()
		await expect(page.locator('script[src*="yandex.ru/ads"]')).toHaveCount(2)
		await expect(page.locator('#yandex-metrika')).toHaveCount(0)
	})

	test('accept all mounts both tracked vendors and persists', async ({
		page,
	}) => {
		await mockVendors(page)
		await page.goto('/')
		await page.getByTestId('consent-accept-all').click()
		await expect(page.locator('#yandex-metrika')).toHaveCount(1)
		await expect(page.locator('script[src*="yandex.ru/ads"]')).toHaveCount(2)
		await page.reload()
		await expect(page.getByTestId('consent-banner')).toHaveCount(0)
		await expect(page.locator('#yandex-metrika')).toHaveCount(1)
		await expect(page.locator('script[src*="yandex.ru/ads"]')).toHaveCount(2)
	})

	test('footer preferences can withdraw consent', async ({ page }) => {
		await mockVendors(page)
		await page.goto('/')
		await page.getByTestId('consent-accept-all').click()
		await expect(page.locator('#yandex-metrika')).toHaveCount(1)
		await page.getByTestId('consent-footer-preferences').click()
		await expect(page.getByTestId('consent-preferences-dialog')).toBeVisible()
		await page.getByTestId('consent-toggle-analytics').uncheck()
		await page.getByTestId('consent-toggle-advertising').uncheck()
		/* Guard against draft-reset races before persist. */
		await expect(page.getByTestId('consent-toggle-analytics')).not.toBeChecked()
		await expect(page.getByTestId('consent-toggle-advertising')).not.toBeChecked()
		/*
		 * Persist withdrawal first. TrackedVendorGate may also hard-reload;
		 * waiting on the same document for script removal races the reload.
		 * Poll localStorage until denied categories are written, then force a
		 * clean document load and assert vendors are absent.
		 */
		await page.getByTestId('consent-save-preferences').click()
		await expect
			.poll(
				async () => {
					return page.evaluate(() => {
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
		await page.reload({ waitUntil: 'domcontentloaded' })
		await expect(page.getByTestId('consent-banner')).toHaveCount(0)
		await expect(page.locator('#yandex-metrika')).toHaveCount(0, {
			timeout: 15000,
		})
		await expect(page.locator('script[src*="yandex.ru/ads"]')).toHaveCount(0)
	})

	test('invalid consent record fails closed and re-prompts', async ({
		page,
	}) => {
		await mockVendors(page)
		await page.addInitScript(() => {
			window.localStorage.setItem(
				'first-calc-consent',
				JSON.stringify({ version: 0, analytics: true, advertising: true }),
			)
		})
		const hits = collectVendorRequests(page)
		await page.goto('/')
		await expect(page.getByTestId('consent-banner')).toBeVisible()
		await expect(page.locator('#yandex-metrika')).toHaveCount(0)
		expect(hits).toEqual([])
	})

	test('Shift Work stays ads-free after accept all on tracked', async ({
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
		if (await isOptionB(page)) {
			await expect(page.locator('#yandex-metrika')).toHaveCount(1)
			expect(hits.filter((u) => /yandex\.ru\/ads|an\.yandex/.test(u))).toEqual(
				[],
			)
		} else {
			await expect(page.locator('#yandex-metrika')).toHaveCount(0)
			expect(hits).toEqual([])
		}
	})

	test('calculators remain usable without consent choice', async ({ page }) => {
		await mockVendors(page)
		await page.goto('/')
		await expect(page.getByTestId('consent-banner')).toBeVisible()
		const main = page.locator('main')
		await expect(main).toBeVisible()
		await expect(page.getByRole('link').first()).toBeVisible()
	})
})
