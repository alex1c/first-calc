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

	it('builds comparison rows for the full verified pattern cluster', () => {
		const rows = buildComparisonRows()
		expect(rows).toHaveLength(11)
		expect(rows.map((row) => row.presetId)).toEqual([
			'2-on-2-off',
			'3-on-3-off',
			'4-on-4-off',
			'5-on-2-off',
			'7-on-7-off',
			'14-on-14-off',
			'21-on-21-off',
			'28-on-28-off',
			'24-on-48-off',
			'48-on-96-off',
			'24-on-72-off',
		])
		for (const row of rows) {
			expect(row.example.stats.assignmentsStartingInRange).toBeGreaterThan(0)
			expect(
				row.example.stats.occupiedCivilDates +
					row.example.stats.fullyFreeCivilDates,
			).toBe(365)
		}
		expect(rows.filter((row) => row.group === 'on-off-12h')).toHaveLength(8)
		expect(rows.filter((row) => row.group === 'multi-day-duty')).toHaveLength(3)
	})

	it('models 24/72 weekly hours from the verified cycle', () => {
		const example = buildPublicExampleStats('24-on-72-off')
		expect(example.cycleLength).toBe(4)
		expect(example.nominalHoursPerWorkDay).toBe(24)
		expect(example.averageNominalWeeklyHours).toBe(42)
	})
})
