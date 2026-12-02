/**
 * Capture desktop/mobile Consent Manager screenshots for Phase 7E.2 evidence.
 * Expects a local production server on http://localhost:3000.
 */

import { chromium, devices } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

const OUT = join('docs', 'shift-work', 'evidence', 'phase-7e2')
const VENDOR_RE = /mc\.yandex\.|yandex\.ru\/ads|webvisor|an\.yandex/

async function mockVendors (page) {
	await page.route(VENDOR_RE, async (route) => {
		await route.fulfill({ status: 204, contentType: 'text/plain', body: '' })
	})
}

async function capture (context, basename) {
	const page = await context.newPage()
	await mockVendors(page)
	await page.goto('http://localhost:3000/')
	await page.getByTestId('consent-banner').waitFor()
	await page.screenshot({
		path: join(OUT, `${basename}-banner.png`),
		fullPage: false,
	})
	await page.getByTestId('consent-customize').click()
	await page.getByTestId('consent-preferences-dialog').waitFor()
	await page.screenshot({
		path: join(OUT, `${basename}-preferences.png`),
		fullPage: false,
	})
	await page.close()
}

mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch()
const desk = await browser.newContext({ viewport: { width: 1280, height: 800 } })
await capture(desk, 'consent-desktop')
await desk.close()

const mobile = await browser.newContext({ ...devices['iPhone 12'] })
await capture(mobile, 'consent-mobile')
await mobile.close()
await browser.close()

console.log('screenshots-ok')
