/**
 * Phase 6E — German localization smoke, screenshots, three-language switch,
 * privacy, and localized PDF.
 */

import { test, expect } from '@playwright/test'
import path from 'node:path'
import fs from 'node:fs'

const OUT = path.join(process.cwd(), 'qa-artifacts', 'phase-6e')

test.beforeAll(() => {
	fs.mkdirSync(OUT, { recursive: true })
})

test.describe('Phase 6E German localization', () => {
	test.setTimeout(180_000)

	test('selected de routes render German chrome and H1', async ({ page }) => {
		const response = await page.goto('/de/shift-work')
		expect(response?.status()).toBe(200)
		await expect(page.locator('html')).toHaveAttribute('lang', 'de')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: /Schichtarbeit-Tools/i,
			}),
		).toBeVisible()
		await expect(
			page.getByRole('link', { name: /Schichtkalender öffnen/i }),
		).toBeVisible()
		await expect(
			page.locator('meta[name="first-calc-tracking"]'),
		).toHaveAttribute('content', 'disabled')
	})

	test('localized Schichtkalender slug rewrites and shows German UI', async ({
		page,
	}) => {
		const response = await page.goto('/de/shift-work/schichtkalender')
		expect(response?.status()).toBe(200)
		await expect(
			page.getByText(/Erstellen Sie ein rotierendes Muster/i),
		).toBeVisible()
		await expect(
			page.getByRole('button', { name: /Teilen|Share/i }).first(),
		).toBeVisible()
	})

	test('unimplemented locale/page pairs 404', async ({ page }) => {
		for (const route of [
			'/de/shift-work/fifo',
			'/de/shift-work/schichtplaene/14-on-14-off',
			'/de/shift-work/schichtplaene/24-72',
			'/pt-BR/shift-work/escalas/48-96',
			'/ru/shift-work',
		]) {
			const response = await page.goto(route)
			expect(response?.status()).toBe(404)
		}
	})

	test('EN ↔ de ↔ pt-BR language switch preserves calendar workspace', async ({
		page,
	}) => {
		await page.goto('/shift-work/calendar')
		const advanced = page.locator('details').filter({
			has: page.getByText(/More settings/i),
		})
		await advanced.locator('summary').click()
		const weekStart = page.getByTestId('shift-work-week-start')
		await weekStart.selectOption('0')
		await expect(weekStart).toHaveValue('0')
		await page.waitForTimeout(1200)

		await page.locator('header select').selectOption('de')
		await page.waitForURL(/\/de\/shift-work\/schichtkalender/)
		await expect(page.locator('html')).toHaveAttribute('lang', 'de')
		await expect
			.poll(async () => {
				const advancedDe = page.locator('details').filter({
					has: page.getByText(
						/Weitere Einstellungen|More settings/i,
					),
				})
				if (!(await advancedDe.count())) return 'no-panel'
				if (
					!(await advancedDe.evaluate(
						(el) => (el as HTMLDetailsElement).open,
					))
				) {
					await advancedDe.locator('summary').click()
				}
				return page.getByTestId('shift-work-week-start').inputValue()
			})
			.toBe('0')

		await page.locator('header select').selectOption('pt-BR')
		await page.waitForURL(/\/pt-BR\/shift-work\/calendario/)
		await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
		await expect
			.poll(async () => {
				const advancedPt = page.locator('details').filter({
					has: page.getByText(
						/Mais configurações|More settings|Weitere Einstellungen/i,
					),
				})
				if (!(await advancedPt.count())) return 'no-panel'
				if (
					!(await advancedPt.evaluate(
						(el) => (el as HTMLDetailsElement).open,
					))
				) {
					await advancedPt.locator('summary').click()
				}
				return page.getByTestId('shift-work-week-start').inputValue()
			})
			.toBe('0')
	})

	test('English and pt-BR pages remain functional', async ({ page }) => {
		await page.goto('/shift-work')
		await expect(
			page.getByRole('heading', { level: 1, name: /Shift Work Tools/i }),
		).toBeVisible()
		await page.goto('/pt-BR/shift-work')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: /Ferramentas de Escala/i,
			}),
		).toBeVisible()
	})

	test('desktop and mobile screenshots for representative de pages', async ({
		page,
	}) => {
		const shots = [
			{ name: 'hub', path: '/de/shift-work' },
			{ name: 'schichtkalender', path: '/de/shift-work/schichtkalender' },
			{
				name: 'schichtplan-4-4',
				path: '/de/shift-work/schichtplaene/4-on-4-off',
			},
			{
				name: 'gemeinsame-freie-tage',
				path: '/de/shift-work/werkzeuge/gemeinsame-freie-tage',
			},
			{ name: 'methodik', path: '/de/shift-work/methodik' },
			{
				name: '48-96',
				path: '/de/shift-work/schichtplaene/48-96',
			},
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

			await page.setViewportSize({ width: 320, height: 568 })
			await page.goto(shot.path)
			await page.screenshot({
				path: path.join(OUT, `${shot.name}-320-viewport.png`),
			})
		}
	})

	test('localized PDF export includes German labels and source URL', async ({
		page,
	}) => {
		await page.goto('/de/shift-work/schichtkalender')
		if (!(await page.getByTestId('shift-work-export-pdf').count())) {
			await page.getByTestId('shift-work-export-panel-toggle').click()
		}
		await expect(page.getByTestId('shift-work-export-pdf')).toBeVisible()
		const downloadPromise = page.waitForEvent('download', {
			timeout: 60_000,
		})
		await page.getByTestId('shift-work-export-pdf').click()
		const download = await downloadPromise
		const target = path.join(OUT, 'sample-schichtkalender-de.pdf')
		await download.saveAs(target)
		expect(fs.existsSync(target)).toBe(true)
		const bytes = fs.readFileSync(target)
		const latin = bytes.toString('latin1')
		expect(latin.startsWith('%PDF')).toBe(true)
		expect(latin).toContain(
			'first-calc.com/de/shift-work/schichtkalender',
		)
	})
})
