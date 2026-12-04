import { expect, test } from '@playwright/test'

declare global {
	interface Window {
		__ymCalls: unknown[][]
		__FIRST_CALC_ALLOW_ANALYTICS_TEST__?: boolean
	}
}

/**
 * Local e2e must mock Metrika and set the loopback test harness flag.
 * Production host allowlisting still blocks real delivery from localhost
 * unless this flag is set — and even then tag.js is aborted.
 */
async function prepareMetrikaMock (page: import('@playwright/test').Page) {
	await page.route('https://mc.yandex.ru/**', (route) => route.abort())
	await page.addInitScript(() => {
		window.__FIRST_CALC_ALLOW_ANALYTICS_TEST__ = true
		window.__ymCalls = []
		window.ym = (...args: unknown[]) => window.__ymCalls.push(args)
	})
}

/**
 * Tracked homepage Metrika under prior opt-in fallback (Option B off in
 * default builds): grant accept-all before asserting.
 */
test('Metrika initializes once and tracks App Router navigation without a duplicate initial hit', async ({
	page,
}) => {
	await prepareMetrikaMock(page)

	await page.goto('/')
	await expect(page.getByTestId('consent-accept-all')).toBeVisible()
	await page.getByTestId('consent-accept-all').click()

	await expect
		.poll(() =>
			page.evaluate(
				() => window.__ymCalls.filter((call) => call[1] === 'init').length,
			),
		)
		.toBe(1)
	await expect
		.poll(() =>
			page.evaluate(
				() => window.__ymCalls.filter((call) => call[1] === 'hit').length,
			),
		)
		.toBe(1)

	await page.locator('a[href="/calculators"]').first().click()
	await expect(page).toHaveURL(/\/calculators$/)
	await expect
		.poll(() =>
			page.evaluate(
				() => window.__ymCalls.filter((call) => call[1] === 'hit').length,
			),
		)
		.toBe(2)

	const calls = await page.evaluate(() => window.__ymCalls)
	const initCalls = calls.filter((call) => call[1] === 'init')
	const hitCalls = calls.filter((call) => call[1] === 'hit')
	expect(initCalls).toHaveLength(1)
	expect(hitCalls).toHaveLength(2)
	expect(String(hitCalls[1][2])).toMatch(/\/calculators$/)
	expect(hitCalls[1][3]).toMatchObject({ referer: hitCalls[0][2] })

	const bootstrap = await page.locator('#yandex-metrika').innerText()
	expect(bootstrap).toContain('webvisor: false')
	expect(bootstrap).toContain('clickmap: false')
	expect(bootstrap).toContain('trackLinks: false')
	expect(bootstrap).toContain('ecommerce: false')
})

test('localhost without test harness flag does not mount Metrika after consent', async ({
	page,
}) => {
	await page.route('https://mc.yandex.ru/**', (route) => route.abort())
	await page.addInitScript(() => {
		window.__ymCalls = []
		window.ym = (...args: unknown[]) => window.__ymCalls.push(args)
		// Intentionally omit __FIRST_CALC_ALLOW_ANALYTICS_TEST__
	})
	await page.goto('/')
	await page.getByTestId('consent-accept-all').click()
	await page.waitForTimeout(1500)
	await expect(page.locator('#yandex-metrika')).toHaveCount(0)
	const calls = await page.evaluate(() => window.__ymCalls.length)
	expect(calls).toBe(0)
})
