/**
 * Phase 8D.3 — indexing activation contracts for the 59 shipped combinations.
 * Candidates stay excluded; Scenario B vendors stay off.
 */
import { describe, expect, it } from 'vitest'
import { buildSitemapEntries } from '@/app/sitemap'
import {
	SHIFT_WORK_ADVERTISING_ENABLED,
	SHIFT_WORK_ANALYTICS_ENABLED,
} from '@/lib/analytics/policy'
import { resolveShiftWorkLocalePath } from '@/lib/shift-work/i18n/routes'
import {
	buildShiftWorkMetadataById,
	isShiftWorkIndexable,
	isShiftWorkSitemapEligible,
	listSitemapEligibleShiftWorkPages,
	listShiftWorkPagesByReleaseStatus,
	listShiftWorkShippedPages,
	requireShiftWorkSeoPage,
} from '@/lib/shift-work/seo'

describe('Phase 8D.3 indexing activation', () => {
	it('promotes exactly 24 pages to release-approved and leaves 0 implemented', () => {
		expect(listShiftWorkPagesByReleaseStatus('release-approved')).toHaveLength(
			24,
		)
		expect(listShiftWorkPagesByReleaseStatus('implemented')).toHaveLength(0)
		expect(listShiftWorkShippedPages()).toHaveLength(24)
	})

	it('keeps unpublished candidates out of index and sitemap', () => {
		for (const id of ['SW-TOOL-AM-I-WORKING', 'SW-RESEARCH-HUB'] as const) {
			const page = requireShiftWorkSeoPage(id)
			expect(page.releaseStatus).toBe('candidate')
			expect(isShiftWorkIndexable(page)).toBe(false)
			expect(isShiftWorkSitemapEligible(page)).toBe(false)
		}
	})

	it('makes all 59 shipped page-locale combinations indexable', () => {
		const combos: Array<{ id: string; locale: string; path: string }> = []
		for (const page of listShiftWorkShippedPages()) {
			expect(isShiftWorkIndexable(page)).toBe(true)
			expect(isShiftWorkSitemapEligible(page)).toBe(true)
			for (const locale of page.availableLocales) {
				const metadata = buildShiftWorkMetadataById(locale, page.id)
				expect(metadata.robots).toEqual({ index: true, follow: true })
				combos.push({
					id: page.id,
					locale,
					path: resolveShiftWorkLocalePath(page, locale),
				})
			}
		}
		expect(combos).toHaveLength(59)
		expect(combos.filter((row) => row.locale === 'en')).toHaveLength(24)
		expect(combos.filter((row) => row.locale === 'pt-BR')).toHaveLength(17)
		expect(combos.filter((row) => row.locale === 'de')).toHaveLength(18)
	})

	it('exposes 59 locale URLs via sitemap-eligible pages', () => {
		const urls = listSitemapEligibleShiftWorkPages().flatMap((page) =>
			page.availableLocales.map((locale) =>
				resolveShiftWorkLocalePath(page, locale),
			),
		)
		expect(listSitemapEligibleShiftWorkPages()).toHaveLength(24)
		expect(urls).toHaveLength(59)
		expect(new Set(urls).size).toBe(59)
	})

	it('preserves Scenario B vendor flags', () => {
		expect(SHIFT_WORK_ANALYTICS_ENABLED).toBe(false)
		expect(SHIFT_WORK_ADVERTISING_ENABLED).toBe(false)
	})

	it('includes exactly 59 Shift Work URLs in the XML sitemap inventory', async () => {
		const entries = await buildSitemapEntries()
		const sw = entries.filter((entry) => entry.group === 'shift-work')
		expect(sw).toHaveLength(59)
		// lastmod is emitted only from trustworthy registry dates — never invented
		expect(sw.some((entry) => Boolean(entry.lastModified))).toBe(true)
		expect(
			sw.every(
				(entry) =>
					!entry.lastModified || /^\d{4}-\d{2}-\d{2}/.test(entry.lastModified),
			),
		).toBe(true)
		// Candidate routes must stay out of the sitemap.
		expect(sw.some((entry) => entry.url.includes('/am-i-working'))).toBe(false)
		expect(sw.some((entry) => entry.url.includes('/research'))).toBe(false)
	})
})
