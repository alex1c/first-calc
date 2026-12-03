/**
 * Phase 4E.1 — Professional tools internal quality gate (a11y, advanced fields, privacy).
 */

import { test, expect } from '@playwright/test'
import path from 'node:path'
import fs from 'node:fs'

const OUT = path.join(process.cwd(), 'qa-artifacts', 'phase-4e1')

test.beforeAll(() => {
	fs.mkdirSync(OUT, { recursive: true })
})

test.describe('Shift Work 4E.1 quality gate', () => {
	test('month calendar exposes ARIA rows and arrow-key day navigation', async ({
		page,
	}) => {
		await page.goto('/shift-work/nurse/calendar')
		await page.getByRole('button', { name: /^Month$/i }).click()

		const grid = page.getByRole('grid', { name: /Shift calendar/i })
		await expect(grid).toBeVisible()
		await expect(grid.getByRole('row').first()).toBeVisible()
		await expect(grid.getByRole('columnheader').first()).toBeVisible()
		await expect(grid.getByRole('gridcell').first()).toBeVisible()

		const firstCell = page.getByTestId('shift-work-day-cell').first()
		await firstCell.focus()
		const before = await firstCell.getAttribute('data-date')
		await page.keyboard.press('ArrowRight')
		const focused = page.locator('[data-testid="shift-work-day-cell"]:focus')
		await expect(focused).toBeVisible()
		const after = await focused.getAttribute('data-date')
		expect(after).toBeTruthy()
		expect(after).not.toEqual(before)

		const styles = await focused.evaluate((el) => {
			const computed = window.getComputedStyle(el)
			return {
				outline: computed.outline,
				outlineWidth: computed.outlineWidth,
				boxShadow: computed.boxShadow,
			}
		})
		const hasFocusCue =
			(styles.outline && styles.outline !== 'none') ||
			(styles.outlineWidth && styles.outlineWidth !== '0px') ||
			(styles.boxShadow && styles.boxShadow !== 'none')
		expect(hasFocusCue).toBe(true)
	})

	test('custom draft Advanced start/duration show effective values, not stale preset fields', async ({
		page,
	}) => {
		await page.goto('/shift-work/nurse/calendar')
		await page.getByText('More settings').click()
		const start = page.getByTestId('shift-work-advanced-start')
		const duration = page.getByTestId('shift-work-advanced-duration')
		await expect(start).toHaveValue('07:00')
		await expect(duration).toHaveValue('12')

		await page
			.getByTestId('nurse-template-select')
			.selectOption('rotating-8h-den')
		await page.getByText('More settings').click()
		await expect(start).toHaveAttribute('data-effective-mixed', 'true')
		await expect(start).toHaveValue(/Mixed \(/)
		await expect(duration).toHaveValue(/Mixed \(/)
		await expect(start).not.toHaveValue('07:00')
		await expect(duration).not.toHaveValue('12')
	})

	test('FIFO Advanced fields and Home overnight occupancy stay consistent', async ({
		page,
	}) => {
		await page.goto('/shift-work/fifo/calendar')
		await page.getByRole('button', { name: /^Month$/i }).click()
		await page.getByText('More settings').click()
		await expect(page.getByTestId('shift-work-advanced-start')).toHaveValue(
			'08:00',
		)
		await expect(page.getByTestId('shift-work-advanced-duration')).toHaveValue(
			'12',
		)
		await expect(page.getByTestId('shift-work-fifo-roster-stats')).toBeVisible()
		await expect(page.getByTestId('shift-work-edit-schedule')).toBeVisible()
	})

	test('privacy surface has no Metrika/Ads scripts on profession tools', async ({
		page,
	}) => {
		for (const route of [
			'/shift-work/firefighter/calendar',
			'/shift-work/nurse/calendar',
			'/shift-work/fifo/calendar',
		]) {
			await page.goto(route)
			await expect(page.locator('html')).toHaveAttribute(
				'data-privacy-surface',
				'shift-work',
			)
			await expect(page.locator('script[src*="mc.yandex.ru"]')).toHaveCount(0)
			await expect(page.locator('script[src*="yandex.ru/ads"]')).toHaveCount(0)
			const robots = await page
				.locator('meta[name="robots"]')
				.getAttribute('content')
			expect(robots || '').toMatch(/\bindex\b/i)
			expect(robots || '').toMatch(/index/i)
			expect(robots || '').not.toMatch(/noindex/i)
		}
	})

	test('responsive screenshots across profession tools', async ({ page }) => {
		const shots: {
			name: string
			width: number
			height: number
			setup: () => Promise<void>
		}[] = [
			{
				name: 'firefighter-month-1440',
				width: 1440,
				height: 900,
				setup: async () => {
					await page.goto('/shift-work/firefighter/calendar')
				},
			},
			{
				name: 'nurse-month-768',
				width: 768,
				height: 1024,
				setup: async () => {
					await page.goto('/shift-work/nurse/calendar')
					await page.getByRole('button', { name: /^Month$/i }).click()
					await page.getByText('More settings').click()
				},
			},
			{
				name: 'fifo-year-390',
				width: 390,
				height: 844,
				setup: async () => {
					await page.goto('/shift-work/fifo/calendar')
				},
			},
			{
				name: 'fifo-month-320',
				width: 320,
				height: 720,
				setup: async () => {
					await page.goto('/shift-work/fifo/calendar')
					await page.getByRole('button', { name: /^Month$/i }).click()
					await page.getByText('More settings').click()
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
	})
})
