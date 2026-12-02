/**
 * Phase 5B — export, print controls, result share preview, persistence panel.
 */

import { expect, test } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const QA_DIR = path.join(process.cwd(), 'qa-artifacts', 'phase-5b')

const TOOL_URLS = [
	'/shift-work/calendar',
	'/shift-work/firefighter/calendar',
	'/shift-work/nurse/calendar',
	'/shift-work/fifo/calendar',
] as const

/** Export downloads live in a collapsible panel — expand when needed. */
async function ensureExportPanelOpen (
	page: import('@playwright/test').Page,
) {
	if (await page.getByTestId('shift-work-export-pdf').count()) return
	await page.getByTestId('shift-work-export-panel-toggle').click()
	await expect(page.getByTestId('shift-work-export-pdf')).toBeVisible()
}

test.describe('Phase 5B export and share', () => {
	test.beforeAll(() => {
		fs.mkdirSync(QA_DIR, { recursive: true })
	})

	test('export controls appear on all four calendar tools', async ({ page }) => {
		for (const url of TOOL_URLS) {
			await page.goto(url)
			await expect(page.getByTestId('shift-work-export')).toBeVisible()
			await expect(page.getByTestId('shift-work-export-panel')).toBeVisible()
			await ensureExportPanelOpen(page)
			await expect(page.getByTestId('shift-work-export-pdf')).toBeVisible()
			await expect(page.getByTestId('shift-work-export-ics')).toBeVisible()
			await expect(page.getByTestId('shift-work-export-csv')).toBeVisible()
			await expect(page.getByTestId('shift-work-share-result')).toBeVisible()
			await expect(page.getByTestId('shift-work-saved-panel')).toBeVisible()
		}
	})

	test('PDF download produces a file with URI link annotation', async ({
		page,
	}) => {
		await page.goto('/shift-work/calendar')
		await ensureExportPanelOpen(page)
		const downloadPromise = page.waitForEvent('download')
		await page.getByTestId('shift-work-export-pdf').click()
		const download = await downloadPromise
		const target = path.join(QA_DIR, 'e2e-month.pdf')
		await download.saveAs(target)
		const bytes = fs.readFileSync(target)
		const latin = bytes.toString('latin1')
		expect(latin.startsWith('%PDF')).toBe(true)
		expect(latin).toMatch(/\/Subtype\s*\/Link/)
		expect(latin).toMatch(/\/S\s*\/URI/)
		expect(latin).toContain('first-calc.com/shift-work/calendar')
	})

	test('ICS and CSV downloads are local files', async ({ page }) => {
		await page.goto('/shift-work/calendar')
		await ensureExportPanelOpen(page)
		const icsPromise = page.waitForEvent('download')
		await page.getByTestId('shift-work-export-ics').click()
		const icsDownload = await icsPromise
		const icsPath = path.join(QA_DIR, 'e2e-month.ics')
		await icsDownload.saveAs(icsPath)
		const ics = fs.readFileSync(icsPath, 'utf8')
		expect(ics).toContain('BEGIN:VCALENDAR')
		expect(ics).toContain('DTSTART:')
		expect(ics).toContain('DTEND:')

		const csvPromise = page.waitForEvent('download')
		await page.getByTestId('shift-work-export-csv').click()
		const csvDownload = await csvPromise
		const csvPath = path.join(QA_DIR, 'e2e-month.csv')
		await csvDownload.saveAs(csvPath)
		const csv = fs.readFileSync(csvPath, 'utf8')
		expect(csv).toContain('assignment_id')
		expect(csv).toContain('nominal_duration_minutes')
	})

	test('result share preview confirms and cancel does not copy', async ({
		page,
		context,
	}) => {
		await context.grantPermissions(['clipboard-read', 'clipboard-write'])
		await page.goto('/shift-work/calendar')
		await page.getByTestId('shift-work-share-result').click()
		await expect(page.getByTestId('shift-work-share-preview')).toBeVisible()
		await expect(page.getByTestId('shift-work-share-preview')).toContainText(
			/Occupied work days/i,
		)
		await expect(page.getByTestId('shift-work-share-preview')).toContainText(
			'first-calc.com',
		)
		await page.setViewportSize({ width: 1280, height: 800 })
		await page.screenshot({
			path: path.join(QA_DIR, '5b-desktop-export.png'),
			fullPage: true,
		})
		await page.setViewportSize({ width: 390, height: 844 })
		await page.screenshot({
			path: path.join(QA_DIR, '5b-mobile-export.png'),
			fullPage: true,
		})

		await page.evaluate(() => navigator.clipboard.writeText('sentinel'))
		await page.getByTestId('shift-work-share-cancel').click()
		await expect(page.getByTestId('shift-work-share-preview')).toHaveCount(0)
		const clip = await page.evaluate(() => navigator.clipboard.readText())
		expect(clip).toBe('sentinel')
	})

	test('saved-schedule panel toggles without hiding conflict status path', async ({
		page,
	}) => {
		await page.goto('/shift-work/calendar')
		await expect(page.getByTestId('shift-work-persistence')).toBeVisible()
		await expect(
			page.getByTestId('shift-work-persistence-status'),
		).toBeVisible()
		const toggle = page.getByTestId('shift-work-saved-panel-toggle')
		await expect(toggle).toBeVisible()
		// Management actions are collapsible; status remains visible either way.
		if (!(await page.getByTestId('shift-work-backup-download').count())) {
			await toggle.click()
		}
		await expect(page.getByTestId('shift-work-backup-download')).toBeVisible()
		await toggle.click()
		await expect(page.getByTestId('shift-work-backup-download')).toHaveCount(0)
		await expect(
			page.getByTestId('shift-work-persistence-status'),
		).toBeVisible()
	})

	test('unchanged Apply regression still green with export chrome', async ({
		page,
	}) => {
		await page.goto('/shift-work/calendar')
		await page.getByTestId('shift-work-edit-schedule').click()
		await page.getByTestId('shift-work-editor-apply').click()
		await expect(page.getByTestId('shift-work-discard-confirm')).toHaveCount(0)
	})
})
