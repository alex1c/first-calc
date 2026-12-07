/**
 * Phase W7 Morse Koch and Farnsworth smoke.
 * After release approval the 20 routes are indexable and sitemap-included.
 */

import { expect, test } from '@playwright/test'
import { MORSE_UI_LOCALES, morseLocalePath } from '../lib/morse-code/paths'

test.describe('Morse Code W7', () => {
	test('all 20 new localized Koch and Farnsworth routes are available and indexable', async ({
		page,
	}) => {
		for (const locale of MORSE_UI_LOCALES) {
			for (const tool of [
				'kochTrainer',
				'farnsworthTrainer',
			] as const) {
				const path = morseLocalePath(locale, tool)
				const response = await page.goto(path)
				expect(response?.status(), path).toBe(200)
				await expect(page.locator('h1')).toBeVisible()
				await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
					'content',
					/index,\s*follow/i,
				)
				await expect(
					page.locator('link[rel="canonical"]'),
				).toHaveAttribute('href', `https://first-calc.com${path}`)
				await expect(
					page.locator('link[rel="alternate"][hreflang="en"]'),
				).toHaveCount(1)
				await expect(
					page.locator('link[rel="alternate"][hreflang="id"]'),
				).toHaveCount(1)
				await expect(
					page.locator('script[type="application/ld+json"]'),
				).toHaveCount(3)
				await expect(
					page.locator('[data-privacy-surface="morse-code"]'),
				).toHaveCount(1)
			}
		}

		const sitemap = await page.request.get('/sitemap.xml')
		expect(sitemap.ok()).toBeTruthy()
		const body = await sitemap.text()
		expect(body).toMatch(/https:\/\/first-calc\.com\/morse-code\/trainer/)
		expect(body).toMatch(
			/https:\/\/first-calc\.com\/morse-code\/koch-trainer/,
		)
		expect(body).toMatch(
			/https:\/\/first-calc\.com\/id\/morse-code\/farnsworth-trainer/,
		)
		expect(body).not.toMatch(/\/hi\/morse-code/)
	})

	test('hub links to Koch and Farnsworth trainers', async ({ page }) => {
		await page.goto('/morse-code')
		await expect(
			page.getByRole('link', { name: 'Open Koch trainer' }),
		).toHaveAttribute('href', '/morse-code/koch-trainer')
		await expect(
			page.getByRole('link', { name: 'Open Farnsworth trainer' }),
		).toHaveAttribute('href', '/morse-code/farnsworth-trainer')
	})

	test('Koch setup shows unlocked characters and starts a session without URL leakage', async ({
		page,
	}) => {
		await page.goto('/morse-code/koch-trainer')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Koch Morse Trainer',
			}),
		).toBeVisible()
		await expect(page.getByText(/Unlocked characters:/i)).toBeVisible()
		await page.getByRole('button', { name: 'Start Koch session' }).click()
		await expect(page.getByRole('button', { name: 'Replay' })).toBeVisible()
		expect(page.url()).toBe('http://localhost:3000/morse-code/koch-trainer')
		const stored = await page.evaluate(() =>
			window.localStorage.getItem('first-calc:morse-code:progress:v1'),
		)
		expect(stored).toBeTruthy()
		expect(JSON.parse(stored!).koch.LATIN.unlockedCount).toBeGreaterThanOrEqual(
			2,
		)
	})

	test('Farnsworth shows independent speeds and gap summary on mobile width', async ({
		page,
	}) => {
		await page.setViewportSize({ width: 390, height: 844 })
		await page.goto('/ru/morse-code/farnsworth-trainer')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Тренажёр Морзе Фарнсворта',
			}),
		).toBeVisible()
		await expect(page.locator('[data-morse-farnsworth-gaps]')).toBeVisible()
		await expect(
			page.getByText('Скорость знаков', { exact: true }),
		).toBeVisible()
		await expect(
			page.getByText('Эффективная скорость', { exact: true }),
		).toBeVisible()
		await page.getByRole('button', { name: 'Начать практику Фарнсворта' }).click()
		await expect(page.getByRole('button', { name: 'Повторить' })).toBeVisible()
	})
})
