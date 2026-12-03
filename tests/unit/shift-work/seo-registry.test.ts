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
	listShiftWorkShippedPages,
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
		expect(requireShiftWorkSeoPage('SW-001').releaseStatus).toBe(
			'release-approved',
		)
		expect(requireShiftWorkSeoPage('SW-002').releaseStatus).toBe(
			'release-approved',
		)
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

	it('registers firefighter profession pages as release-approved and indexable', () => {
		const hub = requireShiftWorkSeoPage('SW-FF-HUB')
		const tool = requireShiftWorkSeoPage('SW-FF-TOOL')
		expect(hub.route).toBe('/shift-work/firefighter')
		expect(tool.route).toBe('/shift-work/firefighter/calendar')
		expect(hub.pageType).toBe('profession')
		expect(tool.pageType).toBe('profession')
		expect(hub.releaseStatus).toBe('release-approved')
		expect(tool.releaseStatus).toBe('release-approved')
		expect(hub.firstClusterCandidate).toBe(false)
		expect(tool.firstClusterCandidate).toBe(false)
		expect(isShiftWorkIndexable(hub)).toBe(true)
		expect(isShiftWorkIndexable(tool)).toBe(true)
		expect(isShiftWorkSitemapEligible(hub)).toBe(true)
		expect(hub.privacySurface).toBe('privacy')
		expect(tool.privacySurface).toBe('privacy')
	})

	it('registers nurse profession pages as release-approved and indexable', () => {
		const hub = requireShiftWorkSeoPage('SW-NU-HUB')
		const tool = requireShiftWorkSeoPage('SW-NU-TOOL')
		expect(hub.route).toBe('/shift-work/nurse')
		expect(tool.route).toBe('/shift-work/nurse/calendar')
		expect(hub.pageType).toBe('profession')
		expect(tool.pageType).toBe('profession')
		expect(hub.releaseStatus).toBe('release-approved')
		expect(tool.releaseStatus).toBe('release-approved')
		expect(hub.firstClusterCandidate).toBe(false)
		expect(tool.firstClusterCandidate).toBe(false)
		expect(isShiftWorkIndexable(hub)).toBe(true)
		expect(isShiftWorkIndexable(tool)).toBe(true)
		expect(isShiftWorkSitemapEligible(hub)).toBe(true)
		expect(isShiftWorkSitemapEligible(tool)).toBe(true)
		expect(hub.privacySurface).toBe('privacy')
		expect(tool.privacySurface).toBe('privacy')
	})

	it('registers FIFO profession pages as release-approved and indexable', () => {
		const hub = requireShiftWorkSeoPage('SW-FIFO-HUB')
		const tool = requireShiftWorkSeoPage('SW-FIFO-TOOL')
		expect(hub.route).toBe('/shift-work/fifo')
		expect(tool.route).toBe('/shift-work/fifo/calendar')
		expect(hub.pageType).toBe('profession')
		expect(tool.pageType).toBe('profession')
		expect(hub.releaseStatus).toBe('release-approved')
		expect(tool.releaseStatus).toBe('release-approved')
		expect(hub.firstClusterCandidate).toBe(false)
		expect(tool.firstClusterCandidate).toBe(false)
		expect(isShiftWorkIndexable(hub)).toBe(true)
		expect(isShiftWorkIndexable(tool)).toBe(true)
		expect(isShiftWorkSitemapEligible(hub)).toBe(true)
		expect(isShiftWorkSitemapEligible(tool)).toBe(true)
		expect(hub.privacySurface).toBe('privacy')
		expect(tool.privacySurface).toBe('privacy')
	})

	it('keeps all 24 release-approved Shift Work pages indexable, sitemap-eligible, privacy', () => {
		const shipped = listShiftWorkShippedPages()
		expect(shipped).toHaveLength(24)
		expect(listShiftWorkPagesByReleaseStatus('release-approved')).toHaveLength(24)
		expect(shipped.every((page) => page.privacySurface === 'privacy')).toBe(true)
		expect(shipped.every((page) => isShiftWorkIndexable(page))).toBe(true)
		expect(shipped.every((page) => isShiftWorkSitemapEligible(page))).toBe(true)
		expect(listSitemapEligibleShiftWorkPages()).toHaveLength(24)
		expect(shipped.map((page) => page.route).sort()).toEqual([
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

	it('keeps candidates noindex while shipped pattern pages index', () => {
		const pattern = requireShiftWorkSeoPage('SW-SCH-4-4')
		expect(pattern.releaseStatus).toBe('release-approved')
		expect(isShiftWorkIndexable(pattern)).toBe(true)
		expect(isShiftWorkSitemapEligible(pattern)).toBe(true)
		const deferred = requireShiftWorkSeoPage('SW-TOOL-AM-I-WORKING')
		expect(deferred.releaseStatus).toBe('candidate')
		expect(isShiftWorkIndexable(deferred)).toBe(false)
	})

	it('keeps calendar release-controlled and indexable after approval', () => {
		const calendar = requireShiftWorkSeoPage('SW-002')
		expect(calendar.indexabilityPolicy).toBe('after-release-gate')
		expect(calendar.releaseStatus).toBe('release-approved')
		expect(isShiftWorkIndexable(calendar)).toBe(true)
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
	it('emits canonical and indexable robots for shipped hub', () => {
		const metadata = buildShiftWorkMetadataById('en', 'SW-001')
		expect(metadata.robots).toEqual({ index: true, follow: true })
		expect(metadata.alternates?.canonical).toContain('/shift-work')
		expect(metadata.openGraph?.url).toContain('/shift-work')
	})

	it('emits indexable robots for release-approved 3E.2B pattern pages', () => {
		const page = requireShiftWorkSeoPage('SW-SCH-2-2')
		expect(page.releaseStatus).toBe('release-approved')
		const metadata = buildShiftWorkPageMetadata({ locale: 'en', page })
		expect(metadata.robots).toEqual({ index: true, follow: true })
		expect(String(metadata.alternates?.canonical)).toContain(
			'/shift-work/schedules/2-on-2-off',
		)
		expect(isShiftWorkSitemapEligible(page)).toBe(true)
	})

	it('marks 3E.2B cluster pages release-approved and indexable', () => {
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
			expect(page.releaseStatus).toBe('release-approved')
			expect(isShiftWorkIndexable(page)).toBe(true)
			expect(isShiftWorkSitemapEligible(page)).toBe(true)
		}
	})

	it('uses reciprocal EN↔pt-BR↔de language alternates on Phase 6E hub', () => {
		const metadata = buildShiftWorkMetadataById('en', 'SW-001')
		const languages = metadata.alternates?.languages as
			| Record<string, string>
			| undefined
		expect(languages).toBeTruthy()
		expect(Object.keys(languages || {}).sort()).toEqual([
			'de',
			'en',
			'pt-BR',
			'x-default',
		])
		expect(languages?.de).toContain('/de/shift-work')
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
		expect(isShiftWorkIndexable(yearPage)).toBe(true)
	})

	it('records IndexNow production authorization without claiming Phase 3E.1 enablement', () => {
		// Historical 3E.1 gate stays false; 8D.3 authorizes production submit only.
		expect(SHIFT_WORK_INDEXNOW_REQUIREMENTS.enabledInPhase3E1).toBe(false)
		expect(
			SHIFT_WORK_INDEXNOW_REQUIREMENTS.productionIntegrationAuthorized,
		).toBe(true)
		expect(SHIFT_WORK_INDEXNOW_REQUIREMENTS.noGuaranteedIndexing).toBe(true)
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
	it('includes release-approved Shift Work pages in sitemap eligibility', () => {
		expect(listSitemapEligibleShiftWorkPages()).toHaveLength(24)
		for (const page of listShiftWorkShippedPages()) {
			expect(isShiftWorkSitemapEligible(page)).toBe(true)
			expect(isShiftWorkIndexable(page)).toBe(true)
		}
		for (const page of listShiftWorkPagesByReleaseStatus('candidate')) {
			expect(isShiftWorkSitemapEligible(page)).toBe(false)
			expect(isShiftWorkIndexable(page)).toBe(false)
		}
	})
})

describe('Phase 3E.3 SEO registry extensions', () => {
	it('implements the full verified pattern + compare cluster as release-approved', () => {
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
			expect(page.releaseStatus).toBe('release-approved')
			expect(isShiftWorkIndexable(page)).toBe(true)
			expect(isShiftWorkSitemapEligible(page)).toBe(true)
			expect(
				page.hreflangPolicy === 'en-only' ||
					page.hreflangPolicy === 'reciprocal',
			).toBe(true)
			if (page.availableLocales.length > 1) {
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

	it('emits absolute canonical URLs and locale-aware alternates for every shipped page', () => {
		const shipped = listShiftWorkShippedPages()
		const titles = new Set<string>()
		const descriptions = new Set<string>()
		for (const page of shipped) {
			const metadata = buildShiftWorkMetadataById('en', page.id)
			const canonical = String(metadata.alternates?.canonical || '')
			expect(canonical.startsWith('https://')).toBe(true)
			expect(canonical).toContain(page.route)
			const languages = metadata.alternates?.languages as
				| Record<string, string>
				| undefined
			const keys = Object.keys(languages || {}).sort()
			const expected = ['x-default', ...page.availableLocales].sort()
			expect(keys).toEqual(expected)
			titles.add(page.titleFallback)
			descriptions.add(page.descriptionFallback)
		}
		expect(titles.size).toBe(shipped.length)
		expect(descriptions.size).toBe(shipped.length)
	})
})
