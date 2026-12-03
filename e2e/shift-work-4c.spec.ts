/**
 * Phase 4C — Nurse profession hub and calendar tool.
 */

import { test, expect } from '@playwright/test'
import path from 'node:path'
import fs from 'node:fs'

const OUT = path.join(process.cwd(), 'qa-artifacts', 'phase-4c')
const ROUTES = ['/shift-work/nurse', '/shift-work/nurse/calendar'] as const

test.beforeAll(() => {
	fs.mkdirSync(OUT, { recursive: true })
})

test.describe('Shift Work 4C nurse tools', () => {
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

	test('nurse hub SSR includes templates, sources, and disclaimer', async ({
		browser,
	}) => {
		const context = await browser.newContext({ javaScriptEnabled: false })
		const page = await context.newPage()
		await page.goto('/shift-work/nurse')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Nurse shift calendar',
			}),
		).toBeVisible()
		await expect(page.getByText(/Fixed 12h nights/i).first()).toBeVisible()
		await expect(page.getByText(/not an employer e-roster/i)).toBeVisible()
		await expect(page.getByText(/Working Time compliance/i)).toBeVisible()
		await expect(page.getByText(/PMC11057102/i)).toBeVisible()
		await expect(
			page.getByRole('link', { name: /Open nurse calendar/i }),
		).toBeVisible()
		await context.close()
	})

	test('nurse calendar exposes templates, kinds, summary, and share', async ({
		page,
	}) => {
		await page.goto('/shift-work/nurse/calendar')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Nurse shift calendar tool',
			}),
		).toBeVisible()

		const templateSelect = page.getByTestId('nurse-template-select')
		await expect(templateSelect).toHaveValue('fixed-12h-day-3-3')
		await expect(page.getByTestId('nurse-template-picker')).toBeVisible()
		await expect(page.getByTestId('shift-work-edit-schedule')).toBeVisible()
		await expect(page.getByTestId('nurse-schedule-status')).toContainText(
			/Planning example/i,
		)

		const summary = page.getByTestId('shift-work-advanced-summary')
		await expect(summary).toContainText('07:00 · 12h · 6-day cycle')

		await page.getByText('More settings').click()
		const presetSelect = page.getByTestId('shift-work-preset-select')
		const presetValues = await presetSelect.evaluate((el) =>
			Array.from((el as HTMLSelectElement).options)
				.map((option) => option.value)
				.filter(Boolean),
		)
		expect(presetValues).toEqual([
			'2-on-2-off',
			'3-on-3-off',
			'4-on-4-off',
			'5-on-2-off',
		])
		// Collapse advanced so the closed summary is visible again.
		await page.getByText('More settings').click()

		await expect(page.getByText(/Day shift/i).first()).toBeVisible()
		await expect(page.getByTestId('shift-work-kind-symbol').first()).toHaveText(
			'D',
		)

		await templateSelect.selectOption('fixed-12h-night-3-3')
		await expect(page.getByTestId('shift-work-discard-confirm')).toHaveCount(0)
		await expect(templateSelect).toHaveValue('fixed-12h-night-3-3')
		await expect(page.getByTestId('shift-work-kind-symbol').first()).toHaveText(
			'N',
		)
		await expect(
			page.locator('[data-occupancy="carry-in"]').first(),
		).toBeVisible()
		await expect(summary).toContainText('19:00 · 12h · 6-day cycle')
		await expect(summary).not.toContainText('07:00 · 12h · offset')

		await templateSelect.selectOption('rotating-8h-den')
		await expect(page.getByTestId('shift-work-discard-confirm')).toHaveCount(0)
		await expect(
			page.locator('[data-testid="shift-work-kind-symbol"]', { hasText: 'D' }).first(),
		).toBeVisible()
		await expect(
			page.locator('[data-testid="shift-work-kind-symbol"]', { hasText: 'E' }).first(),
		).toBeVisible()
		await expect(
			page.locator('[data-testid="shift-work-kind-symbol"]', { hasText: 'N' }).first(),
		).toBeVisible()
		await expect(summary).toHaveAttribute('data-summary-mixed', 'true')
		await expect(summary).toContainText(/Mixed day\/evening\/night/i)

		await expect(
			page.getByRole('heading', { name: 'Related pages' }),
		).toHaveCount(1)

		// Prefer the tool share control; "Share results" is a separate Phase 5B action.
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
		await page.goto('/shift-work/nurse/calendar')
		const templateSelect = page.getByTestId('nurse-template-select')

		// Untouched template → another template: no confirm.
		await templateSelect.selectOption('fixed-12h-night-3-3')
		await expect(page.getByTestId('shift-work-discard-confirm')).toHaveCount(0)
		await expect(templateSelect).toHaveValue('fixed-12h-night-3-3')

		// Cancel an assignment start so an override exists.
		const startCell = page
			.locator('[data-testid="shift-work-day-cell"][data-shift-kind="night"]')
			.first()
		await startCell.click()
		await page.getByRole('button', { name: /Cancel assignment/i }).click()

		await templateSelect.selectOption('rotating-8h-den')
		const confirm = page.getByTestId('shift-work-discard-confirm')
		await expect(confirm).toBeVisible()

		// Cancel keeps the night template + override.
		await page.getByTestId('shift-work-discard-confirm-cancel').click()
		await expect(confirm).toHaveCount(0)
		await expect(templateSelect).toHaveValue('fixed-12h-night-3-3')
		await expect(page.getByText(/Override active/i)).toBeVisible()

		// Confirm replaces schedule and clears the pending dialog.
		await templateSelect.selectOption('rotating-8h-den')
		await expect(confirm).toBeVisible()
		await page.getByTestId('shift-work-discard-confirm-continue').click()
		await expect(confirm).toHaveCount(0)
		await expect(templateSelect).toHaveValue('rotating-8h-den')
		await expect(page.getByText(/Override active/i)).toHaveCount(0)
	})

	test('generic 2-on-2-off page links to nurse hub', async ({ page }) => {
		await page.goto('/shift-work/schedules/2-on-2-off')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: '2 on 2 off shift schedule calendar',
			}),
		).toBeVisible()
		await expect(
			page.getByRole('link', { name: /Nurse/i }).first(),
		).toBeVisible()
		const robots = await page
			.locator('meta[name="robots"]')
			.getAttribute('content')
		expect(robots || '').toMatch(/\bindex\b/i)
		expect(robots || '').not.toMatch(/noindex/i)
	})

	test('desktop and mobile screenshots including night and rotating', async ({
		page,
	}) => {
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
					await page.goto('/shift-work/nurse')
				},
			},
			{
				name: 'hub-mobile-390',
				width: 390,
				height: 844,
				setup: async () => {
					await page.goto('/shift-work/nurse')
				},
			},
			{
				name: 'hub-mobile-320',
				width: 320,
				height: 720,
				setup: async () => {
					await page.goto('/shift-work/nurse')
				},
			},
			{
				name: 'calendar-initial-desktop',
				width: 1280,
				height: 900,
				setup: async () => {
					await page.goto('/shift-work/nurse/calendar')
				},
			},
			{
				name: 'calendar-night-desktop',
				width: 1280,
				height: 900,
				setup: async () => {
					await page.goto('/shift-work/nurse/calendar')
					await page
						.getByTestId('nurse-template-select')
						.selectOption('fixed-12h-night-3-3')
				},
			},
			{
				name: 'calendar-rotating-desktop',
				width: 1280,
				height: 900,
				setup: async () => {
					await page.goto('/shift-work/nurse/calendar')
					await page
						.getByTestId('nurse-template-select')
						.selectOption('rotating-8h-den')
				},
			},
			{
				name: 'calendar-mobile-390',
				width: 390,
				height: 844,
				setup: async () => {
					await page.goto('/shift-work/nurse/calendar')
				},
			},
			{
				name: 'calendar-mobile-320',
				width: 320,
				height: 720,
				setup: async () => {
					await page.goto('/shift-work/nurse/calendar')
				},
			},
			{
				name: 'calendar-night-mobile-390',
				width: 390,
				height: 844,
				setup: async () => {
					await page.goto('/shift-work/nurse/calendar')
					await page
						.getByTestId('nurse-template-select')
						.selectOption('fixed-12h-night-3-3')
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

		// Stable handoff filenames for Phase 4C docs.
		await page.setViewportSize({ width: 1280, height: 900 })
		await page.goto('/shift-work/nurse')
		await page.screenshot({
			path: path.join(OUT, 'shift-work-nurse-desktop-full.png'),
			fullPage: true,
		})
		await page.screenshot({
			path: path.join(OUT, 'shift-work-nurse-desktop-viewport.png'),
		})
		await page.goto('/shift-work/nurse/calendar')
		await page.screenshot({
			path: path.join(OUT, 'shift-work-nurse-calendar-desktop-full.png'),
			fullPage: true,
		})
		await page.screenshot({
			path: path.join(OUT, 'shift-work-nurse-calendar-desktop-viewport.png'),
		})
		await page
			.getByTestId('nurse-template-select')
			.selectOption('fixed-12h-night-3-3')
		await page.screenshot({
			path: path.join(OUT, 'shift-work-nurse-calendar-night-desktop-full.png'),
			fullPage: true,
		})
		await page.screenshot({
			path: path.join(
				OUT,
				'shift-work-nurse-calendar-night-desktop-viewport.png',
			),
		})
		await page
			.getByTestId('nurse-template-select')
			.selectOption('rotating-8h-den')
		await page.screenshot({
			path: path.join(
				OUT,
				'shift-work-nurse-calendar-rotating-desktop-full.png',
			),
			fullPage: true,
		})
		await page.screenshot({
			path: path.join(
				OUT,
				'shift-work-nurse-calendar-rotating-desktop-viewport.png',
			),
		})
		await page.setViewportSize({ width: 390, height: 844 })
		await page.goto('/shift-work/nurse')
		await page.screenshot({
			path: path.join(OUT, 'shift-work-nurse-mobile-full.png'),
			fullPage: true,
		})
		await page.screenshot({
			path: path.join(OUT, 'shift-work-nurse-mobile-viewport.png'),
		})
		await page.goto('/shift-work/nurse/calendar')
		await page.screenshot({
			path: path.join(OUT, 'shift-work-nurse-calendar-mobile-full.png'),
			fullPage: true,
		})
		await page.screenshot({
			path: path.join(OUT, 'shift-work-nurse-calendar-mobile-viewport.png'),
		})
	})
})
