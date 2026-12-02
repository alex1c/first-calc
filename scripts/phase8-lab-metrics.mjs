/**
 * Laboratory browser metrics for Phase 8 (not RUM / Core Web Vitals).
 * Requires production server on localhost:3000.
 */
import { chromium, devices } from '@playwright/test'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const OUT = join('docs', 'shift-work', 'evidence', 'phase-8')
mkdirSync(OUT, { recursive: true })

const VENDOR_RE = /mc\.yandex\.|yandex\.ru\/ads|webvisor|an\.yandex/

async function measure (browser, label, url, viewport) {
	const context = await browser.newContext(
		viewport ? { viewport } : { ...devices['iPhone 12'] },
	)
	const page = await context.newPage()
	await page.route(VENDOR_RE, (route) =>
		route.fulfill({ status: 204, body: '' }),
	)
	const started = Date.now()
	const response = await page.goto(url, { waitUntil: 'domcontentloaded' })
	const dcl = Date.now() - started
	await page.waitForLoadState('networkidle').catch(() => {})
	const metrics = await page.evaluate(() => {
		const nav = performance.getEntriesByType('navigation')[0]
		const paint = performance.getEntriesByType('paint')
		return {
			status: document.readyState,
			title: document.title,
			h1: document.querySelector('h1')?.textContent?.trim() || null,
			robots:
				document
					.querySelector('meta[name="robots"]')
					?.getAttribute('content') || null,
			navType: nav?.type || null,
			domContentLoaded:
				nav?.domContentLoadedEventEnd && nav?.startTime != null
					? Math.round(nav.domContentLoadedEventEnd - nav.startTime)
					: null,
			loadEvent:
				nav?.loadEventEnd && nav?.startTime != null
					? Math.round(nav.loadEventEnd - nav.startTime)
					: null,
			transferSize: nav?.transferSize ?? null,
			fp: paint.find((p) => p.name === 'first-paint')?.startTime ?? null,
			fcp:
				paint.find((p) => p.name === 'first-contentful-paint')
					?.startTime ?? null,
		}
	})
	await page.screenshot({
		path: join(OUT, `${label}.png`),
		fullPage: false,
	})
	await context.close()
	return {
		label,
		url,
		httpStatus: response?.status() ?? null,
		gotoDomContentLoadedMs: dcl,
		...metrics,
	}
}

const browser = await chromium.launch()
const results = []
results.push(
	await measure(browser, 'hub-desktop', 'http://localhost:3000/shift-work', {
		width: 1280,
		height: 800,
	}),
)
results.push(
	await measure(
		browser,
		'calendar-desktop',
		'http://localhost:3000/shift-work/calendar',
		{ width: 1280, height: 800 },
	),
)
results.push(
	await measure(
		browser,
		'calendar-mobile-320',
		'http://localhost:3000/shift-work/calendar',
		{ width: 320, height: 640 },
	),
)
results.push(
	await measure(
		browser,
		'hub-pt-br',
		'http://localhost:3000/pt-BR/shift-work',
		{ width: 1280, height: 800 },
	),
)
results.push(
	await measure(browser, 'hub-de', 'http://localhost:3000/de/shift-work', {
		width: 1280,
		height: 800,
	}),
)
results.push(
	await measure(browser, 'privacy-en', 'http://localhost:3000/privacy', {
		width: 1280,
		height: 800,
	}),
)
await browser.close()

writeFileSync(join(OUT, 'lab-metrics.json'), JSON.stringify(results, null, 2))
console.log(JSON.stringify(results, null, 2))
