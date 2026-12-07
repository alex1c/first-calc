/**
 * Phase W6 Morse trainer and practice smoke.
 * Covers localized routes, noindex, local progress, and mobile layout.
 */

import { expect, test } from '@playwright/test'
import { MORSE_UI_LOCALES, morseLocalePath } from '../lib/morse-code/paths'

test.describe('Morse Code W6', () => {
	test('all 20 new localized trainer and practice routes are available and indexable', async ({
		page,
	}) => {
		for (const locale of MORSE_UI_LOCALES) {
			for (const tool of ['trainer', 'practice'] as const) {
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
				).toHaveAttribute(
					'href',
					`https://first-calc.com${path}`,
				)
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
			/https:\/\/first-calc\.com\/id\/morse-code\/practice/,
		)
		expect(body).not.toMatch(/\/hi\/morse-code/)
	})

	test('existing Morse hub remains indexable and links to the new tools', async ({
		page,
	}) => {
		await page.goto('/morse-code')
		await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
			'content',
			/index,\s*follow/i,
		)
		await expect(
			page.getByRole('link', { name: 'Open trainer' }),
		).toHaveAttribute('href', '/morse-code/trainer')
		await expect(
			page.getByRole('link', { name: 'Open practice' }),
		).toHaveAttribute('href', '/morse-code/practice')
	})

	test('trainer lesson progress stays local and does not enter the URL', async ({
		page,
	}) => {
		await page.goto('/morse-code/trainer')
		await expect(
			page.getByRole('heading', { level: 1, name: 'Morse Code Trainer' }),
		).toBeVisible()
		await page.getByRole('button', { name: /Lesson 1: E and T/ }).click()
		await expect(
			page.getByRole('heading', { name: 'New characters' }),
		).toBeVisible()
		await page.getByRole('button', { name: 'Play character' }).click()
		await page.getByRole('button', { name: 'Continue' }).click()
		await page.getByRole('button', { name: 'Continue' }).click()
		await expect(page.getByRole('button', { name: 'Replay' })).toBeVisible()
		expect(page.url()).toBe('http://localhost:3000/morse-code/trainer')
		const stored = await page.evaluate(() =>
			window.localStorage.getItem('first-calc:morse-code:progress:v1'),
		)
		expect(stored).toBeTruthy()
	})

	test('practice can start a digit session, replay, and check an answer', async ({
		page,
	}) => {
		await page.goto('/ru/morse-code/practice')
		await page.getByLabel('Цифры').check()
		await expect(page.getByLabel('Длина сессии')).toHaveValue('10')
		await page.getByRole('button', { name: 'Начать практику' }).click()
		await expect(page.getByRole('button', { name: 'Повторить' })).toBeVisible()
		await page.getByRole('button', { name: 'Повторить' }).click()
		await page.getByLabel('Ваш ответ').fill('0')
		await page.getByRole('button', { name: 'Проверить ответ' }).click()
		await expect(page.locator('[role="status"]')).toBeVisible()
		expect(page.url()).toBe('http://localhost:3000/ru/morse-code/practice')
	})

	test('trainer and practice remain usable on a mobile viewport', async ({
		page,
	}) => {
		await page.setViewportSize({ width: 390, height: 844 })
		await page.goto('/morse-code/trainer')
		await expect(page.locator('[data-morse-trainer]')).toBeVisible()
		await page.goto('/morse-code/practice')
		await expect(page.locator('[data-morse-practice]')).toBeVisible()
		const overflow = await page.evaluate(
			() => document.documentElement.scrollWidth > window.innerWidth + 1,
		)
		expect(overflow).toBe(false)
	})
})
