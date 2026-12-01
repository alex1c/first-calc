/**
 * Phase 3E.3 — Internal SEO quality gate: registry invariants + exact
 * public-example / DST / carry-in calculation fixtures.
 *
 * Tolerances: integer counts exact; nominal/elapsed minutes exact engine equality.
 */

import { describe, expect, it } from 'vitest'
import {
	computeScheduleStatistics,
	createIncrementalIdFactory,
	createScheduleFromPreset,
	resolveEffectiveAssignment,
	resolveWorkInterval,
} from '@/lib/shift-work/domain'
import {
	buildPublicExampleStats,
	PUBLIC_EXAMPLE,
} from '@/lib/shift-work/seo/public-examples'
import {
	buildShiftWorkMetadataById,
	getShiftWorkBreadcrumbs,
	isShiftWorkIndexable,
	isShiftWorkSitemapEligible,
	listFirstClusterCandidates,
	listShiftWorkPagesByReleaseStatus,
	listShiftWorkPublicNavPages,
	listShiftWorkSeoPages,
	listSitemapEligibleShiftWorkPages,
	requireShiftWorkSeoPage,
} from '@/lib/shift-work/seo'

const FIXED_CLOCK = () => new Date('2026-11-28T12:00:00.000Z')

/** Golden 2027 UTC public-example matrix (anchor 2027-01-01, offset 0). */
const UTC_2027_MATRIX = [
	{
		presetId: '2-on-2-off',
		starts: 183,
		occupied: 183,
		free: 182,
		nominalMin: 131_760,
		elapsedMin: 131_760,
		clippedMin: 131_760,
		weekly: 42,
	},
	{
		presetId: '4-on-4-off',
		starts: 184,
		occupied: 184,
		free: 181,
		nominalMin: 132_480,
		elapsedMin: 132_480,
		clippedMin: 132_480,
		weekly: 42,
	},
	{
		presetId: '24-on-48-off',
		starts: 122,
		occupied: 244,
		free: 121,
		nominalMin: 175_680,
		elapsedMin: 175_680,
		clippedMin: 175_680,
		weekly: 56,
	},
	{
		presetId: '48-on-96-off',
		starts: 61,
		occupied: 183,
		free: 182,
		nominalMin: 175_680,
		elapsedMin: 175_680,
		clippedMin: 175_680,
		weekly: 56,
	},
	{
		presetId: '24-on-72-off',
		starts: 92,
		occupied: 183,
		free: 182,
		nominalMin: 132_480,
		elapsedMin: 132_480,
		clippedMin: 132_000,
		weekly: 42,
	},
] as const

describe('Phase 3E.3 registry quality gate', () => {
	it('lists exactly the implemented cluster without silent release-approved', () => {
		const implemented = listShiftWorkPagesByReleaseStatus('implemented')
		expect(implemented.length).toBeGreaterThanOrEqual(17)
		expect(
			listShiftWorkSeoPages().every(
				(page) => page.releaseStatus !== 'release-approved',
			),
		).toBe(true)
		expect(listSitemapEligibleShiftWorkPages()).toHaveLength(0)
	})

	it('keeps every implemented page noindex and sitemap-ineligible', () => {
		for (const page of listShiftWorkPagesByReleaseStatus('implemented')) {
			expect(isShiftWorkIndexable(page)).toBe(false)
			expect(isShiftWorkSitemapEligible(page)).toBe(false)
			expect(page.privacySurface).toBe('privacy')
			const metadata = buildShiftWorkMetadataById('en', page.id)
			expect(metadata.robots).toEqual({ index: false, follow: false })
			expect(String(metadata.alternates?.canonical)).toMatch(/^https:\/\//)
			expect(String(metadata.alternates?.canonical)).toContain(page.route)
			const languages = metadata.alternates?.languages as
				| Record<string, string>
				| undefined
			const keys = Object.keys(languages || {}).sort()
			if (page.availableLocales.includes('pt-BR')) {
				expect(keys).toEqual(['en', 'pt-BR', 'x-default'])
			} else {
				expect(keys).toEqual(['en', 'x-default'])
			}
			expect(Object.values(languages || {}).every((url) => !url.includes('/en/'))).toBe(
				true,
			)
		}
	})

	it('excludes candidates from public nav and sitemap', () => {
		const candidates = listShiftWorkPagesByReleaseStatus('candidate')
		expect(candidates.some((page) => page.id === 'SW-TOOL-AM-I-WORKING')).toBe(
			true,
		)
		expect(candidates.some((page) => page.id === 'SW-RESEARCH-HUB')).toBe(true)
		const navIds = new Set(listShiftWorkPublicNavPages().map((page) => page.id))
		for (const page of candidates) {
			expect(navIds.has(page.id)).toBe(false)
			expect(isShiftWorkSitemapEligible(page)).toBe(false)
		}
	})

	it('preserves first-cluster size and breadcrumb hierarchy for nested patterns', () => {
		expect(listFirstClusterCandidates()).toHaveLength(18)
		expect(getShiftWorkBreadcrumbs('en', 'SW-SCH-24-72').map((c) => c.href)).toEqual([
			'/',
			'/shift-work',
			'/shift-work/schedules',
			'/shift-work/schedules/24-72',
		])
		expect(
			getShiftWorkBreadcrumbs('en', 'SW-COMPARE-SCHEDULES').map((c) => c.href),
		).toEqual(['/', '/shift-work', '/shift-work/compare-schedules'])
	})

	it('keeps titles and descriptions unique across implemented pages', () => {
		const implemented = listShiftWorkPagesByReleaseStatus('implemented')
		const titles = implemented.map((page) => page.titleFallback)
		const descriptions = implemented.map((page) => page.descriptionFallback)
		expect(new Set(titles).size).toBe(titles.length)
		expect(new Set(descriptions).size).toBe(descriptions.length)
	})
})

describe('Phase 3E.3 calculation sample matrix', () => {
	it('matches deterministic UTC public examples exactly', () => {
		for (const row of UTC_2027_MATRIX) {
			const example = buildPublicExampleStats(row.presetId)
			expect(example.stats.range.from).toBe(PUBLIC_EXAMPLE.reportingFrom)
			expect(example.stats.range.to).toBe(PUBLIC_EXAMPLE.reportingTo)
			expect(example.stats.assignmentsStartingInRange).toBe(row.starts)
			expect(example.stats.occupiedCivilDates).toBe(row.occupied)
			expect(example.stats.fullyFreeCivilDates).toBe(row.free)
			expect(example.stats.nominalWorkMinutes).toBe(row.nominalMin)
			expect(example.stats.elapsedWorkMinutes).toBe(row.elapsedMin)
			expect(example.stats.clippedElapsedWorkMinutes).toBe(row.clippedMin)
			expect(example.averageNominalWeeklyHours).toBe(row.weekly)
			expect(row.occupied + row.free).toBe(365)
		}
	})

	it('reproduces America/New_York DST elapsed reduction for a 24h duty', () => {
		// 2027-03-14 is the US spring-forward Sunday; a duty starting 2027-03-13
		// 08:00 America/New_York spans the transition (nominal 24h → elapsed 23h).
		const schedule = createScheduleFromPreset({
			presetId: '24-on-48-off',
			anchorDate: '2027-03-13',
			timezone: 'America/New_York',
			cycleOffset: 0,
			idFactory: createIncrementalIdFactory('phase-3e3-dst'),
			clock: FIXED_CLOCK,
			name: 'phase-3e3-dst',
		})
		const assignment = resolveEffectiveAssignment(schedule, '2027-03-13')
		const resolved = resolveWorkInterval(schedule, assignment)
		expect(resolved.ok).toBe(true)
		if (!resolved.ok) return
		expect(resolved.interval.nominalDurationMinutes).toBe(24 * 60)
		expect(resolved.interval.elapsedDurationMinutes).toBe(23 * 60)

		const stats = computeScheduleStatistics(schedule, {
			from: '2027-03-13',
			to: '2027-03-15',
			reportingTimezone: 'America/New_York',
		})
		expect(stats.assignmentsStartingInRange).toBe(1)
		expect(stats.occupiedCivilDates).toBe(2)
		expect(stats.fullyFreeCivilDates).toBe(1)
		expect(stats.nominalWorkMinutes).toBe(1440)
		expect(stats.elapsedWorkMinutes).toBe(1380)
		expect(stats.clippedElapsedWorkMinutes).toBe(1380)
	})

	it('counts multi-day carry-in occupancy without a new assignment start', () => {
		// 48h duty starts 2027-01-01 08:00 UTC and occupies Jan 1–3.
		// Reporting Jan 2–3: zero starts, two occupied days, clipped elapsed only.
		const schedule = createScheduleFromPreset({
			presetId: '48-on-96-off',
			anchorDate: '2027-01-01',
			timezone: 'UTC',
			cycleOffset: 0,
			idFactory: createIncrementalIdFactory('phase-3e3-carry'),
			clock: FIXED_CLOCK,
			name: 'phase-3e3-carry',
		})
		const stats = computeScheduleStatistics(schedule, {
			from: '2027-01-02',
			to: '2027-01-03',
			reportingTimezone: 'UTC',
		})
		expect(stats.assignmentsStartingInRange).toBe(0)
		expect(stats.occupiedCivilDates).toBe(2)
		expect(stats.fullyFreeCivilDates).toBe(0)
		expect(stats.nominalWorkMinutes).toBe(0)
		expect(stats.elapsedWorkMinutes).toBe(0)
		expect(stats.clippedElapsedWorkMinutes).toBe(1920)
	})

	it('keeps multi-day semantics: occupied can exceed starts; off positions ≠ free days', () => {
		const twentyFour = buildPublicExampleStats('24-on-48-off')
		const fortyEight = buildPublicExampleStats('48-on-96-off')
		const twentyFourSeventyTwo = buildPublicExampleStats('24-on-72-off')

		expect(twentyFour.stats.occupiedCivilDates).toBeGreaterThan(
			twentyFour.stats.assignmentsStartingInRange,
		)
		expect(fortyEight.stats.occupiedCivilDates).toBeGreaterThan(
			fortyEight.stats.assignmentsStartingInRange,
		)
		expect(twentyFourSeventyTwo.stats.occupiedCivilDates).toBeGreaterThan(
			twentyFourSeventyTwo.stats.assignmentsStartingInRange,
		)
		expect(fortyEight.offPositions).toBe(5)
		expect(fortyEight.stats.fullyFreeCivilDates).not.toBe(fortyEight.offPositions)
		expect(twentyFour.offPositions).toBe(2)
		expect(twentyFourSeventyTwo.offPositions).toBe(3)
	})
})
