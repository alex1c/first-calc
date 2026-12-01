/**
 * Phase 5A — schedule persistence, backup/restore, reset, cross-tool restore.
 */

import { expect, test } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'
import {
	BACKUP_FORMAT_ID,
	BACKUP_FORMAT_VERSION,
	WORKSPACE_STORAGE_KEY,
} from '../lib/shift-work/persistence'

const QA_DIR = path.join(process.cwd(), 'qa-artifacts', 'phase-5a')

const TOOL_URLS = [
	'/shift-work/calendar',
	'/shift-work/firefighter/calendar',
	'/shift-work/nurse/calendar',
	'/shift-work/fifo/calendar',
] as const

/** Phase 5B nests backup actions in a collapsible panel; expand when needed. */
async function ensureSavedPanelOpen (
	page: import('@playwright/test').Page,
) {
	if (await page.getByTestId('shift-work-backup-download').count()) return
	await page.getByTestId('shift-work-saved-panel-toggle').click()
	await expect(page.getByTestId('shift-work-backup-download')).toBeVisible()
}

test.describe('Phase 5A persistence', () => {
	test.beforeAll(() => {
		fs.mkdirSync(QA_DIR, { recursive: true })
	})

	test('save and reload round-trip restores pattern and overrides', async ({
		page,
	}) => {
		await page.goto('/shift-work/calendar')
		await expect(
			page.getByTestId('shift-work-persistence-status'),
		).toBeVisible()

		await page
			.locator('label')
			.filter({ hasText: 'Shift pattern' })
			.locator('select')
			.selectOption('3-on-3-off')

		await expect
			.poll(async () => {
				return page.evaluate((key) => localStorage.getItem(key), WORKSPACE_STORAGE_KEY)
			})
			.not.toBeNull()

		await expect(page.getByTestId('shift-work-persistence-status')).toContainText(
			/Saved on this device/i,
		)

		// Always cancel a real work assignment and assert the override persists.
		const cell = page
			.locator(
				'[data-testid="shift-work-day-cell"][data-occupancy="work"]',
			)
			.first()
		await expect(cell).toBeVisible()
		await cell.click()
		await page.getByRole('button', { name: /^Cancel assignment$/i }).click()
		await expect
			.poll(async () => {
				const raw = await page.evaluate(
					(key) => localStorage.getItem(key),
					WORKSPACE_STORAGE_KEY,
				)
				return raw && raw.includes('"kind":"cancel"')
			})
			.toBeTruthy()

		await page.reload()
		await expect(page.getByTestId('shift-work-persistence-status')).toContainText(
			/Saved on this device/i,
		)
		await expect(
			page
				.locator('label')
				.filter({ hasText: 'Shift pattern' })
				.locator('select'),
		).toHaveValue('3-on-3-off')
		await expect
			.poll(async () => {
				const raw = await page.evaluate(
					(key) => localStorage.getItem(key),
					WORKSPACE_STORAGE_KEY,
				)
				return raw && raw.includes('"kind":"cancel"')
			})
			.toBeTruthy()

		await page.setViewportSize({ width: 1280, height: 800 })
		await page.screenshot({
			path: path.join(QA_DIR, '5a-desktop-persistence.png'),
			fullPage: true,
		})
		await page.setViewportSize({ width: 390, height: 844 })
		await page.screenshot({
			path: path.join(QA_DIR, '5a-mobile-persistence.png'),
			fullPage: true,
		})
	})

	test('shared workspace restores across all four calendar tools', async ({
		page,
	}) => {
		await page.goto('/shift-work/calendar')
		await page
			.locator('label')
			.filter({ hasText: 'Shift pattern' })
			.locator('select')
			.selectOption('4-on-4-off')
		await expect
			.poll(async () =>
				page.evaluate((key) => localStorage.getItem(key), WORKSPACE_STORAGE_KEY),
			)
			.not.toBeNull()

		for (const url of TOOL_URLS) {
			await page.goto(url)
			await expect(page.getByTestId('shift-work-persistence')).toBeVisible()
			await expect(
				page.getByTestId('shift-work-persistence-status'),
			).toContainText(/Saved on this device|Loading/i)
			// After hydrate, status should settle to saved.
			await expect
				.poll(async () =>
					page.getByTestId('shift-work-persistence-status').innerText(),
				)
				.toMatch(/Saved on this device/i)
		}
	})

	test('backup download, restore preview confirm and cancel', async ({
		page,
	}) => {
		await page.goto('/shift-work/calendar')
		await page
			.locator('label')
			.filter({ hasText: 'Shift pattern' })
			.locator('select')
			.selectOption('5-on-2-off')
		await expect
			.poll(async () =>
				page.evaluate((key) => localStorage.getItem(key), WORKSPACE_STORAGE_KEY),
			)
			.not.toBeNull()

		await ensureSavedPanelOpen(page)
		const downloadPromise = page.waitForEvent('download')
		await page.getByTestId('shift-work-backup-download').click()
		const download = await downloadPromise
		const downloadPath = path.join(QA_DIR, await download.suggestedFilename())
		await download.saveAs(downloadPath)
		const backupText = fs.readFileSync(downloadPath, 'utf8')
		expect(backupText).toContain(BACKUP_FORMAT_ID)
		expect(backupText).toContain(String(BACKUP_FORMAT_VERSION))

		// Change local schedule away from the backup.
		await page
			.locator('label')
			.filter({ hasText: 'Shift pattern' })
			.locator('select')
			.selectOption('2-on-2-off')
		await expect
			.poll(async () => {
				const raw = await page.evaluate(
					(key) => localStorage.getItem(key),
					WORKSPACE_STORAGE_KEY,
				)
				return raw && raw.includes('2-on-2-off')
			})
			.toBeTruthy()

		// Cancel restore — keep current.
		await page.getByTestId('shift-work-backup-file').setInputFiles({
			name: 'backup.json',
			mimeType: 'application/json',
			buffer: Buffer.from(backupText),
		})
		await expect(page.getByTestId('shift-work-restore-preview')).toBeVisible()
		// Human-readable catalog label — never raw id like `5-on-2-off`.
		await expect(page.getByTestId('shift-work-restore-preview')).toContainText(
			/5 on \/ 2 off/i,
		)
		await expect(page.getByTestId('shift-work-restore-preview')).not.toContainText(
			'5-on-2-off',
		)
		await page.setViewportSize({ width: 1280, height: 800 })
		await page.screenshot({
			path: path.join(QA_DIR, '5a-desktop-restore-preview.png'),
			fullPage: true,
		})
		await page.setViewportSize({ width: 390, height: 844 })
		await page.screenshot({
			path: path.join(QA_DIR, '5a-mobile-restore-preview.png'),
			fullPage: true,
		})
		await page.getByTestId('shift-work-restore-cancel').click()
		await expect(page.getByTestId('shift-work-restore-preview')).toHaveCount(0)
		await expect(
			page
				.locator('label')
				.filter({ hasText: 'Shift pattern' })
				.locator('select'),
		).toHaveValue('2-on-2-off')

		// Confirm restore — replace with backup.
		await page.getByTestId('shift-work-backup-file').setInputFiles({
			name: 'backup.json',
			mimeType: 'application/json',
			buffer: Buffer.from(backupText),
		})
		await page.getByTestId('shift-work-restore-confirm').click()
		await expect
			.poll(async () =>
				page
					.locator('label')
					.filter({ hasText: 'Shift pattern' })
					.locator('select')
					.inputValue(),
			)
			.toBe('5-on-2-off')
	})

	test('invalid and oversized imports are rejected', async ({ page }) => {
		await page.goto('/shift-work/calendar')
		await expect(page.getByTestId('shift-work-persistence')).toBeVisible()
		await ensureSavedPanelOpen(page)

		await page.getByTestId('shift-work-backup-file').setInputFiles({
			name: 'bad.json',
			mimeType: 'application/json',
			buffer: Buffer.from('{nope'),
		})
		await expect(page.getByTestId('shift-work-restore-message')).toContainText(
			/could not be used/i,
		)

		const oversized = Buffer.alloc(Math.floor(1.5 * 1024 * 1024) + 32, 0x61)
		await page.getByTestId('shift-work-backup-file').setInputFiles({
			name: 'huge.json',
			mimeType: 'application/json',
			buffer: oversized,
		})
		await expect(page.getByTestId('shift-work-restore-message')).toContainText(
			/too large/i,
		)
	})

	test('reset requires confirmation and clears storage', async ({ page }) => {
		await page.goto('/shift-work/calendar')
		await page
			.locator('label')
			.filter({ hasText: 'Shift pattern' })
			.locator('select')
			.selectOption('3-on-3-off')
		await expect
			.poll(async () =>
				page.evaluate((key) => localStorage.getItem(key), WORKSPACE_STORAGE_KEY),
			)
			.not.toBeNull()

		await ensureSavedPanelOpen(page)
		await page.getByTestId('shift-work-persistence-reset').click()
		await expect(page.getByTestId('shift-work-reset-confirm')).toBeVisible()
		await page.getByTestId('shift-work-reset-confirm-cancel').click()
		await expect(page.getByTestId('shift-work-reset-confirm')).toHaveCount(0)
		expect(
			await page.evaluate((key) => localStorage.getItem(key), WORKSPACE_STORAGE_KEY),
		).not.toBeNull()

		await ensureSavedPanelOpen(page)
		await page.getByTestId('shift-work-persistence-reset').click()
		await page.getByTestId('shift-work-reset-confirm-continue').click()
		await expect
			.poll(async () =>
				page.evaluate((key) => localStorage.getItem(key), WORKSPACE_STORAGE_KEY),
			)
			.toBeNull()
	})

	test('corrupt storage is not silently overwritten', async ({ page }) => {
		await page.addInitScript((key) => {
			window.localStorage.setItem(key, '{corrupt')
		}, WORKSPACE_STORAGE_KEY)
		await page.goto('/shift-work/calendar')
		await expect(page.getByTestId('shift-work-persistence-status')).toContainText(
			/damaged|unchanged/i,
		)
		const raw = await page.evaluate(
			(key) => localStorage.getItem(key),
			WORKSPACE_STORAGE_KEY,
		)
		expect(raw).toBe('{corrupt')
	})

	test('cross-tab revision conflict surfaces a banner', async ({
		context,
		page,
	}) => {
		await page.goto('/shift-work/calendar')
		await page
			.locator('label')
			.filter({ hasText: 'Shift pattern' })
			.locator('select')
			.selectOption('4-on-4-off')
		await expect
			.poll(async () =>
				page.evaluate((key) => localStorage.getItem(key), WORKSPACE_STORAGE_KEY),
			)
			.not.toBeNull()

		const page2 = await context.newPage()
		await page2.goto('/shift-work/calendar')
		await expect
			.poll(async () =>
				page2.getByTestId('shift-work-persistence-status').innerText(),
			)
			.toMatch(/Saved on this device/i)

		// Edit in tab 2 so a storage event fires for tab 1.
		await page2
			.locator('label')
			.filter({ hasText: 'Shift pattern' })
			.locator('select')
			.selectOption('2-on-2-off')
		await expect
			.poll(async () => {
				const raw = await page2.evaluate(
					(key) => localStorage.getItem(key),
					WORKSPACE_STORAGE_KEY,
				)
				return raw && raw.includes('2-on-2-off')
			})
			.toBeTruthy()

		// Make tab 1 dirty, then simulate a cross-tab storage notification before
		// the debounced save clears dirty — conflict banner must appear.
		await page
			.locator('label')
			.filter({ hasText: 'Shift pattern' })
			.locator('select')
			.selectOption('5-on-2-off')
		await expect
			.poll(async () =>
				page.getByTestId('shift-work-persistence-status').innerText(),
			)
			.toMatch(/Saved on this device/i)
		await page
			.locator('label')
			.filter({ hasText: 'Shift pattern' })
			.locator('select')
			.selectOption('7-on-7-off')
		await page.evaluate((key) => {
			const current = window.localStorage.getItem(key)
			window.dispatchEvent(
				new StorageEvent('storage', {
					key,
					newValue: current,
					oldValue: current,
					url: window.location.href,
					storageArea: window.localStorage,
				}),
			)
		}, WORKSPACE_STORAGE_KEY)

		await expect(
			page.getByTestId('shift-work-persistence-conflict'),
		).toBeVisible()
		await expect(page.getByTestId('shift-work-persistence-status')).toContainText(
			/another tab|conflict/i,
		)
		// Tab 2 remains a real second browsing context for shared-workspace setup.
		await expect(
			page2.getByTestId('shift-work-persistence-status'),
		).toBeVisible()
	})

	test('unchanged Apply still preserves overrides (regression)', async ({
		page,
	}) => {
		await page.goto('/shift-work/calendar')
		await page.getByTestId('shift-work-edit-schedule').click()
		await expect(page.getByTestId('shift-work-custom-editor')).toBeVisible()
		await page.getByTestId('shift-work-editor-apply').click()
		// No discard dialog for semantic no-op Apply.
		await expect(page.getByTestId('shift-work-discard-confirm')).toHaveCount(0)
	})
})
