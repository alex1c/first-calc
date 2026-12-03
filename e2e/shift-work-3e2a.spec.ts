/**
 * Phase 3E.2A / 3E.2A.1 — priority English content cluster SEO/privacy checks.
 */

import { test, expect } from '@playwright/test'
import path from 'node:path'
import fs from 'node:fs'

const OUT = path.join(process.cwd(), 'qa-artifacts', 'phase-3e2a1')

const PAGES = [
	'/shift-work',
	'/shift-work/calendar',
	'/shift-work/calendar-2027',
	'/shift-work/schedules',
	'/shift-work/schedules/4-on-4-off',
	'/shift-work/schedules/24-48',
	'/shift-work/schedules/48-96',
	'/shift-work/methodology',
] as const

test.beforeAll(() => {
	fs.mkdirSync(OUT, { recursive: true })
})

test.describe('Shift Work 3E.2A cluster', () => {
	for (const route of PAGES) {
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
		})
	}

	test('hub hierarchy links only shipped pages', async ({ page }) => {
		await page.goto('/shift-work')
		await expect(
			page.getByRole('link', { name: 'Open shift calendar' }),
		).toBeVisible()
		await expect(
			page.getByRole('link', { name: 'Open Calendar 2027' }),
		).toBeVisible()
		await expect(page.locator('a[href*="am-i-working"]')).toHaveCount(0)
		await expect(
			page.getByRole('link', { name: 'Compare schedules' }),
		).toBeVisible()
		await expect(page.getByText(/noindex/i)).toHaveCount(0)
		await expect(page.getByText(/release gate/i)).toHaveCount(0)
	})

	test('pattern pages expose tables, key facts, and friendly stats labels', async ({
		page,
	}) => {
		await page.goto('/shift-work/schedules/4-on-4-off')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: '4 on 4 off shift schedule calendar',
			}),
		).toBeVisible()
		await expect(
			page.getByRole('heading', { name: 'Key facts' }),
		).toBeVisible()
		await expect(page.locator('table').first()).toBeVisible()
		await expect(page.locator('a[href*="am-i-working"]')).toHaveCount(0)
		await expect(page.locator('a[href*="panama"]')).toHaveCount(0)
	})

	test('48/96 page does not equate off positions with free days', async ({
		page,
	}) => {
		await page.goto('/shift-work/schedules/48-96')
		await expect(
			page.getByText(
				/Off positions in the cycle are fully free civil days/i,
			),
		).toHaveCount(0)
		await expect(
			page.getByText(/not automatically a full day off/i).first(),
		).toBeVisible()
		await expect(
			page.getByText(
				/nominal 48-hour duty followed by about 96 hours of nominal civil rest spacing/i,
			),
		).toBeVisible()
	})

	test('calendar 2027 shows comparison and setup guide', async ({ page }) => {
		await page.goto('/shift-work/calendar-2027')
		await expect(
			page.getByRole('heading', { name: 'Quick setup for 2027' }),
		).toBeVisible()
		await expect(
			page.getByRole('heading', {
				name: '2027 pattern comparison (shared example)',
			}),
		).toBeVisible()
		await expect(page.getByText(/evergreen/i)).toHaveCount(0)
		await expect(page.getByText(/engine-generated/i)).toHaveCount(0)
	})

	test('SSR content remains with JavaScript disabled', async ({ browser }) => {
		const context = await browser.newContext({ javaScriptEnabled: false })
		const page = await context.newPage()
		await page.goto('/shift-work/schedules/24-48')
		await expect(page.locator('h1')).toContainText('24/48')
		await expect(page.locator('table').first()).toBeVisible()
		await expect(
			page.getByRole('rowheader', { name: 'Days with work', exact: true }),
		).toBeVisible()
		await expect(
			page.getByRole('rowheader', { name: 'Full days off', exact: true }),
		).toBeVisible()
		await context.close()
	})

	test('desktop, mobile full-page, and viewport screenshots', async ({
		page,
	}) => {
		const shots: { route: string; name: string }[] = [
			{ route: '/shift-work', name: 'hub' },
			{ route: '/shift-work/calendar', name: 'calendar' },
			{ route: '/shift-work/calendar-2027', name: 'calendar-2027' },
			{ route: '/shift-work/schedules', name: 'schedules' },
			{ route: '/shift-work/schedules/4-on-4-off', name: '4-on-4-off' },
			{ route: '/shift-work/schedules/24-48', name: '24-48' },
			{ route: '/shift-work/schedules/48-96', name: '48-96' },
			{ route: '/shift-work/methodology', name: 'methodology' },
		]

		for (const shot of shots) {
			await page.setViewportSize({ width: 1280, height: 900 })
			await page.goto(shot.route)
			await page.waitForTimeout(400)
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
			await page.waitForTimeout(400)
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
