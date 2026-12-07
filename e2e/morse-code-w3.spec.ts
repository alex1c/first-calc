/**
 * Phase W3 Morse audio generator, playback controls, Share, EN/RU, mobile.
 * Automated checks cover scheduling UI state, not audible output.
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
	await expect(page.locator('#yandex-metrika')).toHaveCount(0)
	await expect(page.locator('script[src*="mc.yandex.ru"]')).toHaveCount(0)
	await expect(page.locator('script[src*="yandex.ru/ads"]')).toHaveCount(0)
}

test.describe('Morse Code W3', () => {
	test('EN hub links to audio generator and share stays URL-only', async ({
		page,
	}) => {
		await page.goto('/morse-code')
		await expect(
			page.getByRole('heading', { level: 1, name: 'Morse Code Tools' }),
		).toBeVisible()
		await assertPlatformVendorDefaults(page)
		await page.getByRole('link', { name: 'Open audio generator' }).click()
		await expect(page).toHaveURL(/\/morse-code\/audio-generator\/?$/)
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Morse Code Audio Generator',
			}),
		).toBeVisible()
		await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
			'content',
			/index,\s*follow/i,
		)
		await expect(page.getByRole('button', { name: 'Play' })).toBeDisabled()
		const audioInput = page.locator('#morse-audio-input')
		await expect(async () => {
			await page.getByRole('button', { name: 'SOS', exact: true }).click()
			await expect(audioInput).toHaveValue('SOS')
		}).toPass({ timeout: 10_000 })
		await expect(page.locator('[data-morse-duration]')).toContainText(
			'Estimated duration:',
		)
		await expect(page.getByRole('button', { name: 'Play' })).toBeEnabled()
		await page.getByRole('button', { name: 'Play' }).click()
		await expect(page.locator('[data-morse-playing="true"]')).toHaveCount(1)
		await page.getByRole('button', { name: 'Stop' }).click()
		await expect(page.locator('[data-morse-playing="false"]')).toHaveCount(1)
		await expect(page.getByRole('button', { name: 'Play' })).toBeEnabled()
		await page.getByRole('button', { name: 'Copy tool link' }).click()
		await expect(page).toHaveURL(/\/morse-code\/audio-generator\/?$/)
		expect(page.url()).not.toMatch(/[?#]/)
	})

	test('translator and alphabet reuse playback controls', async ({
		page,
	}) => {
		await page.goto('/morse-code/translator')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Morse Code Translator',
			}),
		).toBeVisible()
		await expect(async () => {
			await page.getByRole('button', { name: 'SOS', exact: true }).click()
			await expect(page.locator('#morse-translator-input')).toHaveValue(
				'SOS',
			)
		}).toPass({ timeout: 10_000 })
		await expect(page.getByRole('button', { name: 'Play' })).toBeEnabled()

		await page.goto('/morse-code/alphabet')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Morse Code Alphabet',
			}),
		).toBeVisible()
		await page.getByRole('button', { name: 'A', exact: true }).click()
		await expect(page.getByRole('button', { name: 'Play' })).toBeEnabled()
	})

	test('RU audio generator uses Russian copy', async ({ page }) => {
		await page.goto('/ru/morse-code/audio-generator')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Генератор звука азбуки Морзе',
			}),
		).toBeVisible()
		await assertPlatformVendorDefaults(page)
		await expect(async () => {
			await page.getByRole('button', { name: 'ПРИВЕТ' }).click()
			await expect(page.locator('#morse-audio-input')).toHaveValue('ПРИВЕТ')
		}).toPass({ timeout: 10_000 })
		await expect(
			page.getByRole('button', { name: 'Воспроизвести' }),
		).toBeEnabled()
	})

	test('mobile audio generator layout stays usable', async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 })
		await page.goto('/morse-code/audio-generator')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: 'Morse Code Audio Generator',
			}),
		).toBeVisible()
		const mobileInput = page.locator('#morse-audio-input')
		await expect(async () => {
			await mobileInput.fill('HI')
			await expect(page.getByRole('button', { name: 'Play' })).toBeEnabled()
		}).toPass({ timeout: 10_000 })
		await expect(page.getByRole('button', { name: 'Download WAV' })).toBeVisible()
	})
})
