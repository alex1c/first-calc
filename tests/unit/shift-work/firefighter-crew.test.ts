/**
 * Phase 4B — firefighter crew offset helpers and all-crew matrix.
 *
 * Crew counts (owner acceptance):
 * - 24/48 → three crews A/B/C
 * - 48/96 → three crews A/B/C
 * - 24/72 → four crews A/B/C/D
 */

import { describe, expect, it } from 'vitest'
import {
	buildFirefighterCrewMonthMatrix,
	buildFirefighterCrewYearStats,
	crewLabelForOffset,
	cycleOffsetForCrew,
	getFirefighterCrewOffsetMap,
	isFirefighterPresetId,
	listFirefighterCrewLabels,
	FIREFIGHTER_PRESET_IDS,
} from '@/lib/shift-work/firefighter/crew'
import {
	getCycleIndex,
	getShiftPreset,
} from '@/lib/shift-work/domain'

describe('Firefighter crew helpers', () => {
	it('recognizes only verified duty presets', () => {
		expect(isFirefighterPresetId('24-on-48-off')).toBe(true)
		expect(isFirefighterPresetId('48-on-96-off')).toBe(true)
		expect(isFirefighterPresetId('24-on-72-off')).toBe(true)
		expect(isFirefighterPresetId('2-on-2-off')).toBe(false)
		expect(isFirefighterPresetId('panama')).toBe(false)
	})

	it('exposes three crews for 24/48 and 48/96', () => {
		expect(listFirefighterCrewLabels('24-on-48-off')).toEqual([
			'A',
			'B',
			'C',
		])
		expect(getFirefighterCrewOffsetMap('24-on-48-off')).toEqual({
			A: 0,
			B: 1,
			C: 2,
		})
		expect(listFirefighterCrewLabels('48-on-96-off')).toEqual([
			'A',
			'B',
			'C',
		])
		expect(getFirefighterCrewOffsetMap('48-on-96-off')).toEqual({
			A: 0,
			B: 2,
			C: 4,
		})
	})

	it('exposes four crews including Crew D for 24/72', () => {
		expect(listFirefighterCrewLabels('24-on-72-off')).toEqual([
			'A',
			'B',
			'C',
			'D',
		])
		expect(getFirefighterCrewOffsetMap('24-on-72-off')).toEqual({
			A: 0,
			B: 1,
			C: 2,
			D: 3,
		})
		expect(cycleOffsetForCrew('24-on-72-off', 'D')).toBe(3)
		expect(crewLabelForOffset('24-on-72-off', 3)).toBe('D')
		expect(getShiftPreset('24-on-72-off')?.crewOffsetByLabel?.D).toBe(3)
	})

	it('keeps catalog crew metadata aligned with helpers', () => {
		const expected: Record<string, Record<string, number>> = {
			'24-on-48-off': { A: 0, B: 1, C: 2 },
			'48-on-96-off': { A: 0, B: 2, C: 4 },
			'24-on-72-off': { A: 0, B: 1, C: 2, D: 3 },
		}
		for (const presetId of FIREFIGHTER_PRESET_IDS) {
			const preset = getShiftPreset(presetId)
			expect(preset?.crewOffsetByLabel).toEqual(expected[presetId])
			expect(preset?.releaseEligibility).toBe('releasable')
			expect(preset?.verificationStatus).toBe('verified')
		}
	})

	it('follows approved anchor + cycleOffset rotation semantics', () => {
		const anchor = '2027-01-01'
		// 24/72 cycle length 4: crews A–D occupy consecutive cycle indices.
		for (const label of ['A', 'B', 'C', 'D'] as const) {
			const offset = cycleOffsetForCrew('24-on-72-off', label)!
			expect(
				getCycleIndex(anchor, 4, anchor, offset),
			).toBe(offset)
		}
		// 24/48 cycle length 3: three crews only.
		expect(getCycleIndex(anchor, 3, anchor, 0)).toBe(0)
		expect(getCycleIndex(anchor, 3, '2027-01-02', 0)).toBe(1)
		expect(getCycleIndex(anchor, 3, '2027-01-03', 0)).toBe(2)
		expect(crewLabelForOffset('24-on-48-off', 3)).toBeNull()
		expect(crewLabelForOffset('24-on-72-off', 4)).toBeNull()
	})

	it('builds year stats for every labeled crew without inventing totals', () => {
		const expectedCounts: Record<string, number> = {
			'24-on-48-off': 3,
			'48-on-96-off': 3,
			'24-on-72-off': 4,
		}
		for (const presetId of FIREFIGHTER_PRESET_IDS) {
			const rows = buildFirefighterCrewYearStats(presetId)
			expect(rows).toHaveLength(expectedCounts[presetId]!)
			for (const row of rows) {
				expect(row.stats.assignmentsStartingInRange).toBeGreaterThan(0)
				expect(row.stats.occupiedCivilDates).toBeGreaterThan(0)
				expect(
					row.stats.occupiedCivilDates + row.stats.fullyFreeCivilDates,
				).toBe(365)
			}
		}
	})

	it('shows multi-day duty carry across crews for 48/96 in January 2027', () => {
		const matrix = buildFirefighterCrewMonthMatrix({
			presetId: '48-on-96-off',
			anchorDate: '2027-01-01',
			timezone: 'UTC',
			year: 2027,
			month: 1,
		})
		const inMonth = matrix.filter((cell) => cell.inCurrentMonth)
		expect(inMonth.length).toBe(31)

		const jan1 = inMonth.find((cell) => cell.date === '2027-01-01')
		const jan2 = inMonth.find((cell) => cell.date === '2027-01-02')
		const jan3 = inMonth.find((cell) => cell.date === '2027-01-03')
		expect(jan1?.crews.A).toBe(true)
		expect(jan2?.crews.A).toBe(true)
		expect(jan3?.crews.A).toBe(true)
		// Crew B (offset 2) ends a prior 48h duty at 2027-01-01 08:00, so Jan 1
		// is still civil-occupied by morning carry — not a second simultaneous duty.
		expect(jan1?.crews.B).toBe(true)
		expect(jan2?.crews.B).toBe(false)

		const differing = inMonth.filter(
			(cell) =>
				cell.crews.A !== cell.crews.B || cell.crews.B !== cell.crews.C,
		)
		expect(differing.length).toBeGreaterThan(0)
	})

	it('includes Crew D occupancy column for 24/72 month matrix', () => {
		const matrix = buildFirefighterCrewMonthMatrix({
			presetId: '24-on-72-off',
			anchorDate: '2027-01-01',
			timezone: 'UTC',
			year: 2027,
			month: 1,
		})
		const inMonth = matrix.filter((cell) => cell.inCurrentMonth)
		expect(inMonth.length).toBe(31)
		expect(Object.keys(inMonth[0]!.crews).sort()).toEqual([
			'A',
			'B',
			'C',
			'D',
		])

		// Anchor day: crew A starts (offset 0). Crew D (offset 3) reaches cycle
		// index 0 on 2027-01-02 under approved dayDiff + offset modulo length.
		const jan1 = inMonth.find((cell) => cell.date === '2027-01-01')
		const jan2 = inMonth.find((cell) => cell.date === '2027-01-02')
		expect(jan1?.crews.A).toBe(true)
		expect(jan1?.crews.D).toBe(false)
		expect(jan2?.crews.D).toBe(true)
	})

	it('handles leap-year February for 24/48 crew matrix', () => {
		const matrix = buildFirefighterCrewMonthMatrix({
			presetId: '24-on-48-off',
			anchorDate: '2024-01-01',
			timezone: 'UTC',
			year: 2024,
			month: 2,
		})
		const inMonth = matrix.filter((cell) => cell.inCurrentMonth)
		expect(inMonth).toHaveLength(29)
		expect(inMonth.some((cell) => cell.date === '2024-02-29')).toBe(true)
	})
})
