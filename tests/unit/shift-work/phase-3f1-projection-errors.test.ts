/**
 * Phase 3F.1 — Projection error handling and independent reporting bounds.
 *
 * Reproduces the Codex audit P1 case: DST gap INVALID_INTERVAL must not
 * become an empty cell array or a collapsed one-day reporting range.
 */

import { describe, expect, it } from 'vitest'
import {
	createCustomSchedule,
	createIncrementalIdFactory,
	createOffShiftDefinition,
	createWorkShiftDefinition,
	emptyOverrideMap,
	projectMonthCalendar,
	projectYearCalendar,
} from '@/lib/shift-work/domain'
import { buildScheduleFromUiConfig } from '@/lib/shift-work/ui-schedule-config'
import {
	computeReportingSafe,
	lookupDateSafe,
	monthCivilReportingBounds,
	projectMonthSafe,
	projectYearSafe,
	reportingBoundsForView,
	yearCivilReportingBounds,
} from '@/lib/shift-work/ui-projection-state'

const clock = () => new Date('2026-01-01T00:00:00.000Z')

/** Exact audited reproduction: 2-on-2-off / 2025-03-09 / NY / 02:30 / 60m. */
function dstGapUiSchedule () {
	return buildScheduleFromUiConfig(
		{
			presetId: '2-on-2-off',
			anchorDate: '2025-03-09',
			cycleOffset: 0,
			startTime: '02:30',
			durationHours: 1,
			timezone: 'America/New_York',
		},
		clock,
	)
}

describe('Phase 3F.1 independent reporting bounds', () => {
	it('derives March 2025 month bounds without projection cells', () => {
		const bounds = monthCivilReportingBounds(2025, 3)
		expect(bounds).toEqual({ from: '2025-03-01', to: '2025-03-31' })
		expect(reportingBoundsForView('month', 2025, 3)).toEqual(bounds)
	})

	it('derives leap-year February and year-boundary ranges', () => {
		expect(monthCivilReportingBounds(2024, 2)).toEqual({
			from: '2024-02-01',
			to: '2024-02-29',
		})
		expect(monthCivilReportingBounds(2025, 2)).toEqual({
			from: '2025-02-01',
			to: '2025-02-28',
		})
		expect(yearCivilReportingBounds(2025)).toEqual({
			from: '2025-01-01',
			to: '2025-12-31',
		})
		expect(monthCivilReportingBounds(2025, 12)).toEqual({
			from: '2025-12-01',
			to: '2025-12-31',
		})
		expect(reportingBoundsForView('year', 2025, 6)).toEqual({
			from: '2025-01-01',
			to: '2025-12-31',
		})
	})
})

describe('Phase 3F.1 DST gap March 2025 reproduction', () => {
	it('domain month projection throws INVALID_INTERVAL for the audited case', () => {
		const schedule = dstGapUiSchedule()
		try {
			projectMonthCalendar(schedule, 2025, 3, emptyOverrideMap())
			expect.fail('expected projection to throw')
		} catch (err) {
			expect(err).toMatchObject({ code: 'INVALID_INTERVAL' })
			expect(String(err)).toMatch(/non-positive elapsed duration/i)
		}
	})

	it('projectMonthSafe returns explicit error (not empty success)', () => {
		const schedule = dstGapUiSchedule()
		const result = projectMonthSafe(schedule, 2025, 3)
		expect(result.status).toBe('error')
		if (result.status !== 'error') return
		expect(result.code).toBe('INVALID_INTERVAL')
		expect(result.message.length).toBeGreaterThan(0)
	})

	it('does not collapse reporting bounds to a one-day range on failure', () => {
		const schedule = dstGapUiSchedule()
		const projection = projectMonthSafe(schedule, 2025, 3)
		expect(projection.status).toBe('error')

		const bounds = monthCivilReportingBounds(2025, 3)
		expect(bounds.from).toBe('2025-03-01')
		expect(bounds.to).toBe('2025-03-31')
		expect(bounds.to).not.toBe(bounds.from)

		// Statistics for the same failing config also fail — never zero/fallback.
		const reporting = computeReportingSafe(schedule, bounds)
		expect(reporting.status).toBe('error')
		if (reporting.status !== 'error') return
		expect(reporting.code).toBe('INVALID_INTERVAL')
	})

	it('failed annual projection is explicit', () => {
		const schedule = dstGapUiSchedule()
		expect(() => projectYearCalendar(schedule, 2025)).toThrow()
		const year = projectYearSafe(schedule, 2025)
		expect(year.status).toBe('error')
		if (year.status !== 'error') return
		expect(year.code).toBe('INVALID_INTERVAL')
	})

	it('failed date lookup is distinct from missing selection', () => {
		const schedule = dstGapUiSchedule()
		const lookup = lookupDateSafe(schedule, '2025-03-09')
		expect(lookup.status).toBe('error')
		if (lookup.status !== 'error') return
		expect(lookup.code).toBe('INVALID_INTERVAL')
	})

	it('recovers after correcting start time away from the DST gap', () => {
		const fixed = buildScheduleFromUiConfig(
			{
				presetId: '2-on-2-off',
				anchorDate: '2025-03-09',
				cycleOffset: 0,
				startTime: '08:00',
				durationHours: 12,
				timezone: 'America/New_York',
			},
			clock,
		)
		const month = projectMonthSafe(fixed, 2025, 3)
		expect(month.status).toBe('ok')
		if (month.status !== 'ok') return
		expect(month.value.length).toBeGreaterThan(28)

		const bounds = monthCivilReportingBounds(2025, 3)
		const reporting = computeReportingSafe(fixed, bounds)
		expect(reporting.status).toBe('ok')
		if (reporting.status !== 'ok') return
		expect(reporting.value.occupiedCivilDates).toBeGreaterThan(0)
	})

	it('successful month/year transitions keep independent bounds', () => {
		const schedule = buildScheduleFromUiConfig(
			{
				presetId: '2-on-2-off',
				anchorDate: '2025-01-01',
				cycleOffset: 0,
				startTime: '08:00',
				durationHours: 12,
				timezone: 'UTC',
			},
			clock,
		)
		expect(projectMonthSafe(schedule, 2025, 2).status).toBe('ok')
		expect(projectMonthSafe(schedule, 2025, 3).status).toBe('ok')
		expect(projectYearSafe(schedule, 2025).status).toBe('ok')
		expect(reportingBoundsForView('month', 2025, 2).to).toBe('2025-02-28')
		expect(reportingBoundsForView('year', 2025, 1)).toEqual({
			from: '2025-01-01',
			to: '2025-12-31',
		})
	})
})

describe('Phase 3F.1 valid all-off schedules', () => {
	it('distinguishes successful all-free months from calculation failures', () => {
		const off = createOffShiftDefinition({ id: 'off', shortName: 'Off' })
		const schedule = createCustomSchedule({
			name: 'all-off',
			anchorDate: '2025-03-01',
			timezone: 'UTC',
			cycle: ['off'],
			shiftDefinitions: [off],
			idFactory: createIncrementalIdFactory('all-off'),
			clock,
		})
		const month = projectMonthSafe(schedule, 2025, 3)
		expect(month.status).toBe('ok')
		if (month.status !== 'ok') return
		const inMonth = month.value.filter((cell) => cell.inCurrentMonth)
		expect(inMonth.every((cell) => !cell.isOccupied)).toBe(true)

		const reporting = computeReportingSafe(
			schedule,
			monthCivilReportingBounds(2025, 3),
		)
		expect(reporting.status).toBe('ok')
		if (reporting.status !== 'ok') return
		expect(reporting.value.occupiedCivilDates).toBe(0)
		expect(reporting.value.fullyFreeCivilDates).toBe(31)
	})
})

describe('Phase 3F.1 work definition with DST gap start still fails', () => {
	it('custom work at 02:30/60m on gap day fails expand', () => {
		const work = createWorkShiftDefinition({
			id: 'w',
			shortName: 'W',
			kind: 'work',
			startTime: '02:30',
			nominalDurationMinutes: 60,
		})
		const off = createOffShiftDefinition({ id: 'off', shortName: 'Off' })
		const schedule = createCustomSchedule({
			name: 'gap',
			anchorDate: '2025-03-09',
			timezone: 'America/New_York',
			cycle: ['w', 'w', 'off', 'off'],
			shiftDefinitions: [work, off],
			idFactory: createIncrementalIdFactory('gap'),
			clock,
		})
		const result = projectMonthSafe(schedule, 2025, 3)
		expect(result.status).toBe('error')
	})
})
