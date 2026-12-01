/**
 * Phase 3E.1 — Shift Work SEO registry, metadata, sitemap, and JSON-LD tests.
 */

import { describe, expect, it } from 'vitest'
import {
	SHIFT_WORK_ANNUAL_LIFECYCLE_POLICY,
	SHIFT_WORK_CRAWLER_RELEASE_POLICY,
	SHIFT_WORK_INDEXNOW_REQUIREMENTS,
	SHIFT_WORK_POST_RELEASE_SEARCH_CRAWLERS,
	SHIFT_WORK_PROPOSED_TRAINING_OPTOUTS,
	buildArticleJsonLd,
	buildBreadcrumbListJsonLd,
	buildShiftWorkMetadataById,
	buildShiftWorkPageMetadata,
	buildShiftWorkSsrContentStub,
	buildWebApplicationJsonLd,
	getShiftWorkBreadcrumbs,
	isShiftWorkIndexable,
	isShiftWorkSitemapEligible,
	isYearPageLifecycleEligible,
	listFirstClusterCandidates,
	listSitemapEligibleShiftWorkPages,
	listShiftWorkPagesByReleaseStatus,
	listShiftWorkPublicNavPages,
	listShiftWorkSeoPages,
	requireShiftWorkSeoPage,
	serializeShiftWorkJsonLd,
	validateShiftWorkSeoRegistry,
} from '@/lib/shift-work/seo'

describe('Shift Work SEO registry', () => {
	it('passes structural validation', () => {
		expect(validateShiftWorkSeoRegistry()).toEqual([])
	})

	it('has unique ids and routes', () => {
		const pages = listShiftWorkSeoPages()
		const ids = pages.map((page) => page.id)
		const routes = pages.map((page) => page.route)
		expect(new Set(ids).size).toBe(ids.length)
		expect(new Set(routes).size).toBe(routes.length)
	})

	it('registers exactly 18 first-cluster candidates', () => {
		const cluster = listFirstClusterCandidates()
		expect(cluster).toHaveLength(18)
		expect(cluster.every((page) => page.route.startsWith('/shift-work'))).toBe(
			true,
		)
	})

	it('keeps existing hub and calendar routes', () => {
		expect(requireShiftWorkSeoPage('SW-001').route).toBe('/shift-work')
		expect(requireShiftWorkSeoPage('SW-002').route).toBe(
			'/shift-work/calendar',
		)
		expect(requireShiftWorkSeoPage('SW-001').releaseStatus).toBe('implemented')
		expect(requireShiftWorkSeoPage('SW-002').releaseStatus).toBe('implemented')
	})

	it('does not introduce /en prefixes', () => {
		for (const page of listShiftWorkSeoPages()) {
			expect(page.route.includes('/en')).toBe(false)
		}
	})

	it('maps schedule pattern pages to verified presets', () => {
		expect(requireShiftWorkSeoPage('SW-SCH-4-4').verifiedPresetId).toBe(
			'4-on-4-off',
		)
		expect(requireShiftWorkSeoPage('SW-SCH-24-48').verifiedPresetId).toBe(
			'24-on-48-off',
		)
		expect(requireShiftWorkSeoPage('SW-SCH-48-96').verifiedPresetId).toBe(
			'48-on-96-off',
		)
	})

	it('registers firefighter profession pages without indexing', () => {
		const hub = requireShiftWorkSeoPage('SW-FF-HUB')
		const tool = requireShiftWorkSeoPage('SW-FF-TOOL')
		expect(hub.route).toBe('/shift-work/firefighter')
		expect(tool.route).toBe('/shift-work/firefighter/calendar')
		expect(hub.pageType).toBe('profession')
		expect(tool.pageType).toBe('profession')
		expect(hub.releaseStatus).toBe('implemented')
		expect(tool.releaseStatus).toBe('implemented')
		expect(hub.firstClusterCandidate).toBe(false)
		expect(tool.firstClusterCandidate).toBe(false)
		expect(isShiftWorkIndexable(hub)).toBe(false)
		expect(isShiftWorkIndexable(tool)).toBe(false)
		expect(isShiftWorkSitemapEligible(hub)).toBe(false)
		expect(hub.privacySurface).toBe('privacy')
		expect(tool.privacySurface).toBe('privacy')
	})

	it('registers nurse profession pages without indexing', () => {
		const hub = requireShiftWorkSeoPage('SW-NU-HUB')
		const tool = requireShiftWorkSeoPage('SW-NU-TOOL')
		expect(hub.route).toBe('/shift-work/nurse')
		expect(tool.route).toBe('/shift-work/nurse/calendar')
		expect(hub.pageType).toBe('profession')
		expect(tool.pageType).toBe('profession')
		expect(hub.releaseStatus).toBe('implemented')
		expect(tool.releaseStatus).toBe('implemented')
		expect(hub.firstClusterCandidate).toBe(false)
		expect(tool.firstClusterCandidate).toBe(false)
		expect(isShiftWorkIndexable(hub)).toBe(false)
		expect(isShiftWorkIndexable(tool)).toBe(false)
		expect(isShiftWorkSitemapEligible(hub)).toBe(false)
		expect(isShiftWorkSitemapEligible(tool)).toBe(false)
		expect(hub.privacySurface).toBe('privacy')
		expect(tool.privacySurface).toBe('privacy')
	})

	it('registers FIFO profession pages without indexing', () => {
		const hub = requireShiftWorkSeoPage('SW-FIFO-HUB')
		const tool = requireShiftWorkSeoPage('SW-FIFO-TOOL')
		expect(hub.route).toBe('/shift-work/fifo')
		expect(tool.route).toBe('/shift-work/fifo/calendar')
		expect(hub.pageType).toBe('profession')
		expect(tool.pageType).toBe('profession')
		expect(hub.releaseStatus).toBe('implemented')
		expect(tool.releaseStatus).toBe('implemented')
		expect(hub.firstClusterCandidate).toBe(false)
		expect(tool.firstClusterCandidate).toBe(false)
		expect(isShiftWorkIndexable(hub)).toBe(false)
		expect(isShiftWorkIndexable(tool)).toBe(false)
		expect(isShiftWorkSitemapEligible(hub)).toBe(false)
		expect(isShiftWorkSitemapEligible(tool)).toBe(false)
		expect(hub.privacySurface).toBe('privacy')
		expect(tool.privacySurface).toBe('privacy')
	})

	it('keeps all 24 implemented Shift Work pages noindex, sitemap-excluded, privacy', () => {
		const implemented = listShiftWorkPagesByReleaseStatus('implemented')
		expect(implemented).toHaveLength(24)
		expect(implemented.every((page) => page.privacySurface === 'privacy')).toBe(
			true,
		)
		expect(implemented.every((page) => !isShiftWorkIndexable(page))).toBe(true)
		expect(
			implemented.every((page) => !isShiftWorkSitemapEligible(page)),
		).toBe(true)
		expect(listSitemapEligibleShiftWorkPages()).toHaveLength(0)
		expect(implemented.map((page) => page.route).sort()).toEqual([
			'/shift-work',
			'/shift-work/calendar',
			'/shift-work/calendar-2027',
			'/shift-work/compare-schedules',
			'/shift-work/fifo',
			'/shift-work/fifo/calendar',
			'/shift-work/firefighter',
			'/shift-work/firefighter/calendar',
			'/shift-work/methodology',
			'/shift-work/nurse',
			'/shift-work/nurse/calendar',
			'/shift-work/schedules',
			'/shift-work/schedules/14-on-14-off',
			'/shift-work/schedules/2-on-2-off',
			'/shift-work/schedules/21-on-21-off',
			'/shift-work/schedules/24-48',
			'/shift-work/schedules/24-72',
			'/shift-work/schedules/28-on-28-off',
			'/shift-work/schedules/3-on-3-off',
			'/shift-work/schedules/4-on-4-off',
			'/shift-work/schedules/48-96',
			'/shift-work/schedules/5-on-2-off',
			'/shift-work/schedules/7-on-7-off',
			'/shift-work/tools/days-off-together',
		])
	})

	it('keeps implemented pages noindex until release-approved', () => {
		const implemented = requireShiftWorkSeoPage('SW-SCH-4-4')
		expect(implemented.releaseStatus).toBe('implemented')
		expect(isShiftWorkIndexable(implemented)).toBe(false)
		expect(isShiftWorkSitemapEligible(implemented)).toBe(false)
		const deferred = requireShiftWorkSeoPage('SW-TOOL-AM-I-WORKING')
		expect(deferred.releaseStatus).toBe('candidate')
		expect(isShiftWorkIndexable(deferred)).toBe(false)
		expect(listSitemapEligibleShiftWorkPages()).toHaveLength(0)
	})

	it('keeps calendar release-controlled (not permanently never)', () => {
		const calendar = requireShiftWorkSeoPage('SW-002')
		expect(calendar.indexabilityPolicy).toBe('after-release-gate')
		expect(calendar.releaseStatus).toBe('implemented')
		expect(isShiftWorkIndexable(calendar)).toBe(false)
		expect(calendar.privacySurface).toBe('privacy')
	})

	it('limits public nav to implemented or release-approved pages', () => {
		const nav = listShiftWorkPublicNavPages()
		expect(nav.every((page) => page.releaseStatus !== 'candidate')).toBe(true)
		expect(nav.some((page) => page.id === 'SW-001')).toBe(true)
		expect(nav.some((page) => page.id === 'SW-SCH-4-4')).toBe(true)
		expect(nav.some((page) => page.id === 'SW-TOOL-AM-I-WORKING')).toBe(false)
	})
})

describe('Shift Work SEO metadata', () => {
	it('emits canonical and noindex for implemented hub', () => {
		const metadata = buildShiftWorkMetadataById('en', 'SW-001')
		expect(metadata.robots).toEqual({ index: false, follow: false })
		expect(metadata.alternates?.canonical).toContain('/shift-work')
		expect(metadata.openGraph?.url).toContain('/shift-work')
	})

	it('emits noindex for implemented 3E.2B pattern pages', () => {
		const page = requireShiftWorkSeoPage('SW-SCH-2-2')
		expect(page.releaseStatus).toBe('implemented')
		const metadata = buildShiftWorkPageMetadata({ locale: 'en', page })
		expect(metadata.robots).toEqual({ index: false, follow: false })
		expect(String(metadata.alternates?.canonical)).toContain(
			'/shift-work/schedules/2-on-2-off',
		)
		expect(isShiftWorkSitemapEligible(page)).toBe(false)
	})

	it('marks 3E.2B cluster pages implemented but not release-approved', () => {
		const ids = [
			'SW-SCH-2-2',
			'SW-SCH-3-3',
			'SW-SCH-5-2',
			'SW-SCH-7-7',
			'SW-SCH-14-14',
			'SW-SCH-21-21',
			'SW-SCH-28-28',
			'SW-SCH-24-72',
			'SW-COMPARE-SCHEDULES',
		] as const
		for (const id of ids) {
			const page = requireShiftWorkSeoPage(id)
			expect(page.releaseStatus).toBe('implemented')
			expect(isShiftWorkIndexable(page)).toBe(false)
			expect(isShiftWorkSitemapEligible(page)).toBe(false)
		}
	})

	it('uses reciprocal EN↔pt-BR language alternates on Phase 6D hub without inventing de', () => {
		const metadata = buildShiftWorkMetadataById('en', 'SW-001')
		const languages = metadata.alternates?.languages as
			| Record<string, string>
			| undefined
		expect(languages).toBeTruthy()
		expect(Object.keys(languages || {}).sort()).toEqual([
			'en',
			'pt-BR',
			'x-default',
		])
		expect(languages?.de).toBeUndefined()
	})
})

describe('Shift Work breadcrumbs and structured data', () => {
	it('builds breadcrumb hierarchy for nested schedule candidates', () => {
		const crumbs = getShiftWorkBreadcrumbs('en', 'SW-SCH-4-4')
		expect(crumbs.map((item) => item.href)).toEqual([
			'/',
			'/shift-work',
			'/shift-work/schedules',
			'/shift-work/schedules/4-on-4-off',
		])
	})

	it('serializes BreadcrumbList JSON-LD matching crumb labels', () => {
		const crumbs = getShiftWorkBreadcrumbs('en', 'SW-METHODOLOGY')
		const jsonLd = buildBreadcrumbListJsonLd(crumbs)
		expect(jsonLd?.['@type']).toBe('BreadcrumbList')
		const html = serializeShiftWorkJsonLd(jsonLd!)
		expect(html).toContain('BreadcrumbList')
		expect(html).toContain('Methodology')
		expect(html).not.toContain('<')
	})

	it('allows WebApplication JSON-LD for tools, hubs, patterns and year pages', () => {
		const hub = requireShiftWorkSeoPage('SW-001')
		const pattern = requireShiftWorkSeoPage('SW-SCH-4-4')
		expect(
			buildWebApplicationJsonLd({
				page: hub,
				name: hub.titleFallback,
				description: hub.descriptionFallback,
				canonicalUrl: 'https://first-calc.com/shift-work',
			})?.['@type'],
		).toBe('WebApplication')
		expect(
			buildWebApplicationJsonLd({
				page: pattern,
				name: pattern.titleFallback,
				description: pattern.descriptionFallback,
				canonicalUrl: 'https://first-calc.com/shift-work/schedules/4-on-4-off',
			})?.['@type'],
		).toBe('WebApplication')
	})

	it('allows Article JSON-LD for methodology pages', () => {
		const page = requireShiftWorkSeoPage('SW-METHODOLOGY')
		expect(
			buildArticleJsonLd({
				page,
				headline: 'Methodology',
				description: page.descriptionFallback,
				canonicalUrl: 'https://first-calc.com/shift-work/methodology',
			})?.['@type'],
		).toBe('Article')
	})
})

describe('Shift Work annual lifecycle and crawler policy', () => {
	it('documents year page policy and 2027 candidate eligibility shape', () => {
		expect(SHIFT_WORK_ANNUAL_LIFECYCLE_POLICY.forbidMassYearPageGeneration).toBe(
			true,
		)
		expect(
			SHIFT_WORK_ANNUAL_LIFECYCLE_POLICY.forbidYearOnlyCanonicalConsolidation,
		).toBe(true)
		const yearPage = requireShiftWorkSeoPage('SW-003')
		expect(isYearPageLifecycleEligible(yearPage)).toBe(true)
		expect(isShiftWorkIndexable(yearPage)).toBe(false)
	})

	it('keeps IndexNow disabled and records search allow + training opt-out proposal', () => {
		expect(SHIFT_WORK_INDEXNOW_REQUIREMENTS.enabledInPhase3E1).toBe(false)
		expect([...SHIFT_WORK_POST_RELEASE_SEARCH_CRAWLERS]).toEqual([
			'Googlebot',
			'Bingbot',
			'OAI-SearchBot',
			'PerplexityBot',
		])
		expect([...SHIFT_WORK_PROPOSED_TRAINING_OPTOUTS]).toEqual([
			'GPTBot',
			'Google-Extended',
		])
		expect(
			SHIFT_WORK_CRAWLER_RELEASE_POLICY.find((entry) => entry.name === 'GPTBot')
				?.notes,
		).toMatch(/opt-out/i)
	})
})

describe('Shift Work SSR foundation stubs', () => {
	it('builds server content stubs with related internal links', () => {
		const page = requireShiftWorkSeoPage('SW-COMPARE-SCHEDULES')
		const stub = buildShiftWorkSsrContentStub(page)
		expect(stub.h1.length).toBeGreaterThan(0)
		expect(stub.internalLinks.length).toBeGreaterThan(0)
		expect(stub.assumptions.join(' ')).toMatch(/domain engine/i)
	})
})

describe('Shift Work sitemap integration', () => {
	it('keeps Shift Work pages out of sitemap eligibility before release approval', () => {
		expect(listSitemapEligibleShiftWorkPages()).toHaveLength(0)
		for (const page of listShiftWorkSeoPages()) {
			expect(isShiftWorkSitemapEligible(page)).toBe(false)
			expect(isShiftWorkIndexable(page)).toBe(false)
		}
	})
})

describe('Phase 3E.3 SEO registry extensions', () => {
	it('implements the full verified pattern + compare cluster without release-approved', () => {
		const requiredImplemented = [
			'SW-001',
			'SW-002',
			'SW-003',
			'SW-SCH-INDEX',
			'SW-SCH-2-2',
			'SW-SCH-3-3',
			'SW-SCH-4-4',
			'SW-SCH-5-2',
			'SW-SCH-7-7',
			'SW-SCH-14-14',
			'SW-SCH-21-21',
			'SW-SCH-28-28',
			'SW-SCH-24-48',
			'SW-SCH-48-96',
			'SW-SCH-24-72',
			'SW-METHODOLOGY',
			'SW-COMPARE-SCHEDULES',
		] as const

		for (const id of requiredImplemented) {
			const page = requireShiftWorkSeoPage(id)
			expect(page.releaseStatus).toBe('implemented')
			expect(page.releaseStatus).not.toBe('release-approved')
			expect(isShiftWorkIndexable(page)).toBe(false)
			expect(isShiftWorkSitemapEligible(page)).toBe(false)
			expect(
				page.hreflangPolicy === 'en-only' ||
					page.hreflangPolicy === 'reciprocal',
			).toBe(true)
			if (page.availableLocales.includes('pt-BR')) {
				expect(page.hreflangPolicy).toBe('reciprocal')
			} else {
				expect(page.hreflangPolicy).toBe('en-only')
			}
			expect(page.privacySurface).toBe('privacy')
		}

		expect(requireShiftWorkSeoPage('SW-TOOL-AM-I-WORKING').releaseStatus).toBe(
			'candidate',
		)
		expect(requireShiftWorkSeoPage('SW-RESEARCH-HUB').releaseStatus).toBe(
			'candidate',
		)
		expect(listShiftWorkPublicNavPages().some((p) => p.id === 'SW-TOOL-AM-I-WORKING')).toBe(
			false,
		)
	})

	it('emits absolute canonical URLs and locale-aware alternates for every implemented page', () => {
		const implemented = listShiftWorkSeoPages().filter(
			(page) => page.releaseStatus === 'implemented',
		)
		const titles = new Set<string>()
		const descriptions = new Set<string>()
		for (const page of implemented) {
			const metadata = buildShiftWorkMetadataById('en', page.id)
			const canonical = String(metadata.alternates?.canonical || '')
			expect(canonical.startsWith('https://')).toBe(true)
			expect(canonical).toContain(page.route)
			const languages = metadata.alternates?.languages as
				| Record<string, string>
				| undefined
			const keys = Object.keys(languages || {}).sort()
			if (page.availableLocales.includes('pt-BR')) {
				expect(keys).toEqual(['en', 'pt-BR', 'x-default'])
			} else {
				expect(keys).toEqual(['en', 'x-default'])
			}
			titles.add(page.titleFallback)
			descriptions.add(page.descriptionFallback)
		}
		expect(titles.size).toBe(implemented.length)
		expect(descriptions.size).toBe(implemented.length)
	})
})
