/**
 * Phase 4B / 4B.1 — Firefighter profession hub and calendar tool.
 */

import { test, expect } from '@playwright/test'
import path from 'node:path'
import fs from 'node:fs'

const OUT = path.join(process.cwd(), 'qa-artifacts', 'phase-4b')
const ROUTES = [
	'/shift-work/firefighter',
	'/shift-work/firefighter/calendar',
] as const

test.beforeAll(() => {
	fs.mkdirSync(OUT, { recursive: true })
})

test.describe('Shift Work 4B firefighter tools', () => {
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

	test('firefighter hub SSR includes crew offsets and sources', async ({
		browser,
	}) => {
		const context = await browser.newContext({ javaScriptEnabled: false })
		const page = await context.newPage()
		await page.goto('/shift-work/firefighter')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Firefighter shift calendar',
			}),
		).toBeVisible()
		await expect(page.getByText(/Crew A/i).first()).toBeVisible()
		await expect(page.getByText(/A=0, B=2, C=4/i).first()).toBeVisible()
		await expect(page.getByText(/unifiedfireut\.gov/i)).toBeVisible()
		await expect(
			page.getByRole('link', { name: /Open firefighter calendar/i }),
		).toBeVisible()
		await context.close()
	})

	test('firefighter calendar exposes crew picker and collapsed all-crew overview', async ({
		page,
	}) => {
		await page.goto('/shift-work/firefighter/calendar')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Firefighter platoon calendar',
			}),
		).toBeVisible()

		const presetSelect = page.getByTestId('shift-work-preset-select')
		await expect(presetSelect).toHaveValue('24-on-48-off')
		const presetValues = await presetSelect.evaluate((el) =>
			Array.from((el as HTMLSelectElement).options).map(
				(option) => option.value,
			),
		)
		expect(presetValues).toEqual([
			'24-on-48-off',
			'48-on-96-off',
			'24-on-72-off',
		])

		await expect(page.getByTestId('firefighter-crew-A')).toHaveAttribute(
			'aria-checked',
			'true',
		)
		await expect(page.getByTestId('firefighter-crew-A')).toHaveText(/Crew A/)
		await expect(page.getByTestId('firefighter-crew-labels')).toHaveAttribute(
			'data-crew-count',
			'3',
		)

		const allCrew = page.getByTestId('firefighter-all-crew-overview')
		await expect(allCrew).toBeVisible()
		expect(await allCrew.evaluate((el) => (el as HTMLDetailsElement).open)).toBe(
			false,
		)

		await page.getByTestId('firefighter-crew-B').click()
		await expect(page.getByTestId('firefighter-crew-B')).toHaveAttribute(
			'aria-checked',
			'true',
		)

		await page.getByTestId('shift-work-preset-select').selectOption(
			'24-on-72-off',
		)
		await expect(page.getByTestId('firefighter-crew-labels')).toHaveAttribute(
			'data-crew-count',
			'4',
		)
		await expect(page.getByTestId('firefighter-crew-D')).toBeVisible()
		await page.getByTestId('firefighter-crew-D').click()
		await expect(page.getByTestId('firefighter-crew-D')).toHaveAttribute(
			'aria-checked',
			'true',
		)
		await expect(allCrew).toHaveAttribute('data-crew-count', '4')

		await page.getByTestId('shift-work-preset-select').selectOption(
			'48-on-96-off',
		)
		await expect(page.getByTestId('firefighter-crew-labels')).toHaveAttribute(
			'data-crew-count',
			'3',
		)
		await expect(page.getByTestId('firefighter-crew-D')).toHaveCount(0)

		await allCrew.locator('summary').click()
		expect(await allCrew.evaluate((el) => (el as HTMLDetailsElement).open)).toBe(
			true,
		)
		await expect(page.getByText(/Duty starts this day/i)).toBeVisible()
		await expect(
			page.getByText(/does not mean both crews are on duty/i),
		).toBeVisible()

		await expect(page.getByRole('heading', { name: 'Related pages' })).toHaveCount(
			1,
		)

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

	test('generic 24/48 page still works and links to firefighter hub', async ({
		page,
	}) => {
		await page.goto('/shift-work/schedules/24-48')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: '24/48 shift schedule calendar',
			}),
		).toBeVisible()
		await expect(
			page.getByRole('link', { name: /Firefighter/i }).first(),
		).toBeVisible()
		const robots = await page
			.locator('meta[name="robots"]')
			.getAttribute('content')
		expect(robots || '').toMatch(/\bindex\b/i)
		expect(robots || '').not.toMatch(/noindex/i)
	})

	test('desktop and mobile screenshots including 48/96 and Crew D', async ({
		page,
	}) => {
		const shots: { name: string; width: number; height: number; setup: () => Promise<void> }[] = [
			{
				name: 'hub-desktop',
				width: 1280,
				height: 900,
				setup: async () => {
					await page.goto('/shift-work/firefighter')
				},
			},
			{
				name: 'hub-mobile-390',
				width: 390,
				height: 844,
				setup: async () => {
					await page.goto('/shift-work/firefighter')
				},
			},
			{
				name: 'hub-mobile-320',
				width: 320,
				height: 720,
				setup: async () => {
					await page.goto('/shift-work/firefighter')
				},
			},
			{
				name: 'calendar-initial-desktop',
				width: 1280,
				height: 900,
				setup: async () => {
					await page.goto('/shift-work/firefighter/calendar')
				},
			},
			{
				name: 'calendar-main-desktop',
				width: 1280,
				height: 900,
				setup: async () => {
					await page.goto('/shift-work/firefighter/calendar')
					await page.getByTestId('shift-work-stats').scrollIntoViewIfNeeded()
				},
			},
			{
				name: 'calendar-all-crew-expanded-desktop',
				width: 1280,
				height: 900,
				setup: async () => {
					await page.goto('/shift-work/firefighter/calendar')
					await page.getByTestId('firefighter-all-crew-overview').locator('summary').click()
					await page.getByTestId('firefighter-all-crew-overview').scrollIntoViewIfNeeded()
				},
			},
			{
				name: 'calendar-48-96-desktop',
				width: 1280,
				height: 900,
				setup: async () => {
					await page.goto('/shift-work/firefighter/calendar')
					await page.getByTestId('shift-work-preset-select').selectOption('48-on-96-off')
					await page.getByTestId('firefighter-crew-B').click()
				},
			},
			{
				name: 'calendar-24-72-crew-d-desktop',
				width: 1280,
				height: 900,
				setup: async () => {
					await page.goto('/shift-work/firefighter/calendar')
					await page.getByTestId('shift-work-preset-select').selectOption('24-on-72-off')
					await page.getByTestId('firefighter-crew-D').click()
				},
			},
			{
				name: 'calendar-mobile-390',
				width: 390,
				height: 844,
				setup: async () => {
					await page.goto('/shift-work/firefighter/calendar')
				},
			},
			{
				name: 'calendar-mobile-320',
				width: 320,
				height: 720,
				setup: async () => {
					await page.goto('/shift-work/firefighter/calendar')
				},
			},
			{
				name: 'calendar-all-crew-expanded-mobile-390',
				width: 390,
				height: 844,
				setup: async () => {
					await page.goto('/shift-work/firefighter/calendar')
					await page.getByTestId('firefighter-all-crew-overview').locator('summary').click()
					await page.getByTestId('firefighter-all-crew-overview').scrollIntoViewIfNeeded()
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

		// Preserve earlier naming used in Phase 4B handoff docs.
		await page.setViewportSize({ width: 1280, height: 900 })
		await page.goto('/shift-work/firefighter')
		await page.screenshot({
			path: path.join(OUT, 'shift-work-firefighter-desktop-full.png'),
			fullPage: true,
		})
		await page.screenshot({
			path: path.join(OUT, 'shift-work-firefighter-desktop-viewport.png'),
		})
		await page.goto('/shift-work/firefighter/calendar')
		await page.screenshot({
			path: path.join(OUT, 'shift-work-firefighter-calendar-desktop-full.png'),
			fullPage: true,
		})
		await page.screenshot({
			path: path.join(
				OUT,
				'shift-work-firefighter-calendar-desktop-viewport.png',
			),
		})
		await page.setViewportSize({ width: 390, height: 844 })
		await page.goto('/shift-work/firefighter')
		await page.screenshot({
			path: path.join(OUT, 'shift-work-firefighter-mobile-full.png'),
			fullPage: true,
		})
		await page.screenshot({
			path: path.join(OUT, 'shift-work-firefighter-mobile-viewport.png'),
		})
		await page.goto('/shift-work/firefighter/calendar')
		await page.screenshot({
			path: path.join(OUT, 'shift-work-firefighter-calendar-mobile-full.png'),
			fullPage: true,
		})
		await page.screenshot({
			path: path.join(
				OUT,
				'shift-work-firefighter-calendar-mobile-viewport.png',
			),
		})
	})
})
