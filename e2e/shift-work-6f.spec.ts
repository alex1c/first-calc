/**
 * Phase 6F — consolidated international localization quality gate (browser).
 */

import { test, expect } from '@playwright/test'
import path from 'node:path'
import fs from 'node:fs'
import { listShiftWorkShippedPages } from '../lib/shift-work/seo'
import { PT_BR_PHASE_6D_PAGE_IDS } from '../lib/shift-work/i18n/pt-br-page-matrix'
import { DE_PHASE_6E_PAGE_IDS } from '../lib/shift-work/i18n/de-page-matrix'
import { resolveShiftWorkLocalePath } from '../lib/shift-work/i18n/routes'
import { requireShiftWorkSeoPage } from '../lib/shift-work/seo'

const OUT = path.join(process.cwd(), 'qa-artifacts', 'phase-6f')

// Third-party trackers that must never load on privacy-isolated Shift Work pages.
const TRACKING_URL =
	/mc\.yandex\.ru|yandex\.ru\/ads|yandex\.ru\/metrika|webvisor|google-analytics|googletagmanager|doubleclick/i

test.beforeAll(() => {
	fs.mkdirSync(OUT, { recursive: true })
})

/** All 59 shipped page×locale public paths for consolidated HTTP checks. */
function shippedLocalePaths (): { locale: string; path: string }[] {
	const en = listShiftWorkShippedPages().map((page) => ({
		locale: 'en',
		path: resolveShiftWorkLocalePath(page, 'en'),
	}))
	const pt = PT_BR_PHASE_6D_PAGE_IDS.map((id) => ({
		locale: 'pt-BR',
		path: resolveShiftWorkLocalePath(requireShiftWorkSeoPage(id), 'pt-BR'),
	}))
	const de = DE_PHASE_6E_PAGE_IDS.map((id) => ({
		locale: 'de',
		path: resolveShiftWorkLocalePath(requireShiftWorkSeoPage(id), 'de'),
	}))
	return [...en, ...pt, ...de]
}

const SAMPLE_ROUTES = [
	{ locale: 'en', path: '/shift-work', h1: /Shift Work Tools/i, lang: 'en' },
	{
		locale: 'pt-BR',
		path: '/pt-BR/shift-work',
		h1: /Ferramentas de Escala/i,
		lang: 'pt-BR',
	},
	{
		locale: 'de',
		path: '/de/shift-work',
		h1: /Schichtarbeit-Tools/i,
		lang: 'de',
	},
	{
		locale: 'en',
		path: '/shift-work/calendar',
		h1: null,
		lang: 'en',
	},
	{
		locale: 'pt-BR',
		path: '/pt-BR/shift-work/calendario',
		h1: null,
		lang: 'pt-BR',
	},
	{
		locale: 'de',
		path: '/de/shift-work/schichtkalender',
		h1: null,
		lang: 'de',
	},
] as const

test.describe('Phase 6F international localization quality gate', () => {
	test.setTimeout(240_000)

	test('all 59 shipped combinations return HTTP 200 with indexable robots HTML', async ({
		request,
	}) => {
		const routes = shippedLocalePaths()
		expect(routes).toHaveLength(59)
		const failures: string[] = []
		for (const route of routes) {
			const res = await request.get(route.path)
			if (res.status() !== 200) {
				failures.push(`${route.path} status=${res.status()}`)
				continue
			}
			const html = await res.text()
			if (/name="robots"[^>]*content="[^"]*noindex/i.test(html)) {
				failures.push(`${route.path} still has noindex`)
			}
			if (!/name="robots"[^>]*content="[^"]*\bindex\b/i.test(html)) {
				failures.push(`${route.path} missing index robots`)
			}
			// Reject obvious raw translation-key leakage in SSR HTML.
			if (
				html.includes('__MISSING_KEY__') ||
				html.includes('shift-work.ui.')
			) {
				failures.push(`${route.path} raw translation key leakage`)
			}
		}
		expect(failures, failures.join('\n')).toEqual([])
	})

	test('representative routes return 200 with correct lang and privacy meta', async ({
		page,
	}) => {
		for (const route of SAMPLE_ROUTES) {
			const response = await page.goto(route.path)
			expect(response?.status(), route.path).toBe(200)
			await expect(page.locator('html')).toHaveAttribute(
				'lang',
				route.lang,
			)
			await expect(
				page.locator('meta[name="first-calc-tracking"]'),
			).toHaveAttribute('content', 'disabled')
			if (route.h1) {
				await expect(
					page.getByRole('heading', { level: 1, name: route.h1 }),
				).toBeVisible()
			}
			const robots = await page
				.locator('meta[name="robots"]')
				.getAttribute('content')
			expect(robots || '').toMatch(/\bindex\b/i)
			expect(robots || '').toMatch(/index/i)
			expect(robots || '').not.toMatch(/noindex/i)
		}
	})

	test('privacy runtime probes block trackers on EN/pt-BR/de hubs', async ({
		page,
	}) => {
		for (const pathName of [
			'/shift-work',
			'/pt-BR/shift-work',
			'/de/shift-work',
		]) {
			const trackingHits: string[] = []
			page.on('request', (req) => {
				if (TRACKING_URL.test(req.url())) {
					trackingHits.push(req.url())
				}
			})
			await page.goto(pathName, { waitUntil: 'networkidle' })
			await expect(
				page.locator('meta[name="first-calc-tracking"]'),
			).toHaveAttribute('content', 'disabled')
			const hasYm = await page.evaluate(
				() => typeof (window as { ym?: unknown }).ym !== 'undefined',
			)
			expect(hasYm, pathName).toBe(false)
			expect(trackingHits, `${pathName}: ${trackingHits.join(', ')}`).toEqual(
				[],
			)
			page.removeAllListeners('request')
		}
	})

	test('unavailable combinations and calculator market routes 404', async ({
		page,
	}) => {
		for (const route of [
			'/pt-BR/shift-work/fifo',
			'/de/shift-work/fifo',
			'/pt-BR/shift-work/escalas/48-96',
			'/de/shift-work/schichtplaene/24-72',
			'/ru/shift-work',
			'/pt-BR/calculators',
			'/de/calculators',
		]) {
			const response = await page.goto(route)
			expect(response?.status(), route).toBe(404)
		}
	})

	test('profession hub CTAs keep market locale prefixes', async ({
		page,
	}) => {
		await page.goto('/de/shift-work/feuerwehr')
		await expect(
			page.getByRole('heading', {
				level: 1,
				name: /Feuerwehr-Schichtkalender/i,
			}),
		).toBeVisible()
		const ffCta = page.getByRole('link', {
			name: /Feuerwehr-Kalender öffnen/i,
		})
		await expect(ffCta).toHaveAttribute(
			'href',
			'/de/shift-work/feuerwehr/kalender',
		)

		await page.goto('/pt-BR/shift-work/enfermagem')
		const nuCta = page.getByRole('link', {
			name: /Abrir calendário de enfermagem/i,
		})
		await expect(nuCta).toHaveAttribute(
			'href',
			'/pt-BR/shift-work/enfermagem/calendario',
		)
	})

	test('three-language switch preserves explicit week-start preference', async ({
		page,
	}) => {
		await page.goto('/shift-work/calendar')
		const advanced = page.locator('details').filter({
			has: page.getByText(/More settings/i),
		})
		await advanced.locator('summary').click()
		await page.getByTestId('shift-work-week-start').selectOption('0')
		await page.waitForTimeout(1200)

		await page.locator('header select').selectOption('de')
		await page.waitForURL(/\/de\/shift-work\/schichtkalender/)
		await expect
			.poll(async () => {
				const panel = page.locator('details').filter({
					has: page.getByText(/Weitere Einstellungen|More settings/i),
				})
				if (!(await panel.count())) return 'missing'
				if (
					!(await panel.evaluate(
						(el) => (el as HTMLDetailsElement).open,
					))
				) {
					await panel.locator('summary').click()
				}
				return page.getByTestId('shift-work-week-start').inputValue()
			})
			.toBe('0')

		await page.locator('header select').selectOption('pt-BR')
		await page.waitForURL(/\/pt-BR\/shift-work\/calendario/)
		await expect
			.poll(async () => {
				const panel = page.locator('details').filter({
					has: page.getByText(
						/Mais configurações|Weitere Einstellungen|More settings/i,
					),
				})
				if (!(await panel.count())) return 'missing'
				if (
					!(await panel.evaluate(
						(el) => (el as HTMLDetailsElement).open,
					))
				) {
					await panel.locator('summary').click()
				}
				return page.getByTestId('shift-work-week-start').inputValue()
			})
			.toBe('0')
	})

	test('PDF samples in three languages include localized public URLs', async ({
		page,
	}) => {
		const samples = [
			{
				path: '/shift-work/calendar',
				out: 'sample-calendar-en.pdf',
				needle: 'first-calc.com/shift-work/calendar',
			},
			{
				path: '/pt-BR/shift-work/calendario',
				out: 'sample-calendario-pt-BR.pdf',
				needle: 'first-calc.com/pt-BR/shift-work/calendario',
			},
			{
				path: '/de/shift-work/schichtkalender',
				out: 'sample-schichtkalender-de.pdf',
				needle: 'first-calc.com/de/shift-work/schichtkalender',
			},
		] as const

		for (const sample of samples) {
			await page.goto(sample.path)
			if (!(await page.getByTestId('shift-work-export-pdf').count())) {
				await page.getByTestId('shift-work-export-panel-toggle').click()
			}
			const downloadPromise = page.waitForEvent('download', {
				timeout: 60_000,
			})
			await page.getByTestId('shift-work-export-pdf').click()
			const download = await downloadPromise
			const target = path.join(OUT, sample.out)
			await download.saveAs(target)
			const latin = fs.readFileSync(target).toString('latin1')
			expect(latin.startsWith('%PDF')).toBe(true)
			expect(latin).toContain(sample.needle)
		}
	})

	test('mobile widths avoid horizontal overflow on German compound labels', async ({
		page,
	}) => {
		for (const width of [320, 390]) {
			await page.setViewportSize({ width, height: 844 })
			await page.goto('/de/shift-work/schichtkalender')
			const overflow = await page.evaluate(() => {
				const doc = document.documentElement
				return doc.scrollWidth > doc.clientWidth + 1
			})
			expect(overflow, `${width}px overflow`).toBe(false)
			await page.screenshot({
				path: path.join(OUT, `schichtkalender-${width}-viewport.png`),
			})
		}
	})
})
