/**
 * Phase 3F.1 — Structured data dateModified must be valid ISO when present.
 */

import { describe, expect, it } from 'vitest'
import {
	buildArticleJsonLd,
	listShiftWorkSeoPages,
	requireShiftWorkSeoPage,
} from '@/lib/shift-work/seo'
import {
	isTrustworthyIso8601Date,
	resolveArticleDateModified,
} from '@/lib/shift-work/seo/iso-date'

describe('isTrustworthyIso8601Date', () => {
	it('accepts calendar dates and ISO date-times', () => {
		expect(isTrustworthyIso8601Date('2026-11-29')).toBe(true)
		expect(isTrustworthyIso8601Date('2026-11-29T12:00:00Z')).toBe(true)
		expect(isTrustworthyIso8601Date('2024-02-29')).toBe(true)
	})

	it('rejects revision tokens and invalid civil dates', () => {
		expect(isTrustworthyIso8601Date('2026-11-29-3e2b')).toBe(false)
		expect(isTrustworthyIso8601Date('2026-11-28-3e2a1')).toBe(false)
		expect(isTrustworthyIso8601Date('2025-02-29')).toBe(false)
		expect(isTrustworthyIso8601Date('')).toBe(false)
		expect(isTrustworthyIso8601Date('build-time')).toBe(false)
	})

	it('rejects impossible clock components while accepting valid date-times', () => {
		expect(isTrustworthyIso8601Date('2026-11-29T99:99:99Z')).toBe(false)
		expect(isTrustworthyIso8601Date('2026-11-29T24:00:00Z')).toBe(false)
		expect(isTrustworthyIso8601Date('2026-11-29T12:60:00Z')).toBe(false)
		expect(isTrustworthyIso8601Date('2026-11-29T12:00:60Z')).toBe(false)
		expect(isTrustworthyIso8601Date('2026-11-29T12:00:00+99:99')).toBe(false)
		expect(isTrustworthyIso8601Date('2026-11-29T12:00:00+00:60')).toBe(false)
		expect(isTrustworthyIso8601Date('2026-11-29T12:00:00-14:00')).toBe(true)
		expect(isTrustworthyIso8601Date('2026-11-29T23:59:59Z')).toBe(true)
		expect(isTrustworthyIso8601Date('2026-11-29T00:00Z')).toBe(true)
		expect(isTrustworthyIso8601Date('2026-11-29T12:30:45.123Z')).toBe(true)
		expect(isTrustworthyIso8601Date('2026-11-29T08:00:00+03:00')).toBe(true)
		expect(
			resolveArticleDateModified('2026-11-29T99:99:99Z'),
		).toBeUndefined()
	})
})

describe('Article dateModified separation from contentRevision', () => {
	it('never treats contentRevision as a trustworthy dateModified', () => {
		const pages = listShiftWorkSeoPages()
		expect(pages.length).toBeGreaterThanOrEqual(17)
		for (const page of pages) {
			if (page.contentRevision) {
				expect(isTrustworthyIso8601Date(page.contentRevision)).toBe(
					false,
				)
			}
			// contentModifiedAt is optional; when absent, Article omits the field.
			const dateModified = resolveArticleDateModified(
				page.contentModifiedAt,
			)
			if (dateModified !== undefined) {
				expect(isTrustworthyIso8601Date(dateModified)).toBe(true)
			}
		}
	})

	it('methodology Article JSON-LD emits dateModified only from trustworthy contentModifiedAt', () => {
		const page = requireShiftWorkSeoPage('SW-METHODOLOGY')
		// Phase 6D localized methodology sets contentModifiedAt; revision tokens alone never emit.
		expect(page.contentModifiedAt).toBe('2026-12-01')
		const jsonLd = buildArticleJsonLd({
			page,
			headline: page.breadcrumbLabelFallback,
			description: page.descriptionFallback,
			canonicalUrl: 'https://first-calc.com/shift-work/methodology',
			dateModified: resolveArticleDateModified(page.contentModifiedAt),
		})
		expect(jsonLd).toBeTruthy()
		expect(jsonLd?.dateModified).toBe('2026-12-01')

		const withoutDate = buildArticleJsonLd({
			page: { ...page, contentModifiedAt: undefined },
			headline: page.breadcrumbLabelFallback,
			description: page.descriptionFallback,
			canonicalUrl: 'https://first-calc.com/shift-work/methodology',
			dateModified: resolveArticleDateModified(undefined),
		})
		expect(withoutDate).not.toHaveProperty('dateModified')
	})

	it('includes dateModified only when a trustworthy ISO date is supplied', () => {
		const page = requireShiftWorkSeoPage('SW-METHODOLOGY')
		const withDate = buildArticleJsonLd({
			page,
			headline: 'Methodology',
			description: page.descriptionFallback,
			canonicalUrl: 'https://first-calc.com/shift-work/methodology',
			dateModified: '2026-11-29',
		})
		expect(withDate?.dateModified).toBe('2026-11-29')

		const withRevisionToken = buildArticleJsonLd({
			page,
			headline: 'Methodology',
			description: page.descriptionFallback,
			canonicalUrl: 'https://first-calc.com/shift-work/methodology',
			dateModified: resolveArticleDateModified('2026-11-29-3e2b'),
		})
		expect(withRevisionToken).not.toHaveProperty('dateModified')
	})
})
