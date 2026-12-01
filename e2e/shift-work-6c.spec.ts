/**
 * Phase 6C — English completeness + Australian FIFO adaptation smoke.
 */

import { test, expect } from '@playwright/test'
import path from 'node:path'
import fs from 'node:fs'

const OUT = path.join(process.cwd(), 'qa-artifacts', 'phase-6c')

test.beforeAll(() => {
	fs.mkdirSync(OUT, { recursive: true })
})

test.describe('Phase 6C EN/AU localization', () => {
	test.setTimeout(120_000)

	test('week-start preference reorders weekday headers without breaking calendar', async ({
		page,
	}) => {
		await page.goto('/shift-work/calendar')
		await page.getByRole('button', { name: /^Month$/i }).click()
		const advanced = page.locator('details').filter({
			has: page.getByText(/More settings/i),
		})
		await advanced.locator('summary').click()
		const weekStart = page.getByTestId('shift-work-week-start')
		await expect(weekStart).toBeVisible()
		await weekStart.selectOption('0')
		await expect(weekStart).toHaveValue('0')
		// Sunday-first header: first weekday columnheader becomes Sun.
		await expect(
			page.getByRole('columnheader').first(),
		).toHaveText(/Sun/i)
		await weekStart.selectOption('1')
		await expect(
			page.getByRole('columnheader').first(),
		).toHaveText(/Mon/i)
	})

	test('FIFO hub and long-swing pages expose AU roster vocabulary', async ({
		page,
	}) => {
		await page.goto('/shift-work/fifo')
		await expect(
			page.getByRole('heading', { name: /FIFO roster terms used here/i }),
		).toBeVisible()
		await expect(page.getByText(/On-site swing/i).first()).toBeVisible()
		await expect(page.getByTestId('fifo-roster-comparison')).toBeVisible()
		await expect(page.getByText(/weeks on \/ weeks off/i).first()).toBeVisible()

		await page.goto('/shift-work/schedules/14-on-14-off')
		await expect(page.getByText(/FIFO/i).first()).toBeVisible()
		await expect(page.getByText(/on-site swing/i).first()).toBeVisible()
	})

	test('de Shift Work routes remain unavailable; FIFO stays EN-only after 6D', async ({
		page,
	}) => {
		// Phase 6D publishes selected pt-BR pages; FIFO and German stay 404.
		for (const route of [
			'/pt-BR/shift-work/fifo',
			'/de/shift-work',
			'/de/shift-work/fifo',
		]) {
			const response = await page.goto(route)
			expect(response?.status()).toBe(404)
		}
	})

	test('desktop and mobile screenshots for enriched AU surfaces', async ({
		page,
	}) => {
		const shots = [
			{ name: 'fifo-hub', path: '/shift-work/fifo' },
			{ name: 'fifo-calendar', path: '/shift-work/fifo/calendar' },
			{ name: 'calendar-2027', path: '/shift-work/calendar-2027' },
			{ name: 'days-off-together', path: '/shift-work/tools/days-off-together' },
			{ name: '14-on-14-off', path: '/shift-work/schedules/14-on-14-off' },
		] as const

		for (const shot of shots) {
			await page.setViewportSize({ width: 1280, height: 900 })
			await page.goto(shot.path)
			await page.screenshot({
				path: path.join(OUT, `${shot.name}-desktop-viewport.png`),
			})
			await page.screenshot({
				path: path.join(OUT, `${shot.name}-desktop-full.png`),
				fullPage: true,
			})

			await page.setViewportSize({ width: 390, height: 844 })
			await page.goto(shot.path)
			await page.screenshot({
				path: path.join(OUT, `${shot.name}-mobile-viewport.png`),
			})
			await page.screenshot({
				path: path.join(OUT, `${shot.name}-mobile-full.png`),
				fullPage: true,
			})
		}
	})
})
