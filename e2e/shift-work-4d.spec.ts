/**
 * Phase 4D — FIFO profession hub and calendar tool.
 */

import { test, expect } from '@playwright/test'
import path from 'node:path'
import fs from 'node:fs'

const OUT = path.join(process.cwd(), 'qa-artifacts', 'phase-4d')
const ROUTES = ['/shift-work/fifo', '/shift-work/fifo/calendar'] as const

test.beforeAll(() => {
	fs.mkdirSync(OUT, { recursive: true })
})

test.describe('Shift Work 4D FIFO tools', () => {
	for (const route of ROUTES) {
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
			await expect(page.locator('a[href*="panama"]')).toHaveCount(0)
			await expect(page.getByText(/remain blocked/i)).toHaveCount(0)
		})
	}

	test('FIFO hub SSR includes templates, sources, and disclaimer', async ({
		browser,
	}) => {
		const context = await browser.newContext({ javaScriptEnabled: false })
		const page = await context.newPage()
		await page.goto('/shift-work/fifo')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'FIFO roster calendar',
			}),
		).toBeVisible()
		await expect(page.getByText(/14 on \/ 14 off/i).first()).toBeVisible()
		await expect(page.getByText(/8 on \/ 6 off/i).first()).toBeVisible()
		await expect(page.getByText(/not an employer/i).first()).toBeVisible()
		await expect(page.getByText(/Fair Work/i).first()).toBeVisible()
		await expect(page.getByText(/Queensland FIFO inquiry/i)).toBeVisible()
		await expect(
			page.getByRole('link', { name: /Open FIFO calendar/i }),
		).toBeVisible()
		await context.close()
	})

	test('FIFO calendar exposes templates, site/home cues, summary, and share', async ({
		page,
	}) => {
		await page.goto('/shift-work/fifo/calendar')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'FIFO roster calendar tool',
			}),
		).toBeVisible()

		const templateSelect = page.getByTestId('fifo-template-select')
		await expect(templateSelect).toHaveValue('fifo-14-14')
		await expect(page.getByTestId('fifo-template-picker')).toBeVisible()
		await expect(page.getByTestId('shift-work-edit-schedule')).toBeVisible()
		await expect(page.getByTestId('fifo-schedule-status')).toContainText(
			/Planning example/i,
		)

		const summary = page.getByTestId('shift-work-advanced-summary')
		await expect(summary).toContainText('08:00 · 12h/site · 14 site / 14 home')

		await page.getByText('More settings').click()
		const presetSelect = page.getByTestId('shift-work-preset-select')
		const presetValues = await presetSelect.evaluate((el) =>
			Array.from((el as HTMLSelectElement).options)
				.map((option) => option.value)
				.filter(Boolean),
		)
		expect(presetValues).toEqual([
			'7-on-7-off',
			'14-on-14-off',
			'21-on-21-off',
			'28-on-28-off',
		])
		await page.getByText('More settings').click()

		// Switch to month view for cell assertions (tool defaults to year).
		await page.getByRole('button', { name: /^Month$/i }).click()
		await expect(page.getByText(/On-site work start/i).first()).toBeVisible()
		await expect(page.getByText(/Home \/ R&R roster day/i).first()).toBeVisible()
		await expect(
			page.locator('[data-testid="shift-work-kind-symbol"]', { hasText: 'S' }).first(),
		).toBeVisible()
		await expect(
			page.locator('[data-testid="shift-work-kind-symbol"]', { hasText: 'H' }).first(),
		).toBeVisible()
		await expect(
			page.locator('[data-occupancy="home"]').first(),
		).toBeVisible()

		await templateSelect.selectOption('fifo-8-6')
		await expect(page.getByTestId('shift-work-discard-confirm')).toHaveCount(0)
		await expect(templateSelect).toHaveValue('fifo-8-6')
		await expect(summary).toContainText('08:00 · 12h/site · 8 site / 6 home')

		await templateSelect.selectOption('fifo-28-28')
		await expect(page.getByTestId('shift-work-discard-confirm')).toHaveCount(0)
		await expect(templateSelect).toHaveValue('fifo-28-28')
		await expect(summary).toContainText('08:00 · 12h/site · 28 site / 28 home')

		await page.getByRole('button', { name: /^Year$/i }).click()
		await expect(page.getByLabel(/Year overview/i)).toBeVisible()

		await expect(
			page.getByRole('heading', { name: 'Related pages' }),
		).toHaveCount(1)

		// Target the public tool-link Share control (not Export “Share results”).
		await page
			.getByRole('button', { name: 'Share Shift Work Calendar link' })
			.click()
		await expect(
			page.getByRole('button', {
				name: /Link copied|Share Shift Work Calendar link/i,
			}),
		).toBeVisible()
	})

	test('template switch confirms only when edits or overrides exist', async ({
		page,
	}) => {
		await page.goto('/shift-work/fifo/calendar')
		await page.getByRole('button', { name: /^Month$/i }).click()
		const templateSelect = page.getByTestId('fifo-template-select')

		await templateSelect.selectOption('fifo-7-7')
		await expect(page.getByTestId('shift-work-discard-confirm')).toHaveCount(0)
		await expect(templateSelect).toHaveValue('fifo-7-7')

		const startCell = page
			.locator('[data-testid="shift-work-day-cell"][data-fifo-mark="site"]')
			.first()
		await startCell.click()
		await page.getByRole('button', { name: /Cancel assignment/i }).click()

		await templateSelect.selectOption('fifo-14-7')
		const confirm = page.getByTestId('shift-work-discard-confirm')
		await expect(confirm).toBeVisible()

		await page.getByTestId('shift-work-discard-confirm-cancel').click()
		await expect(confirm).toHaveCount(0)
		await expect(templateSelect).toHaveValue('fifo-7-7')
		await expect(page.getByText(/Override active/i)).toBeVisible()

		await templateSelect.selectOption('fifo-14-7')
		await expect(confirm).toBeVisible()
		await page.getByTestId('shift-work-discard-confirm-continue').click()
		await expect(confirm).toHaveCount(0)
		await expect(templateSelect).toHaveValue('fifo-14-7')
		await expect(page.getByText(/Override active/i)).toHaveCount(0)
	})

	test('generic 14-on-14-off page links to FIFO hub', async ({ page }) => {
		await page.goto('/shift-work/schedules/14-on-14-off')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: '14 on 14 off shift schedule calendar',
			}),
		).toBeVisible()
		await expect(
			page.getByRole('link', { name: /FIFO/i }).first(),
		).toBeVisible()
		const robots = await page
			.locator('meta[name="robots"]')
			.getAttribute('content')
		expect(robots || '').toMatch(/\bindex\b/i)
		expect(robots || '').not.toMatch(/noindex/i)
	})

	test('Shift Work hub links to FIFO tools', async ({ page }) => {
		await page.goto('/shift-work')
		await expect(
			page.getByRole('link', { name: /Open FIFO tools/i }),
		).toBeVisible()
	})

	test('responsive widths 320 and 390 and desktop screenshots', async ({
		page,
	}) => {
		test.setTimeout(120_000)
		const shots: {
			name: string
			width: number
			height: number
			setup: () => Promise<void>
		}[] = [
			{
				name: 'hub-desktop',
				width: 1280,
				height: 900,
				setup: async () => {
					await page.goto('/shift-work/fifo')
				},
			},
			{
				name: 'hub-mobile-390',
				width: 390,
				height: 844,
				setup: async () => {
					await page.goto('/shift-work/fifo')
				},
			},
			{
				name: 'hub-mobile-320',
				width: 320,
				height: 720,
				setup: async () => {
					await page.goto('/shift-work/fifo')
				},
			},
			{
				name: 'calendar-year-desktop',
				width: 1280,
				height: 900,
				setup: async () => {
					await page.goto('/shift-work/fifo/calendar')
				},
			},
			{
				name: 'calendar-month-28-28-desktop',
				width: 1280,
				height: 900,
				setup: async () => {
					await page.goto('/shift-work/fifo/calendar')
					await page.getByRole('button', { name: /^Month$/i }).click()
					await page
						.getByTestId('fifo-template-select')
						.selectOption('fifo-28-28')
				},
			},
			{
				name: 'calendar-8-6-desktop',
				width: 1280,
				height: 900,
				setup: async () => {
					await page.goto('/shift-work/fifo/calendar')
					await page.getByRole('button', { name: /^Month$/i }).click()
					await page.getByTestId('fifo-template-select').selectOption('fifo-8-6')
				},
			},
			{
				name: 'calendar-mobile-390',
				width: 390,
				height: 844,
				setup: async () => {
					await page.goto('/shift-work/fifo/calendar')
					await page.getByRole('button', { name: /^Month$/i }).click()
				},
			},
			{
				name: 'calendar-mobile-320',
				width: 320,
				height: 720,
				setup: async () => {
					await page.goto('/shift-work/fifo/calendar')
					await page.getByRole('button', { name: /^Month$/i }).click()
				},
			},
			{
				name: 'calendar-year-mobile-390',
				width: 390,
				height: 844,
				setup: async () => {
					await page.goto('/shift-work/fifo/calendar')
					await page.getByRole('button', { name: /^Year$/i }).click()
				},
			},
		]

		for (const shot of shots) {
			await page.setViewportSize({ width: shot.width, height: shot.height })
			await shot.setup()
			await page.screenshot({
				path: path.join(OUT, `${shot.name}-viewport.png`),
			})
			await page.screenshot({
				path: path.join(OUT, `${shot.name}-full.png`),
				fullPage: true,
			})
		}

		await page.setViewportSize({ width: 1280, height: 900 })
		await page.goto('/shift-work/fifo')
		await page.screenshot({
			path: path.join(OUT, 'shift-work-fifo-desktop-full.png'),
			fullPage: true,
		})
		await page.screenshot({
			path: path.join(OUT, 'shift-work-fifo-desktop-viewport.png'),
		})
		await page.goto('/shift-work/fifo/calendar')
		await page.screenshot({
			path: path.join(OUT, 'shift-work-fifo-calendar-year-desktop-full.png'),
			fullPage: true,
		})
		await page.screenshot({
			path: path.join(OUT, 'shift-work-fifo-calendar-year-desktop-viewport.png'),
		})
		await page.getByRole('button', { name: /^Month$/i }).click()
		await page.getByTestId('fifo-template-select').selectOption('fifo-28-28')
		await page.screenshot({
			path: path.join(OUT, 'shift-work-fifo-calendar-28-28-desktop-full.png'),
			fullPage: true,
		})
		await page.screenshot({
			path: path.join(
				OUT,
				'shift-work-fifo-calendar-28-28-desktop-viewport.png',
			),
		})
		await page.setViewportSize({ width: 390, height: 844 })
		await page.goto('/shift-work/fifo')
		await page.screenshot({
			path: path.join(OUT, 'shift-work-fifo-mobile-full.png'),
			fullPage: true,
		})
		await page.screenshot({
			path: path.join(OUT, 'shift-work-fifo-mobile-viewport.png'),
		})
		await page.goto('/shift-work/fifo/calendar')
		await page.screenshot({
			path: path.join(OUT, 'shift-work-fifo-calendar-mobile-full.png'),
			fullPage: true,
		})
		await page.screenshot({
			path: path.join(OUT, 'shift-work-fifo-calendar-mobile-viewport.png'),
		})
	})
})
