/**
 * Phase 6D — Brazilian Portuguese localization smoke, screenshots, privacy.
 */

import { test, expect } from '@playwright/test'
import path from 'node:path'
import fs from 'node:fs'

const OUT = path.join(process.cwd(), 'qa-artifacts', 'phase-6d')

test.beforeAll(() => {
	fs.mkdirSync(OUT, { recursive: true })
})

test.describe('Phase 6D pt-BR localization', () => {
	test.setTimeout(180_000)

	test('selected pt-BR routes render Portuguese chrome and H1', async ({
		page,
	}) => {
		const response = await page.goto('/pt-BR/shift-work')
		expect(response?.status()).toBe(200)
		await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: /Ferramentas de Escala de Trabalho/i,
			}),
		).toBeVisible()
		await expect(
			page.getByRole('link', { name: /Abrir calendário de escalas/i }),
		).toBeVisible()
		// Privacy: no analytics/tracking scripts on Shift Work surface.
		await expect(
			page.locator('meta[name="first-calc-tracking"]'),
		).toHaveAttribute('content', 'disabled')
	})

	test('localized calendar slug rewrites and shows Portuguese UI', async ({
		page,
	}) => {
		const response = await page.goto('/pt-BR/shift-work/calendario')
		expect(response?.status()).toBe(200)
		await expect(page.getByText(/Monte um padrão rotativo/i)).toBeVisible()
		await expect(
			page.getByRole('button', { name: /Compartilhar|Share/i }).first(),
		).toBeVisible()
	})

	test('unimplemented locale/page pairs 404', async ({ page }) => {
		for (const route of [
			'/pt-BR/shift-work/fifo',
			'/pt-BR/shift-work/escalas/14-on-14-off',
			'/pt-BR/shift-work/escalas/48-96',
			'/de/shift-work/schichtplaene/14-on-14-off',
			'/ru/shift-work',
		]) {
			const response = await page.goto(route)
			expect(response?.status()).toBe(404)
		}
	})

	test('EN ↔ pt-BR language switch preserves calendar workspace', async ({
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
		// Allow debounced localStorage persistence before hard language navigation.
		await page.waitForTimeout(1200)

		await page.locator('header select').selectOption('pt-BR')
		await page.waitForURL(/\/pt-BR\/shift-work\/calendario/)
		await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
		// Wait for workspace hydration after mount (locale default is Monday).
		await expect
			.poll(async () => {
				const advancedPt = page.locator('details').filter({
					has: page.getByText(/Mais configurações|More settings/i),
				})
				if (!(await advancedPt.count())) return 'no-panel'
				if (!(await advancedPt.evaluate((el) => (el as HTMLDetailsElement).open))) {
					await advancedPt.locator('summary').click()
				}
				return page.getByTestId('shift-work-week-start').inputValue()
			})
			.toBe('0')
	})

	test('English pages remain functional', async ({ page }) => {
		await page.goto('/shift-work')
		await expect(
			page.getByRole('heading', { level: 1, name: /Shift Work Tools/i }),
		).toBeVisible()
		await page.goto('/shift-work/fifo')
		await expect(
			page.getByRole('heading', { name: /FIFO roster/i }).first(),
		).toBeVisible()
	})

	test('desktop and mobile screenshots for representative pt-BR pages', async ({
		page,
	}) => {
		const shots = [
			{ name: 'hub', path: '/pt-BR/shift-work' },
			{ name: 'calendario', path: '/pt-BR/shift-work/calendario' },
			{ name: 'escala-4x4', path: '/pt-BR/shift-work/escalas/4-on-4-off' },
			{
				name: 'folgas-em-comum',
				path: '/pt-BR/shift-work/ferramentas/folgas-em-comum',
			},
			{ name: 'metodologia', path: '/pt-BR/shift-work/metodologia' },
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

	test('localized PDF export produces downloadable Portuguese source link', async ({
		page,
	}) => {
		await page.goto('/pt-BR/shift-work/calendario')
		if (!(await page.getByTestId('shift-work-export-pdf').count())) {
			await page.getByTestId('shift-work-export-panel-toggle').click()
		}
		await expect(page.getByTestId('shift-work-export-pdf')).toBeVisible()
		const downloadPromise = page.waitForEvent('download', { timeout: 60_000 })
		await page.getByTestId('shift-work-export-pdf').click()
		const download = await downloadPromise
		const target = path.join(OUT, 'sample-calendario-pt-BR.pdf')
		await download.saveAs(target)
		expect(fs.existsSync(target)).toBe(true)
		const bytes = fs.readFileSync(target)
		const latin = bytes.toString('latin1')
		expect(latin.startsWith('%PDF')).toBe(true)
		expect(latin).toContain('first-calc.com/pt-BR/shift-work/calendario')
	})
})
