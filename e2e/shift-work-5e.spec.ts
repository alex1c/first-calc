/**
 * Phase 5E — audit remediation browser regressions (P1 backup + comparison).
 */

import { expect, test } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'
import {
	BACKUP_FORMAT_ID,
	BACKUP_FORMAT_VERSION,
	WORKSPACE_STORAGE_KEY,
} from '../lib/shift-work/persistence'

const QA_DIR = path.join(process.cwd(), 'qa-artifacts', 'phase-5e')
const TOOL_URL = '/shift-work/tools/days-off-together'

const UNKNOWN_SHIFT_BACKUP = {
	formatId: BACKUP_FORMAT_ID,
	formatVersion: BACKUP_FORMAT_VERSION,
	exportedAt: '2026-12-01T15:40:29.712Z',
	schedule: {
		schemaVersion: 1,
		scheduleId: 'QA5D_PRIVATE_A',
		config: {
			presetId: '2-on-2-off',
			anchorDate: '2027-01-01',
			cycleOffset: 0,
			startTime: '08:00',
			durationHours: 12,
			timezone: 'UTC',
		},
		customDraft: null,
		nurseTemplateId: null,
		fifoTemplateId: null,
		overrides: {
			'2027-01-01': {
				assignmentDate: '2027-01-01',
				kind: 'replace',
				shiftDefinitionId: 'DOES_NOT_EXIST',
			},
		},
		preferences: { view: 'month', year: 2027, month: 1 },
	},
	overrides: {
		'2027-01-01': {
			assignmentDate: '2027-01-01',
			kind: 'replace',
			shiftDefinitionId: 'DOES_NOT_EXIST',
		},
	},
}

async function ensureSavedPanelOpen (
	page: import('@playwright/test').Page,
) {
	if (await page.getByTestId('shift-work-backup-download').count()) return
	await page.getByTestId('shift-work-saved-panel-toggle').click()
	await expect(page.getByTestId('shift-work-backup-download')).toBeVisible()
}

test.describe('Phase 5E audit remediation', () => {
	test.beforeAll(() => {
		fs.mkdirSync(QA_DIR, { recursive: true })
	})

	test('rejects unknown-shift backup without replacing saved workspace', async ({
		page,
	}) => {
		await page.goto('/shift-work/calendar')
		await page.getByTestId('shift-work-preset-select').selectOption('3-on-3-off')
		await expect
			.poll(async () =>
				page.evaluate((key) => localStorage.getItem(key), WORKSPACE_STORAGE_KEY),
			)
			.not.toBeNull()
		const before = await page.evaluate(
			(key) => localStorage.getItem(key),
			WORKSPACE_STORAGE_KEY,
		)
		expect(before).toContain('3-on-3-off')

		await ensureSavedPanelOpen(page)
		await page.getByTestId('shift-work-backup-file').setInputFiles({
			name: 'unknown-shift-backup.json',
			mimeType: 'application/json',
			buffer: Buffer.from(JSON.stringify(UNKNOWN_SHIFT_BACKUP)),
		})
		await expect(page.getByTestId('shift-work-restore-preview')).toHaveCount(0)
		await expect(page.getByTestId('shift-work-restore-message')).toContainText(
			/could not be used|invalid|override/i,
		)
		// Prior valid workspace remains; rejected import must not replace bytes
		// or change the active pattern / statistics path.
		const after = await page.evaluate(
			(key) => localStorage.getItem(key),
			WORKSPACE_STORAGE_KEY,
		)
		expect(after).toBe(before)
		await expect(page.getByTestId('shift-work-preset-select')).toHaveValue(
			'3-on-3-off',
		)
		await expect(page.getByTestId('shift-work-persistence-status')).toContainText(
			/Saved on this device/i,
		)
	})

	test('comparison custom night/off edit changes common free days', async ({
		page,
	}) => {
		await page.goto(TOOL_URL)
		await expect(page.getByTestId('days-off-together-app')).toBeVisible()
		await expect(page.getByTestId('dot-preset-b')).toHaveValue('3-on-3-off')

		await page.getByTestId('dot-advanced-a').click()
		await page.getByTestId('dot-night-off-template-a').click()
		await expect(page.getByTestId('dot-editor-wrap-a')).toBeVisible()
		await page.getByTestId('shift-work-editor-apply').click()
		await expect(page.getByTestId('dot-custom-note-a')).toBeVisible()

		await expect
			.poll(async () => {
				const text = await page.getByTestId('dot-stats').innerText()
				const match = text.match(/Common free days:\s*(\d+)/i)
				return match ? Number(match[1]) : -1
			})
			.toBe(0)

		await page.getByTestId('dot-edit-cycle-a').click()
		await expect(page.getByTestId('dot-editor-wrap-a')).toBeVisible()
		const firstWorkRow = page
			.getByTestId('shift-work-custom-editor')
			.locator('li')
			.first()
		await firstWorkRow.locator('input[type="time"]').fill('08:00')
		await firstWorkRow.locator('input[type="number"]').first().fill('1')
		await page.getByTestId('shift-work-editor-apply').click()

		await expect
			.poll(async () => {
				const text = await page.getByTestId('dot-stats').innerText()
				const match = text.match(/Common free days:\s*(\d+)/i)
				return match ? Number(match[1]) : -1
			})
			.toBe(10)

		await page.setViewportSize({ width: 1280, height: 900 })
		await page.screenshot({
			path: path.join(QA_DIR, '5e-desktop-comparison-edit.png'),
			fullPage: true,
		})
		await page.setViewportSize({ width: 390, height: 844 })
		await page.screenshot({
			path: path.join(QA_DIR, '5e-mobile-comparison-edit.png'),
			fullPage: true,
		})
	})

	test('ICS export embeds persisted schedule identity', async ({ page }) => {
		await page.goto('/shift-work/calendar')
		// Change away from the landing default so persistence writes a workspace.
		await page.getByTestId('shift-work-preset-select').selectOption('3-on-3-off')
		await expect
			.poll(async () =>
				page.evaluate((key) => localStorage.getItem(key), WORKSPACE_STORAGE_KEY),
			)
			.not.toBeNull()
		const scheduleId = await page.evaluate((key) => {
			const raw = localStorage.getItem(key)
			if (!raw) return null
			const parsed = JSON.parse(raw) as {
				workspace?: { scheduleId?: string }
			}
			return parsed.workspace?.scheduleId ?? null
		}, WORKSPACE_STORAGE_KEY)
		expect(scheduleId).toBeTruthy()

		if (!(await page.getByTestId('shift-work-export-ics').count())) {
			await page.getByTestId('shift-work-export-panel-toggle').click()
		}
		const downloadPromise = page.waitForEvent('download')
		await page.getByTestId('shift-work-export-ics').click()
		const download = await downloadPromise
		const target = path.join(QA_DIR, '5e-stable-uid.ics')
		await download.saveAs(target)
		const ics = fs.readFileSync(target, 'utf8')
		expect(ics).toContain(`UID:${scheduleId}-`)
		expect(ics).not.toMatch(/UID:ui_\d+-ui_\d+__/)
	})
})
