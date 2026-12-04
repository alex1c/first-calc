/**
 * Phase 2A privacy surface static checks.
 */

import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
	SHIFT_WORK_PRIVACY_SURFACE,
	SHIFT_WORK_REAL_DATA_ENABLED,
} from '@/lib/shift-work/privacy'

describe('Shift Work privacy surface', () => {
	it('enables real-data mode only with privacy surface constants present', () => {
		// Flipped true after recorded runtime privacy evidence (Phase 2A).
		expect(SHIFT_WORK_REAL_DATA_ENABLED).toBe(true)
		expect(SHIFT_WORK_PRIVACY_SURFACE).toBe('shift-work')
	})

	it('privacy root layout omits Ads and uses gated SiteMetrikaGate', () => {
		const layout = readFileSync(
			join(process.cwd(), 'app/(privacy)/layout.tsx'),
			'utf8',
		)
		expect(layout).not.toContain('mc.yandex.ru')
		expect(layout).not.toContain('yandex.ru/ads')
		expect(layout).not.toContain('YandexMetrika')
		expect(layout).toContain('SiteMetrikaGate')
		expect(layout).toContain('data-privacy-surface="shift-work"')
		// Layout must not permanently force noindex — pages own release-controlled robots.
		expect(layout).toContain('Indexability is owned by per-page registry metadata')
	})

	it('tracked root layout gates Metrika and Ads behind Consent Manager', () => {
		const layout = readFileSync(
			join(process.cwd(), 'app/(tracked)/layout.tsx'),
			'utf8',
		)
		// Phase 7E.2: no SSR vendor tags — client gate mounts after consent.
		expect(layout).toContain('TrackedVendorGate')
		expect(layout).toContain('ConsentManager')
		expect(layout).not.toContain('mc.yandex.ru')
		expect(layout).not.toContain('yandex.ru/ads')
		const gate = readFileSync(
			join(process.cwd(), 'components/consent/tracked-vendor-gate.tsx'),
			'utf8',
		)
		expect(gate).toContain('SiteMetrikaGate')
		expect(gate).toContain('yandex.ru/ads')
	})

	it('public Shift Work copy no longer claims schedule saving is unavailable', () => {
		const files = [
			'app/(privacy)/[locale]/shift-work/calendar/page.tsx',
			'app/(privacy)/[locale]/shift-work/methodology/page.tsx',
			'components/shift-work/seo/pattern-landing.tsx',
			'locales/en/shift-work/ui.json',
		]
		for (const relative of files) {
			const text = readFileSync(join(process.cwd(), relative), 'utf8')
			expect(text).not.toMatch(/Saving, PDF, calendar export/)
			expect(text).not.toMatch(
				/Saving and export formats are planned for later phases/,
			)
			expect(text).not.toMatch(/Schedules stay in your browser session/)
		}
		const calendar = readFileSync(
			join(
				process.cwd(),
				'app/(privacy)/[locale]/shift-work/calendar/page.tsx',
			),
			'utf8',
		)
		expect(calendar).toMatch(/download PDF, print, ICS, and CSV locally/)
		expect(calendar).not.toMatch(/not available yet/)
	})
})
