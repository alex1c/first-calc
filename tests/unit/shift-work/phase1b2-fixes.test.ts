/**
 * Phase 1B.2 targeted regression fixtures for the four remaining blockers.
 */

import { describe, expect, it } from 'vitest'
import * as Domain from '@/lib/shift-work/domain'
import {
	applyValidatedOverride,
	cancelAssignmentOverride,
	createCustomSchedule,
	createIncrementalIdFactory,
	createOffShiftDefinition,
	createWorkShiftDefinition,
	expandWorkIntervals,
	getFormatToPartsCallCount,
	projectMonthCalendar,
	projectYearCalendar,
	removeValidatedOverride,
	replaceAssignmentOverride,
	resetFormatToPartsCallCount,
} from '@/lib/shift-work/domain'
import { ShiftWorkDomainError } from '@/lib/shift-work/domain/errors'
import { expandWorkIntervalsForCalendarGrid } from '@/lib/shift-work/domain/expand'

const clock = () => new Date('2026-01-01T00:00:00.000Z')

describe('FIX 1 — independent nominal cycle validation', () => {
	it('rejects NY 2025-03-09 364-cycle with nominal wraparound overlap', () => {
		const gapSlot = createWorkShiftDefinition({
			id: 'gap',
			shortName: 'G',
			kind: 'work',
			startTime: '02:30',
			nominalDurationMinutes: 60,
		})
		const long = createWorkShiftDefinition({
			id: 'long',
			shortName: 'L',
			kind: 'work',
			startTime: '03:00',
			nominalDurationMinutes: 1440,
		})
		const off = createOffShiftDefinition({ id: 'off' })
		const cycle = Array.from({ length: 364 }, (_, index) => {
			if (index === 0) {
				return 'gap'
			}
			if (index === 363) {
				return 'long'
			}
			return 'off'
		})
		expect(() =>
			createCustomSchedule({
				name: 'nominal-overlap',
				anchorDate: '2025-03-09',
				timezone: 'America/New_York',
				cycle,
				shiftDefinitions: [gapSlot, long, off],
				idFactory: createIncrementalIdFactory('nom'),
				clock,
			}),
		).toThrow(ShiftWorkDomainError)
	})

	it('accepts exact nominal endpoint adjacency across wraparound', () => {
		const late = createWorkShiftDefinition({
			id: 'late',
			shortName: 'L',
			kind: 'work',
			startTime: '20:00',
			nominalDurationMinutes: 12 * 60,
		})
		const early = createWorkShiftDefinition({
			id: 'early',
			shortName: 'E',
			kind: 'work',
			startTime: '08:00',
			nominalDurationMinutes: 8 * 60,
		})
		const off = createOffShiftDefinition({ id: 'off' })
		expect(() =>
			createCustomSchedule({
				name: 'adj-wrap',
				anchorDate: '2026-06-01',
				timezone: 'UTC',
				cycle: ['late', 'early', 'off'],
				shiftDefinitions: [late, early, off],
				idFactory: createIncrementalIdFactory('adjw'),
				clock,
			}),
		).not.toThrow()
	})
})

describe('FIX 2 — validated override reset', () => {
	it('rejects removing Dec-2 cancel after Dec-1 48h replace', () => {
		const day = createWorkShiftDefinition({
			id: 'day',
			shortName: 'D',
			kind: 'day',
			startTime: '08:00',
			nominalDurationMinutes: 8 * 60,
		})
		const long = createWorkShiftDefinition({
			id: 'long',
			shortName: 'L',
			kind: 'work',
			startTime: '08:00',
			nominalDurationMinutes: 48 * 60,
		})
		const schedule = createCustomSchedule({
			name: 'reset-conflict',
			anchorDate: '2026-01-01',
			timezone: 'UTC',
			cycle: ['day'],
			shiftDefinitions: [day, long],
			idFactory: createIncrementalIdFactory('rst'),
			clock,
		})
		let overrides = applyValidatedOverride(
			schedule,
			{},
			cancelAssignmentOverride('2026-12-02'),
		)
		overrides = applyValidatedOverride(
			schedule,
			overrides,
			replaceAssignmentOverride({
				assignmentDate: '2026-12-01',
				shiftDefinitionId: 'long',
			}),
		)
		const before = { ...overrides }
		expect(() =>
			removeValidatedOverride(schedule, overrides, '2026-12-02'),
		).toThrow(ShiftWorkDomainError)
		expect(overrides).toEqual(before)
	})

	it('accepts a non-conflicting override reset', () => {
		const day = createWorkShiftDefinition({
			id: 'day',
			shortName: 'D',
			kind: 'day',
			startTime: '08:00',
			nominalDurationMinutes: 8 * 60,
		})
		const schedule = createCustomSchedule({
			name: 'reset-ok',
			anchorDate: '2026-01-01',
			timezone: 'UTC',
			cycle: ['day'],
			shiftDefinitions: [day],
			idFactory: createIncrementalIdFactory('rstok'),
			clock,
		})
		const cancelled = applyValidatedOverride(
			schedule,
			{},
			cancelAssignmentOverride('2026-12-02'),
		)
		const restored = removeValidatedOverride(
			schedule,
			cancelled,
			'2026-12-02',
		)
		expect(restored['2026-12-02']).toBeUndefined()
	})

	it('rejects last-override reset that restores DST-resolved neighbour overlap', () => {
		// Independent Codex reproduction: America/New_York, [a,b] with
		// a=03:00/1410m and b=03:00/60m. Cancel 2025-03-09 succeeds; reset
		// must fail because restored resolved intervals overlap across the gap.
		const a = createWorkShiftDefinition({
			id: 'a',
			shortName: 'A',
			kind: 'work',
			startTime: '03:00',
			nominalDurationMinutes: 1410,
		})
		const b = createWorkShiftDefinition({
			id: 'b',
			shortName: 'B',
			kind: 'work',
			startTime: '03:00',
			nominalDurationMinutes: 60,
		})
		const schedule = createCustomSchedule({
			name: 'dst-reset',
			anchorDate: '2025-01-01',
			timezone: 'America/New_York',
			cycle: ['a', 'b'],
			shiftDefinitions: [a, b],
			idFactory: createIncrementalIdFactory('dstreset'),
			clock,
		})
		const cancelled = applyValidatedOverride(
			schedule,
			{},
			cancelAssignmentOverride('2025-03-09'),
		)
		expect(Object.keys(cancelled)).toEqual(['2025-03-09'])
		expect(() =>
			expandWorkIntervals(schedule, {
				from: '2025-03-08',
				to: '2025-03-10',
				reportingTimezone: 'America/New_York',
			}, cancelled),
		).not.toThrow()

		const before = { ...cancelled }
		expect(() =>
			removeValidatedOverride(schedule, cancelled, '2025-03-09'),
		).toThrow(ShiftWorkDomainError)
		try {
			removeValidatedOverride(schedule, cancelled, '2025-03-09')
		} catch (error) {
			expect(error).toBeInstanceOf(ShiftWorkDomainError)
			expect((error as ShiftWorkDomainError).code).toBe(
				'OVERLAPPING_ASSIGNMENTS',
			)
		}
		expect(cancelled).toEqual(before)
		expect(() =>
			expandWorkIntervals(schedule, {
				from: '2025-03-08',
				to: '2025-03-10',
				reportingTimezone: 'America/New_York',
			}, cancelled),
		).not.toThrow()
	})
})

describe('FIX 3 — long cycles at public date boundaries', () => {
	it('accepts all-Off cycle length 366 at 1900-01-01 and 2100-12-31', () => {
		const off = createOffShiftDefinition({ id: 'off' })
		const cycle = Array.from({ length: 366 }, () => 'off')
		expect(() =>
			createCustomSchedule({
				name: 'edge-1900',
				anchorDate: '1900-01-01',
				timezone: 'UTC',
				cycle,
				shiftDefinitions: [off],
				idFactory: createIncrementalIdFactory('e1900'),
				clock,
			}),
		).not.toThrow()
		expect(() =>
			createCustomSchedule({
				name: 'edge-2100',
				anchorDate: '2100-12-31',
				timezone: 'UTC',
				cycle,
				shiftDefinitions: [off],
				idFactory: createIncrementalIdFactory('e2100'),
				clock,
			}),
		).not.toThrow()
	})

	it('accepts working 366-cycle at public edges without out-of-range padding', () => {
		const work = createWorkShiftDefinition({
			id: 'w',
			shortName: 'W',
			kind: 'day',
			startTime: '08:00',
			nominalDurationMinutes: 8 * 60,
		})
		const off = createOffShiftDefinition({ id: 'off' })
		const cycle = Array.from({ length: 366 }, (_, index) =>
			index % 2 === 0 ? 'w' : 'off',
		)
		expect(() =>
			createCustomSchedule({
				name: 'work-1900',
				anchorDate: '1900-01-01',
				timezone: 'UTC',
				cycle,
				shiftDefinitions: [work, off],
				idFactory: createIncrementalIdFactory('w1900'),
				clock,
			}),
		).not.toThrow()
		expect(() =>
			createCustomSchedule({
				name: 'work-2100',
				anchorDate: '2100-12-31',
				timezone: 'UTC',
				cycle,
				shiftDefinitions: [work, off],
				idFactory: createIncrementalIdFactory('w2100'),
				clock,
			}),
		).not.toThrow()
	})
})

describe('FIX 4 — isolate internal calendar expansion', () => {
	it('does not expose calendar-grid expand or candidate listing on the barrel', () => {
		expect(
			(Domain as Record<string, unknown>).expandWorkIntervalsForCalendarGrid,
		).toBeUndefined()
		expect(
			(Domain as Record<string, unknown>).listCandidateAssignmentDates,
		).toBeUndefined()
	})

	it('rejects public 367-day and 730-day reporting ranges', () => {
		const work = createWorkShiftDefinition({
			id: 'w',
			shortName: 'W',
			kind: 'day',
			startTime: '08:00',
			nominalDurationMinutes: 8 * 60,
		})
		const schedule = createCustomSchedule({
			name: 'pub-range',
			anchorDate: '2026-01-01',
			timezone: 'UTC',
			cycle: ['w'],
			shiftDefinitions: [work],
			idFactory: createIncrementalIdFactory('pub'),
			clock,
		})
		expect(() =>
			expandWorkIntervals(schedule, {
				from: '2026-01-01',
				to: '2027-01-02',
				reportingTimezone: 'UTC',
			}),
		).toThrow(/367/)
		expect(() =>
			expandWorkIntervals(schedule, {
				from: '2025-01-01',
				to: '2026-12-31',
				reportingTimezone: 'UTC',
			}),
		).toThrow(/730/)
	})

	it('preserves Jan 1900 / Dec 2100 adjacent internal calendar cells', () => {
		const work = createWorkShiftDefinition({
			id: 'w',
			shortName: 'W',
			kind: 'day',
			startTime: '08:00',
			nominalDurationMinutes: 8 * 60,
		})
		const early = createCustomSchedule({
			name: 'cal-1900',
			anchorDate: '1900-01-01',
			timezone: 'UTC',
			cycle: ['w'],
			shiftDefinitions: [work],
			weekStart: 0,
			idFactory: createIncrementalIdFactory('c1900'),
			clock,
		})
		const jan = projectMonthCalendar(early, 1900, 1)
		expect(jan.find((cell) => cell.date === '1899-12-31')?.isOccupied).toBe(
			true,
		)

		const late = createCustomSchedule({
			name: 'cal-2100',
			anchorDate: '2100-12-01',
			timezone: 'UTC',
			cycle: ['w'],
			shiftDefinitions: [work],
			weekStart: 1,
			idFactory: createIncrementalIdFactory('c2100'),
			clock,
		})
		const dec = projectMonthCalendar(late, 2100, 12)
		expect(dec.find((cell) => cell.date === '2101-01-01')?.isOccupied).toBe(
			true,
		)
	})

	it('internal module helper remains calendar-only and is not needed by callers', () => {
		// Deep import still exists for calendar.ts; public callers must use
		// projectMonthCalendar / projectYearCalendar instead of fabricating ranges.
		expect(typeof expandWorkIntervalsForCalendarGrid).toBe('function')
	})
})

describe('Phase 1B.2 NY year performance smoke', () => {
	it('keeps New York daily 8h year projection under the 1B.1 gate', () => {
		const work = createWorkShiftDefinition({
			id: 'w',
			shortName: 'W',
			kind: 'day',
			startTime: '08:00',
			nominalDurationMinutes: 8 * 60,
		})
		const schedule = createCustomSchedule({
			name: 'ny-perf-1b2',
			anchorDate: '2026-01-01',
			timezone: 'America/New_York',
			cycle: ['w'],
			shiftDefinitions: [work],
			idFactory: createIncrementalIdFactory('ny1b2'),
			clock,
		})
		resetFormatToPartsCallCount()
		const started = performance.now()
		const months = projectYearCalendar(schedule, 2026)
		const elapsed = performance.now() - started
		expect(months).toHaveLength(12)
		expect(elapsed).toBeLessThan(2500)
		expect(getFormatToPartsCallCount()).toBeLessThan(80_000)
	})
})
