/**
 * Phase 3E.2B — verified pattern cluster + compare-schedules checks.
 */

import { test, expect } from '@playwright/test'
import path from 'node:path'
import fs from 'node:fs'

const OUT = path.join(process.cwd(), 'qa-artifacts', 'phase-3e2b')

const NEW_PAGES = [
	'/shift-work/schedules/2-on-2-off',
	'/shift-work/schedules/3-on-3-off',
	'/shift-work/schedules/5-on-2-off',
	'/shift-work/schedules/7-on-7-off',
	'/shift-work/schedules/14-on-14-off',
	'/shift-work/schedules/21-on-21-off',
	'/shift-work/schedules/28-on-28-off',
	'/shift-work/schedules/24-72',
	'/shift-work/compare-schedules',
] as const

test.beforeAll(() => {
	fs.mkdirSync(OUT, { recursive: true })
})

test.describe('Shift Work 3E.2B cluster', () => {
	for (const route of NEW_PAGES) {
		test(`${route} is indexable, canonical, SSR H1, privacy surface`, async ({
			page,
		}) => {
			await page.goto(route)
			await expect(page.locator('html')).toHaveAttribute(
				'data-privacy-surface',
				'shift-work',
			)
			const robots = page.locator('meta[name="robots"]')
			await expect(robots).toHaveAttribute('content', /\bindex\b/i)
			await expect(robots).toHaveAttribute('content', /^(?!.*noindex).*index/i)
			const canonical = page.locator('link[rel="canonical"]')
			await expect(canonical).toHaveAttribute('href', new RegExp(`${route}$`))
			await expect(page.locator('h1')).toHaveCount(1)
			await expect(page.locator('script[src*="mc.yandex.ru"]')).toHaveCount(0)
			await expect(page.locator('script[src*="yandex.ru/ads"]')).toHaveCount(0)
			await expect(page.locator('a[href*="am-i-working"]')).toHaveCount(0)
			await expect(page.locator('a[href*="panama"]')).toHaveCount(0)
		})
	}

	test('compare page is static public-example comparison only', async ({
		page,
	}) => {
		await page.goto('/shift-work/compare-schedules')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Compare shift schedules',
			}),
		).toBeVisible()
		await expect(
			page.getByText(/not two personal calendars/i),
		).toBeVisible()
		await expect(
			page.getByRole('heading', {
				name: '12-hour on/off patterns (shared 2027 example)',
			}),
		).toBeVisible()
		await expect(
			page.getByRole('heading', {
				name: 'Multi-day duty patterns (shared 2027 example)',
			}),
		).toBeVisible()
		await expect(page.locator('table')).toHaveCount(2)
		await expect(
			page.getByRole('link', { name: '2 on 2 off' }).first(),
		).toBeVisible()
		await expect(
			page.getByRole('link', { name: '24/72' }).first(),
		).toBeVisible()
	})

	test('new pattern pages expose key facts and engine stats SSR', async ({
		browser,
	}) => {
		const context = await browser.newContext({ javaScriptEnabled: false })
		const page = await context.newPage()
		await page.goto('/shift-work/schedules/7-on-7-off')
		await expect(page.locator('h1')).toContainText('7 on 7 off')
		await expect(
			page.getByRole('heading', { name: 'Key facts' }),
		).toBeVisible()
		await expect(
			page.getByRole('rowheader', { name: 'Days with work', exact: true }),
		).toBeVisible()
		await context.close()
	})

	test('schedules index lists 3E.2B patterns and compare link', async ({
		page,
	}) => {
		await page.goto('/shift-work/schedules')
		await expect(
			page.getByRole('link', { name: '28 on 28 off' }),
		).toBeVisible()
		await expect(page.getByRole('link', { name: '24/72' })).toBeVisible()
		await expect(
			page.getByRole('link', { name: 'compare schedules' }),
		).toBeVisible()
	})

	test('desktop and mobile full + viewport screenshots', async ({ page }) => {
		const shots: { route: string; name: string }[] = [
			{ route: '/shift-work/schedules/2-on-2-off', name: '2-on-2-off' },
			{ route: '/shift-work/schedules/3-on-3-off', name: '3-on-3-off' },
			{ route: '/shift-work/schedules/5-on-2-off', name: '5-on-2-off' },
			{ route: '/shift-work/schedules/7-on-7-off', name: '7-on-7-off' },
			{ route: '/shift-work/schedules/14-on-14-off', name: '14-on-14-off' },
			{ route: '/shift-work/schedules/21-on-21-off', name: '21-on-21-off' },
			{ route: '/shift-work/schedules/28-on-28-off', name: '28-on-28-off' },
			{ route: '/shift-work/schedules/24-72', name: '24-72' },
			{ route: '/shift-work/compare-schedules', name: 'compare-schedules' },
			{ route: '/shift-work/schedules', name: 'schedules-index' },
		]

		for (const shot of shots) {
			await page.setViewportSize({ width: 1280, height: 900 })
			await page.goto(shot.route)
			await page.waitForTimeout(350)
			await page.screenshot({
				path: path.join(OUT, `${shot.name}-desktop-full.png`),
				fullPage: true,
			})
			await page.screenshot({
				path: path.join(OUT, `${shot.name}-desktop-viewport.png`),
				fullPage: false,
			})

			await page.setViewportSize({ width: 390, height: 844 })
			await page.goto(shot.route)
			await page.waitForTimeout(350)
			await page.screenshot({
				path: path.join(OUT, `${shot.name}-mobile-full.png`),
				fullPage: true,
			})
			await page.screenshot({
				path: path.join(OUT, `${shot.name}-mobile-viewport.png`),
				fullPage: false,
			})
		}
	})
})
