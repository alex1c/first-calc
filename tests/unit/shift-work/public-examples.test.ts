/**
 * Fixed public example statistics for SEO pages (3E.2A / 3E.2A.1).
 */

import { describe, expect, it } from 'vitest'
import {
	PUBLIC_EXAMPLE,
	buildComparisonRows,
	buildPublicExampleStats,
	formatDayCount,
} from '@/lib/shift-work/seo/public-examples'

describe('Shift Work public examples', () => {
	it('builds reproducible 4-on-4-off 2027 statistics', () => {
		const a = buildPublicExampleStats('4-on-4-off')
		const b = buildPublicExampleStats('4-on-4-off')
		expect(a.stats.assignmentsStartingInRange).toBe(
			b.stats.assignmentsStartingInRange,
		)
		expect(a.stats.occupiedCivilDates).toBe(b.stats.occupiedCivilDates)
		expect(a.stats.range.from).toBe(PUBLIC_EXAMPLE.reportingFrom)
		expect(a.assumptions.join(' ')).toMatch(/first day of cycle/i)
		expect(a.cycleLength).toBe(8)
		expect(a.averageNominalWeeklyHours).toBe(42)
		expect(a.nominalHoursPerWorkDay).toBe(12)
	})

	it('formats singular and plural day counts', () => {
		expect(formatDayCount(1)).toBe('1 day')
		expect(formatDayCount(5)).toBe('5 days')
	})

	it('distinguishes assignment starts from occupied days for 24/48', () => {
		const example = buildPublicExampleStats('24-on-48-off')
		expect(example.stats.assignmentsStartingInRange).toBeGreaterThan(0)
		expect(example.stats.occupiedCivilDates).toBeGreaterThanOrEqual(
			example.stats.assignmentsStartingInRange,
		)
		expect(example.nominalHoursPerWorkDay).toBe(24)
		expect(example.averageNominalWeeklyHours).toBe(56)
		expect(example.offPositions).toBe(2)
	})

	it('models multi-day occupancy for 48/96 without equating offs to free days', () => {
		const example = buildPublicExampleStats('48-on-96-off')
		expect(example.nominalHoursPerWorkDay).toBe(48)
		expect(example.cycleLength).toBe(6)
		expect(example.offPositions).toBe(5)
		expect(example.averageNominalWeeklyHours).toBe(56)
		expect(example.stats.occupiedCivilDates).toBeGreaterThan(
			example.stats.assignmentsStartingInRange,
		)
		// Off cycle positions (5) are not the same metric as fully free civil dates.
		expect(example.stats.fullyFreeCivilDates).not.toBe(example.offPositions)
	})

	it('builds comparison rows for implemented patterns only', () => {
		const rows = buildComparisonRows()
		expect(rows.map((row) => row.presetId)).toEqual([
			'4-on-4-off',
			'24-on-48-off',
			'48-on-96-off',
		])
		for (const row of rows) {
			expect(row.example.stats.assignmentsStartingInRange).toBeGreaterThan(0)
		}
	})
})
