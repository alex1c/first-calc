/**
 * Phase 5C — Days Off Together interactive comparison.
 */

import { expect, test } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const QA_DIR = path.join(process.cwd(), 'qa-artifacts', 'phase-5c')
const TOOL_URL = '/shift-work/tools/days-off-together'

test.describe('Phase 5C Days Off Together', () => {
	test.beforeAll(() => {
		fs.mkdirSync(QA_DIR, { recursive: true })
	})

	test('tool loads with illustrative defaults, collapsed advanced, free list', async ({
		page,
	}) => {
		await page.goto(TOOL_URL)
		await expect(page.getByTestId('days-off-together-app')).toBeVisible()
		await expect(page.getByTestId('dot-slot-a')).toBeVisible()
		await expect(page.getByTestId('dot-slot-b')).toBeVisible()
		await expect(page.getByTestId('dot-preset-a')).toHaveValue('2-on-2-off')
		await expect(page.getByTestId('dot-preset-b')).toHaveValue('3-on-3-off')
		await expect(page.getByTestId('dot-anchor-a')).toHaveValue('2027-01-01')
		await expect(page.getByTestId('dot-anchor-b')).toHaveValue('2027-01-01')
		await expect(page.getByTestId('dot-reporting-tz')).toHaveValue('UTC')
		await expect(page.getByTestId('dot-stats')).toContainText('Common free days')
		await expect(page.getByTestId('dot-stats')).toContainText('Both working')
		await expect(page.getByTestId('dot-stats')).toContainText(
			'Full weekends together',
		)
		await expect(page.getByTestId('dot-stats')).toContainText(
			'Longest shared break',
		)
		await expect(page.getByTestId('dot-common-free-list')).toBeVisible()
		await expect(page.getByTestId('dot-month-grid')).toBeVisible()
		// Advanced settings stay collapsed; pattern + first cycle date stay visible.
		await expect(page.getByTestId('dot-offset-a')).toBeHidden()
		await page.getByTestId('dot-advanced-a').click()
		await expect(page.getByTestId('dot-offset-a')).toBeVisible()
		await expect(page.getByTestId('dot-offset-a')).toHaveValue('0')

		await page.setViewportSize({ width: 1280, height: 800 })
		await page.screenshot({
			path: path.join(QA_DIR, '5c-desktop-comparison.png'),
			fullPage: true,
		})
		await page.setViewportSize({ width: 390, height: 844 })
		await page.screenshot({
			path: path.join(QA_DIR, '5c-mobile-comparison.png'),
			fullPage: true,
		})
	})

	test('year view and share preview cancel do not copy', async ({
		page,
		context,
	}) => {
		await context.grantPermissions(['clipboard-read', 'clipboard-write'])
		await page.goto(TOOL_URL)
		await page.getByTestId('dot-view-year').click()
		await expect(page.getByTestId('dot-year-grid')).toBeVisible()

		await page.getByTestId('dot-share-result').click()
		await expect(page.getByTestId('dot-share-preview')).toBeVisible()
		await expect(page.getByTestId('dot-share-preview')).toContainText(
			'first-calc.com/shift-work/tools/days-off-together',
		)
		await page.evaluate(() => navigator.clipboard.writeText('sentinel-5c'))
		await page.getByTestId('dot-share-cancel').click()
		await expect(page.getByTestId('dot-share-preview')).toHaveCount(0)
		const clip = await page.evaluate(() => navigator.clipboard.readText())
		expect(clip).toBe('sentinel-5c')
	})

	test('compare-schedules stays distinct and links to Days Off Together', async ({
		page,
	}) => {
		await page.goto('/shift-work/compare-schedules')
		await expect(
			page.getByRole('heading', { name: /Compare shift schedules/i }),
		).toBeVisible()
		await expect(
			page.getByRole('link', { name: /Days Off Together/i }),
		).toHaveAttribute('href', '/shift-work/tools/days-off-together')
	})

	test('page remains indexable after release approval', async ({ page }) => {
		await page.goto(TOOL_URL)
		const robots = await page.locator('meta[name="robots"]').getAttribute('content')
		expect(robots || '').toMatch(/\bindex\b/i)
		expect(robots || '').toMatch(/index/i)
			expect(robots || '').not.toMatch(/noindex/i)
	})
})
