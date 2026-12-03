/**
 * Phase 3E.3 — Internal SEO Quality Gate (runtime/SSR/privacy/mobile).
 *
 * Path note: Playwright testDir is `./e2e` (not `tests/e2e`).
 * Failures are written under qa-artifacts/phase-3e3/failures/.
 */

import { test, expect, type Page } from '@playwright/test'
import path from 'node:path'
import fs from 'node:fs'
import {
	listShiftWorkShippedPages,
	requireShiftWorkSeoPage,
	type ShiftWorkPageId,
} from '../lib/shift-work/seo'
import { PRIVACY_SYNTHETIC_MARKERS } from '../lib/shift-work/privacy'
import { PRODUCTION_ORIGIN } from '../lib/site-url'

const OUT = path.join(process.cwd(), 'qa-artifacts', 'phase-3e3')
const SHOTS = path.join(OUT, 'screenshots')
const FAILURES = path.join(OUT, 'failures')

const SHIPPED = listShiftWorkShippedPages()
const SHIPPED_ROUTES = SHIPPED.map((page) => page.route)

const FORBIDDEN_PUBLIC_COPY = [
	/noindex/i,
	/release gate/i,
	/engine-generated/i,
	/verificationStatus/i,
	/releaseEligibility/i,
	/evergreen calendar/i,
]

const TRACKING_URL =
	/mc\.yandex\.ru|yandex\.ru\/ads|yandex\.ru\/metrika|webvisor|google-analytics|googletagmanager|doubleclick/i

function writeFailure (name: string, body: string) {
	fs.mkdirSync(FAILURES, { recursive: true })
	fs.writeFileSync(
		path.join(FAILURES, `${name.replace(/[^\w.-]+/g, '_')}.txt`),
		body,
		'utf8',
	)
}

async function collectShiftWorkHrefs (page: Page): Promise<string[]> {
	return page.evaluate(() => {
		const hrefs = Array.from(document.querySelectorAll('a[href]'))
			.map((el) => (el as HTMLAnchorElement).getAttribute('href') || '')
			.filter((href) => href.startsWith('/shift-work'))
			.map((href) => href.split('#')[0].split('?')[0])
		return [...new Set(hrefs)]
	})
}

test.beforeAll(() => {
	fs.mkdirSync(SHOTS, { recursive: true })
	fs.mkdirSync(FAILURES, { recursive: true })
})

test.describe('Phase 3E.3 SEO quality gate', () => {
	test('shipped inventory matches registry as release-approved', async () => {
		expect(SHIPPED_ROUTES.length).toBeGreaterThanOrEqual(17)
		expect(SHIPPED).toHaveLength(24)
		expect(
			SHIPPED.every((page) => page.releaseStatus === 'release-approved'),
		).toBe(true)
		expect(SHIPPED.every((page) => page.privacySurface === 'privacy')).toBe(true)
	})

	for (const pageMeta of SHIPPED) {
		test(`${pageMeta.route} returns 200 with SEO/privacy/SSR contracts`, async ({
			page,
			baseURL,
		}) => {
			const trackingHits: string[] = []
			page.on('request', (req) => {
				if (TRACKING_URL.test(req.url())) trackingHits.push(req.url())
			})

			const response = await page.goto(pageMeta.route, {
				waitUntil: 'domcontentloaded',
			})
			expect(response?.status()).toBe(200)

			await expect(page.locator('html')).toHaveAttribute(
				'data-privacy-surface',
				'shift-work',
			)
			await expect(page.locator('h1')).toHaveCount(1)

			const title = await page.title()
			expect(title.trim().length).toBeGreaterThan(0)
			expect(title).toContain('First Calc')

			const description = await page
				.locator('meta[name="description"]')
				.getAttribute('content')
			expect((description || '').trim().length).toBeGreaterThan(0)

			const robots = await page
				.locator('meta[name="robots"]')
				.getAttribute('content')
			expect(robots || '').toMatch(/\bindex\b/i)
			expect(robots || '').toMatch(/index/i)
			expect(robots || '').not.toMatch(/noindex/i)

			const canonical = await page
				.locator('link[rel="canonical"]')
				.getAttribute('href')
			expect(canonical).toMatch(/^https:\/\//)
			expect(canonical).toContain(pageMeta.route)
			expect(canonical?.endsWith(pageMeta.route) || canonical?.endsWith(`${pageMeta.route}/`)).toBe(
				true,
			)
			// Absolute production-style origin preferred; localhost allowed only if env forced.
			if (canonical && !canonical.includes('localhost')) {
				expect(canonical.startsWith(PRODUCTION_ORIGIN)).toBe(true)
			}

			const hreflang = page.locator('link[rel="alternate"][hreflang]')
			const hreflangCount = await hreflang.count()
			if (hreflangCount > 0) {
				const langs: string[] = []
				for (let i = 0; i < hreflangCount; i += 1) {
					langs.push((await hreflang.nth(i).getAttribute('hreflang')) || '')
				}
				/*
				 * Phase 6+: reciprocal hreflang includes every available locale
				 * plus x-default → English. EN-only pages stay en + x-default.
				 */
				const expected = [...pageMeta.availableLocales, 'x-default'].sort()
				expect(langs.sort()).toEqual(expected)
				expect(langs).toContain('en')
				expect(langs).toContain('x-default')
				for (let i = 0; i < hreflangCount; i += 1) {
					const href = await hreflang.nth(i).getAttribute('href')
					expect(href || '').not.toMatch(/\/en(\/|$)/)
				}
			}

			const html = await page.content()
			for (const marker of PRIVACY_SYNTHETIC_MARKERS) {
				expect(html).not.toContain(marker)
			}
			expect(page.url()).not.toMatch(/PRIVACY_MARKER_/i)
			expect(title).not.toMatch(/PRIVACY_MARKER_/i)
			expect(description || '').not.toMatch(/PRIVACY_MARKER_/i)

			const jsonLdScripts = page.locator('script[type="application/ld+json"]')
			const jsonLdCount = await jsonLdScripts.count()
			expect(jsonLdCount).toBeGreaterThan(0)
			const h1Text = (await page.locator('h1').innerText()).trim()
			let sawBreadcrumb = false
			for (let i = 0; i < jsonLdCount; i += 1) {
				const raw = await jsonLdScripts.nth(i).innerText()
				expect(raw).not.toMatch(/PRIVACY_MARKER_/i)
				const parsed = JSON.parse(raw) as Record<string, unknown>
				if (parsed['@type'] === 'BreadcrumbList') {
					sawBreadcrumb = true
					const elements = parsed.itemListElement as Array<{ name?: string }>
					expect(Array.isArray(elements)).toBe(true)
					expect(elements.length).toBeGreaterThan(0)
				}
				if (
					parsed['@type'] === 'WebApplication' ||
					parsed['@type'] === 'Article'
				) {
					const blob = JSON.stringify(parsed)
					expect(blob.length).toBeGreaterThan(20)
					// Structured data should not invent personal schedule state.
					expect(blob).not.toMatch(/anchorDate=|cycleOffset=/i)
				}
			}
			expect(sawBreadcrumb).toBe(true)
			expect(h1Text.length).toBeGreaterThan(0)

			const crumbNav = page.locator('nav[aria-label="Breadcrumb"]')
			await expect(crumbNav).toBeVisible()
			const crumbText = await crumbNav.innerText()
			expect(crumbText).toMatch(/Shift Work/i)
			// Current page may be a non-link crumb; parent links must remain present.
			if (pageMeta.breadcrumbParentId) {
				const parent = requireShiftWorkSeoPage(pageMeta.breadcrumbParentId)
				await expect(
					crumbNav.locator(`a[href="${parent.route}"]`),
				).toHaveCount(1)
			}

			expect(trackingHits).toEqual([])
			await expect(page.locator('script[src*="mc.yandex.ru"]')).toHaveCount(0)
			await expect(page.locator('script[src*="yandex.ru/ads"]')).toHaveCount(0)

			// Soft jargon scan on visible body text (exclude methodology technical defs).
			if (pageMeta.id !== 'SW-METHODOLOGY') {
				const bodyText = await page.locator('body').innerText()
				for (const pattern of FORBIDDEN_PUBLIC_COPY) {
					if (pattern.test(bodyText)) {
						writeFailure(
							`${pageMeta.id}-jargon`,
							`Forbidden public copy matched ${pattern} on ${pageMeta.route}\nBase: ${baseURL}`,
						)
						expect(bodyText).not.toMatch(pattern)
					}
				}
			}
		})
	}

	test('titles and descriptions are unique across shipped pages', async ({
		page,
	}) => {
		const titles: string[] = []
		const descriptions: string[] = []
		for (const route of SHIPPED_ROUTES) {
			await page.goto(route)
			titles.push(await page.title())
			descriptions.push(
				(await page
					.locator('meta[name="description"]')
					.getAttribute('content')) || '',
			)
		}
		expect(new Set(titles).size).toBe(titles.length)
		expect(new Set(descriptions).size).toBe(descriptions.length)
	})

	test('sitemap includes indexable Shift Work locale URLs', async ({
		request,
	}) => {
		const res = await request.get('/sitemap.xml')
		expect(res.status()).toBe(200)
		const xml = await res.text()
		expect(xml).toMatch(/\/shift-work/)
		const matches = xml.match(/<loc>[^<]*\/shift-work[^<]*<\/loc>/gi) || []
		expect(matches.length).toBeGreaterThanOrEqual(24)
	})

	test('candidate routes stay out of public hub links', async ({ page }) => {
		await page.goto('/shift-work')
		// Candidates / deferred only — Days Off Together is implemented.
		await expect(page.locator('a[href*="am-i-working"]')).toHaveCount(0)
		await expect(page.locator('a[href*="/research"]')).toHaveCount(0)
		await expect(page.locator('a[href*="panama"]')).toHaveCount(0)
	})

	test('compare-schedules is standard-pattern comparison only', async ({
		page,
	}) => {
		await page.goto('/shift-work/compare-schedules')
		await expect(
			page.getByRole('heading', { level: 1, name: 'Compare shift schedules' }),
		).toBeVisible()
		const body = await page.locator('body').innerText()
		expect(body).toMatch(/not two personal calendars/i)
		expect(body).toMatch(/days off together/i)
		// Phase 5C shipped Days Off Together — copy points users there instead of
		// the older “not available here” deferral wording.
		expect(body).toMatch(/personal planning/i)
		expect(body).not.toMatch(/official (fire|department|agency) roster/i)
		await expect(page.locator('table')).toHaveCount(2)
	})

	test('SSR HTML exposes H1, definitions/tables, and links without JS', async ({
		browser,
	}) => {
		const context = await browser.newContext({ javaScriptEnabled: false })
		const page = await context.newPage()
		const samples: { route: string; checks: RegExp[] }[] = [
			{
				route: '/shift-work',
				checks: [/Shift Work Tools/i, /Open shift calendar/i],
			},
			{
				route: '/shift-work/methodology',
				checks: [/methodology/i, /Assignment starts versus days with work/i],
			},
			{
				route: '/shift-work/compare-schedules',
				checks: [/Shared example assumptions/i, /12-hour on\/off patterns/i],
			},
			{
				route: '/shift-work/schedules/48-96',
				checks: [/Key facts/i, /Days with work/i, /not automatically a full day off/i],
			},
			{
				route: '/shift-work/calendar-2027',
				checks: [/Quick setup for 2027/i, /pattern comparison/i],
			},
		]

		for (const sample of samples) {
			const res = await page.goto(sample.route)
			expect(res?.status()).toBe(200)
			await expect(page.locator('h1')).toHaveCount(1)
			const html = await page.content()
			for (const check of sample.checks) {
				expect(html).toMatch(check)
			}
			expect(html).toMatch(/application\/ld\+json/)
		}
		await context.close()
	})

	test('internal Shift Work links resolve to shipped routes', async ({
		page,
		request,
	}) => {
		// Hub now links firefighter/nurse/FIFO profession trees — allow extra GET budget.
		test.setTimeout(60_000)
		const shipped = new Set(SHIPPED_ROUTES)
		const broken: string[] = []
		const sampled = [
			'/shift-work',
			'/shift-work/schedules',
			'/shift-work/compare-schedules',
			'/shift-work/schedules/4-on-4-off',
			'/shift-work/methodology',
		]

		for (const route of sampled) {
			await page.goto(route)
			const hrefs = await collectShiftWorkHrefs(page)
			for (const href of hrefs) {
				if (!shipped.has(href)) {
					broken.push(`${route} -> ${href} (not shipped)`)
					continue
				}
				const res = await request.get(href)
				if (res.status() !== 200) {
					broken.push(`${route} -> ${href} status ${res.status()}`)
				}
			}
		}

		if (broken.length) {
			writeFailure('broken-internal-links', broken.join('\n'))
		}
		expect(broken).toEqual([])
	})

	test('breadcrumbs match registry hierarchy on sample pages', async ({
		page,
	}) => {
		const samples: { id: ShiftWorkPageId; route: string }[] = [
			{ id: 'SW-SCH-2-2', route: '/shift-work/schedules/2-on-2-off' },
			{ id: 'SW-SCH-24-72', route: '/shift-work/schedules/24-72' },
			{ id: 'SW-COMPARE-SCHEDULES', route: '/shift-work/compare-schedules' },
			{ id: 'SW-METHODOLOGY', route: '/shift-work/methodology' },
		]

		for (const sample of samples) {
			const expected = requireShiftWorkSeoPage(sample.id)
			await page.goto(sample.route)
			const crumbNav = page.locator('nav[aria-label="Breadcrumb"]')
			await expect(crumbNav).toBeVisible()
			await expect(crumbNav).toContainText('Shift Work')
			if (expected.breadcrumbParentId) {
				const parent = requireShiftWorkSeoPage(expected.breadcrumbParentId)
				await expect(
					crumbNav.locator(`a[href="${parent.route}"]`),
				).toHaveCount(1)
			}
		}
	})

	test('methodology assumptions remain visible', async ({ page }) => {
		await page.goto('/shift-work/methodology')
		await expect(
			page.getByRole('heading', {
				name: 'Assignment starts versus days with work',
			}),
		).toBeVisible()
		await expect(
			page.getByRole('heading', { name: 'Timezone and DST handling' }),
		).toBeVisible()
		await expect(
			page.getByText(/Average weekly hours|nominal|elapsed/i).first(),
		).toBeVisible()
	})

	test('mobile viewport has no horizontal overflow on key pages', async ({
		page,
	}, testInfo) => {
		const routes = [
			'/shift-work',
			'/shift-work/compare-schedules',
			'/shift-work/schedules/2-on-2-off',
			'/shift-work/schedules/48-96',
			'/shift-work/calendar-2027',
		]
		const widths = [320, 390]
		const overflows: string[] = []

		for (const width of widths) {
			await page.setViewportSize({ width, height: 844 })
			for (const route of routes) {
				await page.goto(route)
				await page.waitForTimeout(200)
				const metrics = await page.evaluate(() => ({
					scrollWidth: document.documentElement.scrollWidth,
					clientWidth: document.documentElement.clientWidth,
				}))
				if (metrics.scrollWidth > metrics.clientWidth + 1) {
					overflows.push(
						`${route} @${width}px scroll=${metrics.scrollWidth} client=${metrics.clientWidth}`,
					)
				}
			}
		}

		if (overflows.length) {
			writeFailure(`overflow-${testInfo.project.name}`, overflows.join('\n'))
		}
		expect(overflows).toEqual([])
	})

	test('keyboard focus is visible on primary hub controls', async ({ page }) => {
		await page.setViewportSize({ width: 1280, height: 900 })
		await page.goto('/shift-work')
		await page.keyboard.press('Tab')
		await page.keyboard.press('Tab')
		await page.keyboard.press('Tab')
		const focused = await page.evaluate(() => {
			const el = document.activeElement as HTMLElement | null
			if (!el) return null
			const style = window.getComputedStyle(el)
			return {
				tag: el.tagName,
				text: (el.innerText || el.getAttribute('aria-label') || '').slice(0, 80),
				outline: style.outlineStyle,
				outlineWidth: style.outlineWidth,
				boxShadow: style.boxShadow,
			}
		})
		expect(focused).toBeTruthy()
		// Accept either native outline or Tailwind ring/box-shadow focus treatment.
		const hasFocusCue =
			(focused?.outline && focused.outline !== 'none') ||
			(focused?.outlineWidth && focused.outlineWidth !== '0px') ||
			(focused?.boxShadow && focused.boxShadow !== 'none')
		if (!hasFocusCue) {
			writeFailure(
				'keyboard-focus',
				`No visible focus cue after Tab on hub. Focused: ${JSON.stringify(focused)}`,
			)
		}
		expect(hasFocusCue).toBe(true)
	})

	test('work/off/carry-in cells expose accessible names beyond color', async ({
		page,
	}) => {
		// Month view surfaces aria-labels and data-occupancy for work / free / carry-in.
		await page.goto('/shift-work/calendar')
		await page.locator('label', { hasText: 'Shift pattern' }).locator('select').selectOption('4-on-4-off')
		await page.locator('input[type="date"]').first().fill('2027-01-01')
		await page.getByRole('button', { name: 'Month', exact: true }).click()

		const workCell = page.locator('[data-testid="shift-work-day-cell"][data-occupancy="work"]').first()
		const freeCell = page.locator('[data-testid="shift-work-day-cell"][data-occupancy="fully-free"]').first()
		await expect(workCell).toBeVisible({ timeout: 15000 })
		await expect(freeCell).toBeVisible()

		const workName = await workCell.getAttribute('aria-label')
		const freeName = await freeCell.getAttribute('aria-label')
		expect(workName).toBeTruthy()
		expect(freeName).toBeTruthy()
		expect(workName!).toMatch(/work|occupied/i)
		expect(freeName!).toMatch(/free/i)
		expect(workName).not.toEqual(freeName)

		// Legend provides non-color status wording on the same surface.
		await expect(page.getByText('Fully free').first()).toBeVisible()
		await expect(page.getByText('Work day').first()).toBeVisible()

		// Carry-in is pattern-dependent; when present it must have a distinct name.
		const carry = page.locator('[data-testid="shift-work-day-cell"][data-occupancy="carry-in"]')
		if ((await carry.count()) > 0) {
			const carryName = await carry.first().getAttribute('aria-label')
			expect(carryName).toMatch(/carry|overnight|occupied/i)
		}
	})

	test('capture Phase 3E.3 review screenshots', async ({ page }, testInfo) => {
		// Desktop screenshots primarily from chromium; mobile project still captures mobile set.
		const isMobile = testInfo.project.name.toLowerCase().includes('mobile')
		const shots: { route: string; name: string }[] = [
			{ route: '/shift-work', name: 'hub' },
			{ route: '/shift-work/calendar-2027', name: 'calendar-2027' },
			{ route: '/shift-work/schedules', name: 'schedules' },
			{ route: '/shift-work/compare-schedules', name: 'compare' },
			{ route: '/shift-work/schedules/2-on-2-off', name: '2-on-2-off' },
			{ route: '/shift-work/schedules/48-96', name: '48-96' },
		]

		for (const shot of shots) {
			if (isMobile) {
				await page.setViewportSize({ width: 390, height: 844 })
				await page.goto(shot.route)
				await page.waitForTimeout(300)
				await page.screenshot({
					path: path.join(SHOTS, `${shot.name}-mobile.png`),
					fullPage: true,
				})
			} else {
				await page.setViewportSize({ width: 1280, height: 900 })
				await page.goto(shot.route)
				await page.waitForTimeout(300)
				await page.screenshot({
					path: path.join(SHOTS, `${shot.name}-desktop.png`),
					fullPage: true,
				})
			}
		}
	})
})
