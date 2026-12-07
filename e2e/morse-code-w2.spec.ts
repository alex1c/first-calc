/**
 * Phase W2 Morse hub / translator / alphabet — EN/RU, privacy, mobile.
 */

import { expect, test } from '@playwright/test'

async function assertPlatformVendorDefaults (
	page: import('@playwright/test').Page,
) {
	await expect(page.locator('html')).toHaveAttribute(
		'data-privacy-surface',
		'morse-code',
	)
	await expect(page.locator('html')).toHaveAttribute(
		'data-analytics-policy',
		/option-b|prior-opt-in/,
	)
	// Localhost is outside the production hostname allowlist, so Metrika
	// stays unmounted unless a test explicitly enables loopback delivery.
	await expect(page.locator('#yandex-metrika')).toHaveCount(0)
	await expect(page.locator('script[src*="mc.yandex.ru"]')).toHaveCount(0)
	await expect(page.locator('script[src*="yandex.ru/ads"]')).toHaveCount(0)
}

test.describe('Morse Code W2', () => {
	test('EN hub, translator SOS, alphabet search', async ({ page }) => {
		await page.goto('/morse-code')
		await expect(
			page.getByRole('heading', { level: 1, name: 'Morse Code Tools' }),
		).toBeVisible()
		await assertPlatformVendorDefaults(page)
		await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
			'content',
			/index,\s*follow/i,
		)

		await page.getByRole('link', { name: 'Open translator' }).click()
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Morse Code Translator',
			}),
		).toBeVisible()
		const translatorInput = page.locator('#morse-translator-input')
		await expect(translatorInput).toBeVisible()
		// Retry until the client translator has hydrated and examples work.
		await expect(async () => {
			await page.getByRole('button', { name: 'SOS', exact: true }).click()
			await expect(translatorInput).toHaveValue('SOS')
		}).toPass({ timeout: 10_000 })
		await expect(page.locator('#morse-translator-output')).toHaveValue(
			'... --- ...',
		)

		await page.goto('/morse-code/alphabet')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Morse Code Alphabet',
			}),
		).toBeVisible()
		const search = page.getByLabel('Search alphabet')
		await expect(search).toBeVisible()
		await expect(async () => {
			await search.fill('Ж')
			await expect(page.getByRole('button', { name: 'Ж' })).toBeVisible()
		}).toPass({ timeout: 10_000 })
		await page.getByRole('button', { name: 'Ж' }).click()
		await expect(page.getByText('...-', { exact: true }).first()).toBeVisible()
	})

	test('RU translator uses Russian copy and Cyrillic encode', async ({
		page,
	}) => {
		await page.goto('/ru/morse-code/translator')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Переводчик азбуки Морзе',
			}),
		).toBeVisible()
		await assertPlatformVendorDefaults(page)
		const ruInput = page.locator('#morse-translator-input')
		await expect(async () => {
			await page.getByRole('button', { name: 'ПРИВЕТ' }).click()
			await expect(ruInput).toHaveValue('ПРИВЕТ')
		}).toPass({ timeout: 10_000 })
		await expect(page.locator('#morse-translator-output')).toHaveValue(
			'.--. .-. .. .-- . -',
		)
	})

	test('header Morse link and existing calculators nav still work', async ({
		page,
	}) => {
		await page.goto('/')
		await page
			.getByLabel('Primary')
			.getByRole('link', { name: 'Morse Code' })
			.click()
		await expect(page).toHaveURL(/\/morse-code\/?$/)
		await page
			.getByLabel('Primary')
			.getByRole('link', { name: 'Calculators' })
			.click()
		await expect(page).toHaveURL(/\/calculators/)
	})

	test('mobile translator layout stays usable', async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 })
		await page.goto('/morse-code/translator')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Morse Code Translator',
			}),
		).toBeVisible()
		const mobileInput = page.locator('#morse-translator-input')
		await expect(mobileInput).toBeVisible()
		await expect(async () => {
			await mobileInput.fill('HI')
			await expect(page.locator('#morse-translator-output')).toHaveValue(
				'.... ..',
			)
		}).toPass({ timeout: 10_000 })
	})
})
