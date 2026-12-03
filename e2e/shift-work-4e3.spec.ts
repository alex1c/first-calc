/**
 * Phase 4E.3 — Independent audit remediation regressions
 * (editor Apply data-loss, PageDown focus, modal a11y, crew matrix labeling).
 */

import { test, expect, type Page } from '@playwright/test'
import path from 'node:path'
import fs from 'node:fs'

const OUT = path.join(process.cwd(), 'qa-artifacts', 'phase-4e3')

test.beforeAll(() => {
	fs.mkdirSync(OUT, { recursive: true })
})

async function goToMonth (page: Page, year: number, month: number) {
	await page.getByRole('button', { name: /^Month$/i }).click()
	const yearSelect = page.getByTestId('shift-work-jump-year')
	const monthSelect = page.getByTestId('shift-work-jump-month')
	await expect(yearSelect).toBeVisible()
	await expect(monthSelect).toBeVisible()
	// Ensure the destination year exists in the ±8 year window around the cursor.
	const years = await yearSelect.evaluate((el) =>
		Array.from((el as HTMLSelectElement).options).map((option) => option.value),
	)
	if (!years.includes(String(year))) {
		await yearSelect.selectOption(years[years.length - 1]!)
	}
	await yearSelect.selectOption(String(year))
	await monthSelect.selectOption(String(month))
	await expect(
		page.locator(
			`[data-testid="shift-work-day-cell"][data-date="${year}-${String(month).padStart(2, '0')}-01"]`,
		),
	).toBeVisible()
}

async function readNominalHours (page: Page): Promise<number> {
	const stats = page.getByTestId('shift-work-stats')
	await expect(stats).toBeVisible()
	const text = await stats.innerText()
	const match = text.match(/Nominal work hours\s+([\d.]+)/i)
	expect(match).toBeTruthy()
	return Number(match![1])
}

async function cancelFirstAssignmentStart (page: Page) {
	const startCell = page
		.locator(
			'[data-testid="shift-work-day-cell"][data-date="2027-01-01"]',
		)
		.first()
	await startCell.click()
	await page.getByRole('button', { name: /Cancel assignment/i }).click()
	await expect(page.getByText(/Override active/i)).toBeVisible()
}

test.describe('Shift Work 4E.3 audit remediation', () => {
	test('unchanged editor Apply preserves overrides and statistics (nurse)', async ({
		page,
	}) => {
		await page.goto('/shift-work/nurse/calendar')
		await page.locator('input[type="date"]').first().fill('2027-01-01')
		await goToMonth(page, 2027, 1)

		const beforeCancel = await readNominalHours(page)
		await cancelFirstAssignmentStart(page)
		const afterCancel = await readNominalHours(page)
		expect(afterCancel).toBeLessThan(beforeCancel)

		await page.getByTestId('shift-work-edit-schedule').click()
		await page.getByTestId('shift-work-editor-apply').click()

		await expect(page.getByTestId('shift-work-discard-confirm')).toHaveCount(0)
		await expect(page.getByText(/Override active/i)).toBeVisible()
		expect(await readNominalHours(page)).toBe(afterCancel)
		await expect(
			page.locator(
				'[data-testid="shift-work-day-cell"][data-date="2027-01-01"]',
			),
		).toHaveAttribute('data-occupancy', 'fully-free')
	})

	test('unchanged editor Apply preserves overrides and statistics (fifo)', async ({
		page,
	}) => {
		await page.goto('/shift-work/fifo/calendar')
		await page.locator('input[type="date"]').first().fill('2027-01-01')
		await goToMonth(page, 2027, 1)

		const beforeCancel = await readNominalHours(page)
		await cancelFirstAssignmentStart(page)
		const afterCancel = await readNominalHours(page)
		expect(afterCancel).toBe(beforeCancel - 12)

		await page.getByTestId('shift-work-edit-schedule').click()
		await page.getByTestId('shift-work-editor-apply').click()

		await expect(page.getByTestId('shift-work-discard-confirm')).toHaveCount(0)
		await expect(page.getByText(/Override active/i)).toBeVisible()
		expect(await readNominalHours(page)).toBe(afterCancel)
	})

	test('changed Apply with overrides confirms; cancel preserves; confirm replaces', async ({
		page,
	}) => {
		await page.goto('/shift-work/nurse/calendar')
		await page.locator('input[type="date"]').first().fill('2027-01-01')
		await goToMonth(page, 2027, 1)
		await cancelFirstAssignmentStart(page)
		const overriddenHours = await readNominalHours(page)

		await page.getByTestId('shift-work-edit-schedule').click()
		// Change first work-slot duration so the draft is semantically different.
		const editor = page.locator('[data-testid="shift-work-custom-editor"]')
		await editor.locator('input[type="number"]').first().fill('10')
		await page.getByTestId('shift-work-editor-apply').click()

		const confirm = page.getByTestId('shift-work-discard-confirm')
		await expect(confirm).toBeVisible()

		// Cancel keeps overrides and hours.
		await page.getByTestId('shift-work-discard-confirm-cancel').click()
		await expect(confirm).toHaveCount(0)
		await expect(page.getByText(/Override active/i)).toBeVisible()
		expect(await readNominalHours(page)).toBe(overriddenHours)

		// Repeat with confirm → overrides cleared, schedule replaced.
		await page.getByTestId('shift-work-edit-schedule').click()
		await editor.locator('input[type="number"]').first().fill('10')
		await page.getByTestId('shift-work-editor-apply').click()
		await expect(confirm).toBeVisible()
		await page.getByTestId('shift-work-discard-confirm-continue').click()
		await expect(confirm).toHaveCount(0)
		await expect(page.getByText(/Override active/i)).toHaveCount(0)
		// Confirmed replacement restores the Jan 1 assignment start (override gone)
		// and keeps the edited 10h first-slot duration in the settings summary.
		await expect(
			page.locator(
				'[data-testid="shift-work-day-cell"][data-date="2027-01-01"]',
			),
		).toHaveAttribute('data-occupancy', 'work')
		await page.getByText('More settings').click()
		await expect(page.getByTestId('shift-work-advanced-start')).toHaveValue(
			/Mixed \(/,
		)
	})

	test('invalid edited schedule does not clear overrides', async ({ page }) => {
		await page.goto('/shift-work/nurse/calendar')
		await page.locator('input[type="date"]').first().fill('2027-01-01')
		await goToMonth(page, 2027, 1)
		await cancelFirstAssignmentStart(page)
		const overriddenHours = await readNominalHours(page)

		await page.getByTestId('shift-work-edit-schedule').click()
		const editor = page.locator('[data-testid="shift-work-custom-editor"]')
		// 1h duty with 60+ minute break is rejected by domain validation.
		await editor.locator('input[type="number"]').nth(0).fill('1')
		await editor.locator('input[type="number"]').nth(1).fill('60')
		await page.getByTestId('shift-work-editor-apply').click()

		await expect(
			editor.getByText(/breakMinutes must be less than/i),
		).toBeVisible()
		await expect(page.getByTestId('shift-work-discard-confirm')).toHaveCount(0)
		await page.getByTestId('shift-work-editor-cancel').click()
		await expect(page.getByText(/Override active/i)).toBeVisible()
		expect(await readNominalHours(page)).toBe(overriddenHours)
	})

	test('untouched schedule Apply without overrides stays quiet', async ({
		page,
	}) => {
		await page.goto('/shift-work/nurse/calendar')
		await page.getByTestId('shift-work-edit-schedule').click()
		await page.getByTestId('shift-work-editor-apply').click()
		await expect(page.getByTestId('shift-work-discard-confirm')).toHaveCount(0)
		await expect(page.getByText(/Override active/i)).toHaveCount(0)
	})

	test('PageDown moves one month and restores a single roving tabindex', async ({
		page,
	}) => {
		await page.goto('/shift-work/nurse/calendar')
		await page.locator('input[type="date"]').first().fill('2027-01-01')
		await goToMonth(page, 2027, 1)

		const jan7 = page.locator(
			'[data-testid="shift-work-day-cell"][data-date="2027-01-07"]',
		)
		// Click so selectedDate state drives PageUp/PageDown (focus alone is insufficient).
		await jan7.click()
		await jan7.focus()
		await page.keyboard.press('PageDown')

		await expect(page.getByTestId('shift-work-jump-month')).toHaveValue('2')
		const focused = page.locator('[data-testid="shift-work-day-cell"]:focus')
		await expect(focused).toBeVisible()
		await expect(focused).toHaveAttribute('data-date', '2027-02-07')
		await expect(focused).toHaveAttribute('tabindex', '0')
		expect(
			await page.locator('[data-testid="shift-work-day-cell"][tabindex="0"]').count(),
		).toBe(1)

		await page.keyboard.press('PageUp')
		await expect(page.getByTestId('shift-work-jump-month')).toHaveValue('1')
		await expect(
			page.locator('[data-testid="shift-work-day-cell"]:focus'),
		).toHaveAttribute('data-date', '2027-01-07')
	})

	test('PageDown clamps absent destination days (Jan 31 → Feb)', async ({
		page,
	}) => {
		await page.goto('/shift-work/calendar')
		await page.locator('input[type="date"]').first().fill('2027-01-31')
		await goToMonth(page, 2027, 1)
		const jan31 = page.locator(
			'[data-testid="shift-work-day-cell"][data-date="2027-01-31"]',
		)
		await jan31.click()
		await jan31.focus()
		await page.keyboard.press('PageDown')
		await expect(page.getByTestId('shift-work-jump-month')).toHaveValue('2')
		await expect(
			page.locator('[data-testid="shift-work-day-cell"]:focus'),
		).toHaveAttribute('data-date', '2027-02-28')
	})

	test('confirmation dialog traps focus and Escape cancels safely', async ({
		page,
	}) => {
		await page.goto('/shift-work/nurse/calendar')
		await page.locator('input[type="date"]').first().fill('2027-01-01')
		await goToMonth(page, 2027, 1)
		await cancelFirstAssignmentStart(page)

		await page.getByTestId('shift-work-edit-schedule').click()
		const editor = page.locator('[data-testid="shift-work-custom-editor"]')
		await editor.locator('input[type="number"]').first().fill('10')
		await page.getByTestId('shift-work-editor-apply').click()

		const dialog = page.getByTestId('shift-work-discard-confirm')
		await expect(dialog).toBeVisible()
		// Non-destructive Cancel receives initial focus.
		await expect(page.getByTestId('shift-work-discard-confirm-cancel')).toBeFocused()

		await page.keyboard.press('Tab')
		const afterTab = await page.evaluate(() => {
			const active = document.activeElement as HTMLElement | null
			const dialogEl = document.querySelector(
				'[data-testid="shift-work-discard-confirm"]',
			)
			return {
				inside: Boolean(dialogEl && active && dialogEl.contains(active)),
				testid: active?.getAttribute('data-testid'),
			}
		})
		expect(afterTab.inside).toBe(true)

		await page.keyboard.press('Escape')
		await expect(dialog).toHaveCount(0)
		await expect(page.getByText(/Override active/i)).toBeVisible()
	})

	test('firefighter crew matrix discloses reference-only assumptions with overrides', async ({
		page,
	}) => {
		await page.goto('/shift-work/firefighter/calendar')
		await page.locator('input[type="date"]').first().fill('2027-12-01')
		await goToMonth(page, 2027, 12)

		const dec3 = page.locator(
			'[data-testid="shift-work-day-cell"][data-date="2027-12-03"]',
		)
		await dec3.click()
		await page.getByRole('button', { name: /Cancel assignment/i }).click()
		await expect(dec3).toHaveAttribute('data-occupancy', 'fully-free')

		const overview = page.getByTestId('firefighter-all-crew-overview')
		await overview.locator('summary').click()
		await expect(
			page.getByTestId('firefighter-crew-matrix-reference-note'),
		).toBeVisible()
		await expect(
			page.getByText(/standard base crew rotation only/i),
		).toBeVisible()
		await expect(overview).toContainText(/2027-12-03/)
		await expect(overview).toContainText(/Start/)
	})

	test('privacy and share stay public-only on profession calendars', async ({
		page,
	}) => {
		const marker = `4e3-marker-${Date.now()}`
		await page.goto('/shift-work/fifo/calendar')
		await page.locator('input[type="date"]').first().fill('2027-01-01')
		await page.evaluate((value) => {
			window.localStorage.setItem('shift-work-audit-marker', value)
		}, marker)

		const requests: string[] = []
		page.on('request', (req) => {
			requests.push(req.url())
		})

		// Prefer the tool share control; "Share results" is a separate Phase 5B action.
		await page
			.getByRole('button', { name: 'Share Shift Work Calendar link' })
			.click()
		await page.waitForTimeout(500)

		expect(requests.some((url) => /mc\.yandex|yandex\.ru\/ads|metrika/i.test(url))).toBe(
			false,
		)
		expect(requests.some((url) => url.includes(marker))).toBe(false)
		const robots = await page
			.locator('meta[name="robots"]')
			.getAttribute('content')
		expect(robots || '').toMatch(/\bindex\b/i)
		expect(robots || '').toMatch(/index/i)
			expect(robots || '').not.toMatch(/noindex/i)
	})
})
