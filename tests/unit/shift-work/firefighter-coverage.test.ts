/**
 * Phase 4B.1 — continuous crew coverage via half-open WorkIntervals.
 *
 * Fail-before: legacy 48/96 offsets 0/1/2 leave gaps/overlaps.
 * Pass-after: catalog continuous maps (48/96 → 0/2/4).
 */

import { describe, expect, it } from 'vitest'
import {
	CONTINUOUS_CREW_OFFSETS,
	verifyFirefighterCrewCoverage,
} from '@/lib/shift-work/firefighter/coverage'
import { getFirefighterCrewOffsetMap } from '@/lib/shift-work/firefighter/crew'
import { PUBLIC_EXAMPLE } from '@/lib/shift-work/seo/public-examples'

const WINDOW = {
	anchorDate: PUBLIC_EXAMPLE.anchorDate,
	timezone: 'UTC',
	from: '2027-01-01',
	to: '2027-03-31',
} as const

describe('Firefighter continuous crew coverage (4B.1)', () => {
	it('fail-before: 48/96 with consecutive offsets 0/1/2 is not continuous', () => {
		const report = verifyFirefighterCrewCoverage({
			presetId: '48-on-96-off',
			...WINDOW,
			crewOffsetByLabel: { A: 0, B: 1, C: 2 },
		})
		expect(report.isContinuous).toBe(false)
		expect(report.issues.some((issue) => issue.kind === 'gap')).toBe(true)
	})

	it('pass-after: catalog 48/96 uses 0/2/4 and is continuous in UTC', () => {
		expect(getFirefighterCrewOffsetMap('48-on-96-off')).toEqual(
			CONTINUOUS_CREW_OFFSETS['48-on-96-off'],
		)
		const report = verifyFirefighterCrewCoverage({
			presetId: '48-on-96-off',
			...WINDOW,
		})
		expect(report.crewOffsets).toEqual({ A: 0, B: 2, C: 4 })
		expect(report.isContinuous).toBe(true)
		expect(report.issues).toEqual([])
	})

	it('24/48 three crews 0/1/2 cover continuously in UTC', () => {
		expect(getFirefighterCrewOffsetMap('24-on-48-off')).toEqual({
			A: 0,
			B: 1,
			C: 2,
		})
		const report = verifyFirefighterCrewCoverage({
			presetId: '24-on-48-off',
			...WINDOW,
		})
		expect(report.crewLabels).toEqual(['A', 'B', 'C'])
		expect(report.isContinuous).toBe(true)
	})

	it('24/72 four crews 0/1/2/3 cover continuously in UTC', () => {
		expect(getFirefighterCrewOffsetMap('24-on-72-off')).toEqual({
			A: 0,
			B: 1,
			C: 2,
			D: 3,
		})
		const report = verifyFirefighterCrewCoverage({
			presetId: '24-on-72-off',
			...WINDOW,
		})
		expect(report.crewLabels).toEqual(['A', 'B', 'C', 'D'])
		expect(report.isContinuous).toBe(true)
	})

	it('coverage holds across month and year boundaries (UTC)', () => {
		for (const presetId of [
			'24-on-48-off',
			'48-on-96-off',
			'24-on-72-off',
		] as const) {
			const report = verifyFirefighterCrewCoverage({
				presetId,
				anchorDate: '2026-12-15',
				timezone: 'UTC',
				from: '2026-12-20',
				to: '2027-01-15',
			})
			expect(report.isContinuous, presetId).toBe(true)
		}
	})

	it('documents DST limitation: America/New_York spring-forward may break continuity', () => {
		const report = verifyFirefighterCrewCoverage({
			presetId: '48-on-96-off',
			anchorDate: '2027-01-01',
			timezone: 'America/New_York',
			from: '2027-03-01',
			to: '2027-03-20',
		})
		// Domain rejects or shortens intervals that fall in DST gaps; continuous
		// multi-crew tiling is guaranteed for fixed-offset zones (e.g. UTC).
		// Record outcome without inventing a new engine contract.
		if (!report.isContinuous) {
			expect(
				report.issues.length,
				'DST window should surface gap/overlap or empty expansion issues',
			).toBeGreaterThan(0)
		}
		// Either continuous (duties avoided the gap) or explicitly non-continuous.
		expect(typeof report.isContinuous).toBe('boolean')
	})
})
