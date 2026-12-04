/**
 * Phase 2A–2B Shift Work calendar, privacy, custom cycle, and override checks.
 */

import { expect, test } from '@playwright/test'
import { PRIVACY_SYNTHETIC_MARKERS } from '../lib/shift-work/privacy'
import path from 'node:path'
import fs from 'node:fs'

const QA_DIR_2A1 = path.join(process.cwd(), 'qa-artifacts', 'phase-2a1')
const QA_DIR_2B = path.join(process.cwd(), 'qa-artifacts', 'phase-2b')

test.describe('Shift Work calendar', () => {
	test.beforeAll(() => {
		fs.mkdirSync(QA_DIR_2A1, { recursive: true })
		fs.mkdirSync(QA_DIR_2B, { recursive: true })
	})

	test('hub and calendar render without Metrika/Ads scripts', async ({
		page,
	}) => {
		const thirdParty: string[] = []
		page.on('request', (req) => {
			const url = req.url()
			if (
				url.includes('mc.yandex.ru') ||
				url.includes('yandex.ru/ads') ||
				url.includes('yandex.ru/metrika') ||
				url.includes('webvisor')
			) {
				thirdParty.push(url)
			}
		})

		await page.goto('/shift-work')
		await expect(
			page.getByRole('heading', { level: 1, name: 'Shift Work Tools' }),
		).toBeVisible()
		await expect(page.locator('html')).toHaveAttribute(
			'data-privacy-surface',
			'shift-work',
		)
		await expect(page.locator('script[src*="mc.yandex.ru"]')).toHaveCount(0)
		await expect(page.locator('script[src*="yandex.ru/ads"]')).toHaveCount(0)

		await page.goto('/shift-work/calendar')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: /Shift Work Calendar/i,
			}),
		).toBeVisible()
		await expect(page.locator('html')).toHaveAttribute(
			'data-privacy-surface',
			'shift-work',
		)
		await expect(page.getByText(/Synthetic demo data/i)).toHaveCount(0)
		await expect(page.getByText(/PRIVACY_MARKER_/)).toHaveCount(0)

		await page
			.locator('label')
			.filter({ hasText: 'Shift pattern' })
			.locator('select')
			.selectOption('3-on-3-off')
		await page.getByRole('button', { name: /^Year$/i }).click()
		await page.getByRole('button', { name: /^Month$/i }).click()
		await page.getByRole('button', { name: /Today/i }).click()

		expect(thirdParty).toEqual([])
	})

	test('privacy markers stay test-only and do not leak with custom labels', async ({
		page,
	}) => {
		const thirdParty: string[] = []
		page.on('request', (req) => {
			const url = req.url()
			if (
				url.includes('mc.yandex.ru') ||
				url.includes('yandex.ru/ads') ||
				url.includes('yandex.ru/metrika') ||
				url.includes('webvisor')
			) {
				thirdParty.push(url)
			}
		})

		await page.goto('/shift-work/calendar')
		// Copy uses "Edit schedule" (Phase 5+ UX); keep the custom-editor heading.
		await page.getByRole('button', { name: /Edit schedule/i }).first().click()
		await expect(
			page.getByRole('heading', { name: /Custom shift pattern/i }),
		).toBeVisible()
		// Unchanged Apply is a no-op — mutate the draft so the badge appears.
		await page
			.getByTestId('shift-work-custom-editor')
			.getByRole('button', { name: /Add off day/i })
			.click()

		await page.evaluate((markers) => {
			const el = document.createElement('div')
			el.id = 'privacy-synthetic-markers'
			el.textContent = markers.join(' ')
			document.body.appendChild(el)
			document.title = `${document.title} ${markers[0]}`
		}, [...PRIVACY_SYNTHETIC_MARKERS])

		await page.getByTestId('shift-work-editor-apply').click()
		await expect(
			page.getByText('Customized schedule', { exact: true }),
		).toBeVisible()

		const markerLeak = thirdParty.some((url) =>
			PRIVACY_SYNTHETIC_MARKERS.some((marker) => url.includes(marker)),
		)
		expect(markerLeak).toBe(false)
		expect(thirdParty).toEqual([])
	})

	test('hard navigation from tracked page keeps Shift Work ads-free', async ({
		page,
	}) => {
		const calendarThirdParty: string[] = []

		/*
		 * Intercept vendor hosts so the gate proves script mount/drop without
		 * contacting production Metrika or ads endpoints.
		 */
		await page.route(
			/mc\.yandex\.(ru|com)|yandex\.ru\/ads|webvisor|an\.yandex\.ru/,
			async (route) => {
				await route.fulfill({
					status: 204,
					contentType: 'text/plain',
					body: '',
				})
			},
		)
		await page.addInitScript(() => {
			;(window as Window & {
				__FIRST_CALC_ALLOW_ANALYTICS_TEST__?: boolean
			}).__FIRST_CALC_ALLOW_ANALYTICS_TEST__ = true
		})

		await page.goto('/')
		/*
		 * Phase 7E.2+: tracked vendors load only after consent (prior opt-in)
		 * or immediately under Option B. Grant accept-all so Metrika is present
		 * on tracked before hard-nav into Shift Work.
		 */
		await expect(page.getByTestId('consent-accept-all')).toBeVisible()
		await page.getByTestId('consent-accept-all').click()
		await expect(page.locator('#yandex-metrika')).toBeAttached({
			timeout: 10000,
		})

		page.on('request', (req) => {
			if (!page.url().includes('/shift-work')) return
			const url = req.url()
			if (
				url.includes('yandex.ru/ads') ||
				url.includes('an.yandex.ru') ||
				url.includes('webvisor')
			) {
				calendarThirdParty.push(url)
			}
		})

		await page.goto('/shift-work/calendar')
		await expect(page.locator('html')).toHaveAttribute(
			'data-privacy-surface',
			'shift-work',
		)
		await expect(page.locator('script[src*="yandex.ru/ads"]')).toHaveCount(0)
		const optionB =
			(await page.locator('html').getAttribute('data-analytics-policy')) ===
			'option-b'
		if (optionB) {
			await expect(page.locator('#yandex-metrika')).toHaveCount(1)
		} else {
			await expect(page.locator('#yandex-metrika')).toHaveCount(0)
			await expect(page.locator('script[src*="mc.yandex.ru"]')).toHaveCount(0)
		}
		expect(calendarThirdParty).toEqual([])

		await page.goto('/calculators')
		await expect(page.locator('html')).not.toHaveAttribute(
			'data-privacy-surface',
			'shift-work',
		)
	})

	test('mobile menu hard-navigates into Shift Work without ads', async ({
		page,
	}) => {
		await page.setViewportSize({ width: 390, height: 844 })
		await page.addInitScript(() => {
			;(window as Window & {
				__FIRST_CALC_ALLOW_ANALYTICS_TEST__?: boolean
			}).__FIRST_CALC_ALLOW_ANALYTICS_TEST__ = true
		})
		await page.goto('/')
		await page.getByRole('button', { name: /Open menu/i }).click()
		await page
			.getByRole('navigation', { name: 'Mobile' })
			.getByRole('link', { name: 'Shift Work' })
			.click()
		await expect(page).toHaveURL(/\/shift-work\/?$/)
		await expect(page.locator('html')).toHaveAttribute(
			'data-privacy-surface',
			'shift-work',
		)
		await expect(page.locator('script[src*="yandex.ru/ads"]')).toHaveCount(0)
		const optionB =
			(await page.locator('html').getAttribute('data-analytics-policy')) ===
			'option-b'
		if (!optionB) {
			await expect(page.locator('script[src*="mc.yandex.ru"]')).toHaveCount(0)
		}
	})

	test('custom cycle, date override, and clean 2B screenshots', async ({
		page,
	}) => {
		await page.setViewportSize({ width: 1440, height: 900 })
		await page.goto('/shift-work/calendar')
		await expect(
			page.getByRole('heading', { name: /Shift Work Calendar/i }),
		).toBeVisible()

		await page.getByRole('button', { name: /Edit schedule/i }).first().click()
		await expect(
			page.getByRole('heading', { name: /Custom shift pattern/i }),
		).toBeVisible()
		await page.screenshot({
			path: path.join(QA_DIR_2B, 'desktop-custom-editor.png'),
			fullPage: false,
		})
		// Unchanged Apply is a no-op — add an off day so the customized badge appears.
		await page
			.getByTestId('shift-work-custom-editor')
			.getByRole('button', { name: /Add off day/i })
			.click()
		await page.getByTestId('shift-work-editor-apply').click()
		await expect(
			page.getByText('Customized schedule', { exact: true }),
		).toBeVisible()

		// Select a day cell and open override controls.
		await page.getByRole('gridcell').nth(10).click()
		await expect(
			page.getByRole('heading', { name: /Am I working that day/i }),
		).toBeVisible()
		await page.screenshot({
			path: path.join(QA_DIR_2B, 'desktop-date-editing.png'),
			fullPage: false,
		})

		await page.getByRole('button', { name: /Cancel assignment/i }).click()
		await expect(
			page.getByText('Override active on this date'),
		).toBeVisible()

		await page.setViewportSize({ width: 390, height: 844 })
		await page.goto('/shift-work/calendar')
		await page.screenshot({
			path: path.join(QA_DIR_2B, 'mobile-month.png'),
			fullPage: false,
		})

		for (const width of [320, 360, 430, 768, 1024, 1440]) {
			await page.setViewportSize({ width, height: 900 })
			const overflow = await page.evaluate(() => {
				return document.documentElement.scrollWidth > window.innerWidth + 1
			})
			expect(overflow, `no horizontal overflow at ${width}px`).toBe(false)
		}
	})
})
