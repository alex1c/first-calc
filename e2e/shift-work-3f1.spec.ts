/**
 * Phase 3F.1 — Independent audit remediation browser regressions.
 * Artifacts: qa-artifacts/phase-3f1/
 */

import { test, expect, type Page } from '@playwright/test'
import path from 'node:path'
import fs from 'node:fs'
import {
	listShiftWorkPagesByReleaseStatus,
} from '../lib/shift-work/seo'

const OUT = path.join(process.cwd(), 'qa-artifacts', 'phase-3f1')
const SHOTS = path.join(OUT, 'screenshots')

const RAW_I18N_KEYS = [
	'shift-work/ui.calendar.share',
	'shift-work/ui.calendar.preset',
	'shift-work/ui.calendar.title',
	'shift-work/ui.calendar.intro',
]

const CALENDAR_ROUTES = listShiftWorkPagesByReleaseStatus('implemented')
	.map((page) => page.route)
	.filter(
		(route) =>
			route === '/shift-work/calendar' ||
			route === '/shift-work/calendar-2027' ||
			route.startsWith('/shift-work/schedules/'),
	)

test.beforeAll(() => {
	fs.mkdirSync(SHOTS, { recursive: true })
})

async function openAdvanced (page: Page) {
	const summary = page.locator('summary', { hasText: 'More settings' })
	if (!(await summary.locator('..').evaluate((el) => (el as HTMLDetailsElement).open))) {
		await summary.click()
	}
}

test.describe('Phase 3F.1 DST projection error UI', () => {
	test('March 2025 DST gap shows error, keeps config, recovers after fix', async ({
		page,
	}) => {
		await page.setViewportSize({ width: 1280, height: 900 })
		await page.goto('/shift-work/calendar')

		await page
			.locator('label', { hasText: 'Shift pattern' })
			.locator('select')
			.selectOption('2-on-2-off')
		await page.locator('input[type="date"]').first().fill('2025-03-09')

		await openAdvanced(page)
		await page
			.locator('label', { hasText: 'Schedule timezone' })
			.locator('select')
			.selectOption('America/New_York')
		await page.locator('input[type="time"]').fill('02:30')
		await page
			.locator('label', { hasText: 'Shift duration (hours)' })
			.locator('input[type="number"]')
			.fill('1')

		await page.getByRole('button', { name: 'Month', exact: true }).click()
		// Month jump select (January…December options).
		await page
			.locator('select')
			.filter({ has: page.locator('option[value="3"]', { hasText: 'March' }) })
			.selectOption('3')
		await page
			.locator('select')
			.filter({ has: page.locator('option[value="2025"]') })
			.selectOption('2025')

		const alert = page.getByTestId('shift-work-projection-error')
		await expect(alert).toBeVisible({ timeout: 15000 })
		await expect(alert).toContainText(/Could not build the calendar|non-positive elapsed/i)
		await expect(page.getByTestId('shift-work-stats')).toHaveCount(0)
		await expect(page.getByTestId('shift-work-month-projection-empty')).toBeVisible()

		// Configuration remains editable (not wiped).
		await expect(page.locator('input[type="time"]')).toHaveValue('02:30')
		await expect(page.locator('input[type="date"]').first()).toHaveValue('2025-03-09')

		await page.screenshot({
			path: path.join(SHOTS, 'dst-gap-error-march-2025.png'),
			fullPage: true,
		})

		// Recovery: restore a valid start/duration.
		await page.locator('input[type="time"]').fill('08:00')
		await page
			.locator('label', { hasText: 'Shift duration (hours)' })
			.locator('input[type="number"]')
			.fill('12')

		await expect(alert).toHaveCount(0, { timeout: 15000 })
		await expect(page.getByTestId('shift-work-day-cell').first()).toBeVisible()
		const stats = page.getByTestId('shift-work-stats')
		await expect(stats).toBeVisible()
		await expect(stats).toHaveAttribute('data-reporting-from', '2025-03-01')
		await expect(stats).toHaveAttribute('data-reporting-to', '2025-03-31')

		await page.screenshot({
			path: path.join(SHOTS, 'dst-gap-recovered-march-2025.png'),
			fullPage: true,
		})
	})
})

test.describe('Phase 3F.1 SSR translations (JS disabled)', () => {
	for (const route of CALENDAR_ROUTES) {
		test(`${route} SSR HTML has translated calendar labels`, async ({
			browser,
		}) => {
			const context = await browser.newContext({ javaScriptEnabled: false })
			const page = await context.newPage()
			const response = await page.goto(route, { waitUntil: 'domcontentloaded' })
			expect(response?.status()).toBe(200)
			const html = await page.content()
			for (const key of RAW_I18N_KEYS) {
				expect(html, `raw key ${key} on ${route}`).not.toContain(key)
			}
			// Meaningful English labels from shift-work/ui.
			expect(html).toMatch(/Share|Shift pattern|Shift Work Calendar/)
			await context.close()
		})
	}
})

test.describe('Phase 3F.1 structured data dates', () => {
	test('article routes omit invalid dateModified revision tokens', async ({
		page,
	}) => {
		const articleRoutes = ['/shift-work/methodology', '/shift-work/compare-schedules']
		for (const route of articleRoutes) {
			await page.goto(route)
			const payloads = await page.locator('script[type="application/ld+json"]').allTextContents()
			for (const raw of payloads) {
				const data = JSON.parse(raw) as Record<string, unknown>
				if (data['@type'] === 'Article' && 'dateModified' in data) {
					const value = String(data.dateModified)
					expect(value).toMatch(/^\d{4}-\d{2}-\d{2}/)
					expect(value).not.toMatch(/-3e2/)
				}
				expect(raw).not.toContain('2026-11-29-3e2b')
				expect(raw).not.toContain('2026-11-28-3e2a1')
			}
		}
	})
})

test.describe('Phase 3F.1 rest terminology', () => {
	test('methodology distinguishes elapsed rest from nominal civil spacing', async ({
		page,
	}) => {
		await page.goto('/shift-work/methodology')
		await expect(page.getByRole('heading', {
			name: /Continuous elapsed rest versus nominal civil spacing/i,
		})).toBeVisible()
		await expect(page.locator('body')).toContainText('nominal civil spacing')
		await expect(page.locator('body')).toContainText('Continuous elapsed rest')
	})
})
