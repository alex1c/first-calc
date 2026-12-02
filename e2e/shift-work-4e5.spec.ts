/**
 * Phase 4E.5 — Final keyboard boundary fix (civil-date arrow navigation).
 *
 * Fail-before (4E.4): Feb 1 2027 ArrowLeft/ArrowUp stayed on Feb 1 when the
 * month grid had no leading padding. Pass-after: civil ±1/±7 navigation.
 */

import { test, expect, type Page } from '@playwright/test'
import path from 'node:path'
import fs from 'node:fs'

const OUT = path.join(process.cwd(), 'qa-artifacts', 'phase-4e5')

test.beforeAll(() => {
	fs.mkdirSync(OUT, { recursive: true })
})

async function goToMonth (page: Page, year: number, month: number) {
	await page.getByRole('button', { name: /^Month$/i }).click()
	const yearSelect = page.getByTestId('shift-work-jump-year')
	const monthSelect = page.getByTestId('shift-work-jump-month')
	await expect(yearSelect).toBeVisible()
	await expect(monthSelect).toBeVisible()
	// Year options are cursor±8 — walk the window until the target year appears.
	for (let step = 0; step < 40; step += 1) {
		const years = await yearSelect.evaluate((el) =>
			Array.from((el as HTMLSelectElement).options).map((option) =>
				Number(option.value),
			),
		)
		if (years.includes(year)) {
			await yearSelect.selectOption(String(year))
			break
		}
		const minYear = Math.min(...years)
		const maxYear = Math.max(...years)
		const toward = year < minYear ? minYear : maxYear
		await yearSelect.selectOption(String(toward))
	}
	await expect(yearSelect).toHaveValue(String(year))
	await monthSelect.selectOption(String(month))
	await expect(
		page.locator(
			`[data-testid="shift-work-day-cell"][data-date="${year}-${String(month).padStart(2, '0')}-01"]`,
		),
	).toBeVisible()
}

async function focusDate (page: Page, iso: string) {
	const cell = page.locator(
		`[data-testid="shift-work-day-cell"][data-date="${iso}"]`,
	)
	await cell.click()
	await cell.focus()
	await expect(cell).toBeFocused()
}

async function expectSingleRovingTab (page: Page, iso: string) {
	const focused = page.locator('[data-testid="shift-work-day-cell"]:focus')
	await expect(focused).toHaveAttribute('data-date', iso)
	await expect(focused).toHaveAttribute('tabindex', '0')
	expect(
		await page.locator('[data-testid="shift-work-day-cell"][tabindex="0"]').count(),
	).toBe(1)
}

test.describe('Shift Work 4E.5 keyboard boundary fix', () => {
	test('Feb 1 2027 ArrowLeft → Jan 31; ArrowUp → Jan 25', async ({ page }) => {
		await page.goto('/shift-work/nurse/calendar')
		await page.locator('input[type="date"]').first().fill('2027-02-01')
		await goToMonth(page, 2027, 2)

		await focusDate(page, '2027-02-01')
		await page.keyboard.press('ArrowLeft')
		await expect(page.getByTestId('shift-work-jump-month')).toHaveValue('1')
		await expectSingleRovingTab(page, '2027-01-31')
		await page.screenshot({
			path: path.join(OUT, 'arrow-left-feb1-to-jan31.png'),
			fullPage: false,
		})

		await goToMonth(page, 2027, 2)
		await focusDate(page, '2027-02-01')
		await page.keyboard.press('ArrowUp')
		await expect(page.getByTestId('shift-work-jump-month')).toHaveValue('1')
		await expectSingleRovingTab(page, '2027-01-25')
		await page.screenshot({
			path: path.join(OUT, 'arrow-up-feb1-to-jan25.png'),
			fullPage: false,
		})
	})

	test('forward and backward month/year arrow and Page transitions', async ({
		page,
	}) => {
		await page.goto('/shift-work/nurse/calendar')
		await page.locator('input[type="date"]').first().fill('2027-01-31')
		await goToMonth(page, 2027, 1)

		await focusDate(page, '2027-01-31')
		await page.keyboard.press('ArrowRight')
		await expectSingleRovingTab(page, '2027-02-01')

		await goToMonth(page, 2027, 12)
		await focusDate(page, '2027-12-31')
		await page.keyboard.press('ArrowRight')
		await expect(page.getByTestId('shift-work-jump-year')).toHaveValue('2028')
		await expectSingleRovingTab(page, '2028-01-01')

		await page.keyboard.press('PageUp')
		await expect(page.getByTestId('shift-work-jump-year')).toHaveValue('2027')
		await expectSingleRovingTab(page, '2027-12-01')
	})

	test('leap-day navigation preserves focus and single tabindex', async ({
		page,
	}) => {
		await page.goto('/shift-work/calendar')
		await page.locator('input[type="date"]').first().fill('2028-02-29')
		await goToMonth(page, 2028, 2)
		await focusDate(page, '2028-02-29')

		await page.keyboard.press('PageDown')
		await expect(page.getByTestId('shift-work-jump-month')).toHaveValue('3')
		await expectSingleRovingTab(page, '2028-03-29')

		await page.keyboard.press('PageUp')
		await expect(page.getByTestId('shift-work-jump-month')).toHaveValue('2')
		await expectSingleRovingTab(page, '2028-02-29')

		await page.keyboard.press('ArrowLeft')
		await expectSingleRovingTab(page, '2028-02-28')
	})

	test('supported public date boundary does not leave the range', async ({
		page,
	}) => {
		await page.goto('/shift-work/calendar')
		await page.locator('input[type="date"]').first().fill('1900-01-01')
		await goToMonth(page, 1900, 1)
		await focusDate(page, '1900-01-01')
		await page.keyboard.press('ArrowLeft')
		await expectSingleRovingTab(page, '1900-01-01')
		await page.keyboard.press('ArrowUp')
		await expectSingleRovingTab(page, '1900-01-01')
	})
})
