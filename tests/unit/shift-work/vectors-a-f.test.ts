/**
 * Architecture §6.11 vectors A–F (independent expected fixtures).
 */

import { describe, expect, it } from 'vitest'
import {
	addCalendarDays,
	assertInternalCivilDate,
	assertPublicCivilDate,
	civilDatesOccupiedByInterval,
	clippedElapsedMinutes,
	createCustomSchedule,
	createIncrementalIdFactory,
	createOffShiftDefinition,
	createWorkShiftDefinition,
	expandWorkIntervals,
	isValidPublicCivilDate,
	reportingRangeToUtcBounds,
	resolveEffectiveAssignment,
	resolveWorkInterval,
	sumClippedElapsedMinutes,
} from '@/lib/shift-work/domain'
import { ShiftWorkDomainError } from '@/lib/shift-work/domain/errors'

const fixedClock = () => new Date('2026-01-01T00:00:00.000Z')

function utcSchedule (anchorDate: string, cycle: string[], defs: ReturnType<typeof createWorkShiftDefinition>[]) {
	return createCustomSchedule({
		name: 'utc',
		anchorDate,
		timezone: 'UTC',
		cycle,
		shiftDefinitions: [...defs, createOffShiftDefinition({ id: 'off' })],
		idFactory: createIncrementalIdFactory('t'),
		clock: fixedClock,
	})
}

describe('Vector A — max public reporting date', () => {
	it('accepts public 2100-12-31 and exclusive internal end', () => {
		expect(assertPublicCivilDate('2100-12-31')).toBe('2100-12-31')
		const bounds = reportingRangeToUtcBounds({
			from: '2100-12-31',
			to: '2100-12-31',
			reportingTimezone: 'UTC',
		})
		expect(new Date(bounds.startUtcMs).toISOString()).toBe(
			'2100-12-31T00:00:00.000Z',
		)
		expect(new Date(bounds.endUtcMs).toISOString()).toBe(
			'2101-01-01T00:00:00.000Z',
		)
		expect(assertInternalCivilDate('2101-01-01')).toBe('2101-01-01')
	})
})

describe('Vector B — carry-out 48h', () => {
	it('keeps full assignment and clips 16h on Dec 31', () => {
		const work = createWorkShiftDefinition({
			id: 'w48',
			shortName: '48',
			kind: 'work',
			startTime: '08:00',
			nominalDurationMinutes: 48 * 60,
		})
		// One 48h duty then offs — avoids overlapping daily 48h assignments.
		const schedule = utcSchedule('2100-12-31', ['w48', 'off', 'off'], [work])
		const assignment = resolveEffectiveAssignment(schedule, '2100-12-31')
		const resolved = resolveWorkInterval(schedule, assignment)
		expect(resolved.ok).toBe(true)
		if (!resolved.ok) {
			return
		}
		expect(resolved.interval.endInstant).toBe('2101-01-02T08:00:00.000Z')
		expect(resolved.interval.elapsedDurationMinutes).toBe(48 * 60)
		expect(
			civilDatesOccupiedByInterval(resolved.interval, 'UTC'),
		).toEqual(['2100-12-31', '2101-01-01', '2101-01-02'])

		const expansion = expandWorkIntervals(schedule, {
			from: '2100-12-31',
			to: '2100-12-31',
			reportingTimezone: 'UTC',
		})
		expect(expansion.intervals).toHaveLength(1)
		expect(
			sumClippedElapsedMinutes(
				expansion.intervals,
				expansion.reportingStartUtcMs,
				expansion.reportingEndUtcMs,
			),
		).toBe(16 * 60)
	})
})

describe('Vector C — carry-in before public min', () => {
	it('clips 8h onto 1900-01-01 and keeps day occupied', () => {
		const work = createWorkShiftDefinition({
			id: 'w12',
			shortName: 'W',
			kind: 'work',
			startTime: '20:00',
			nominalDurationMinutes: 12 * 60,
		})
		// Public anchor 1900-01-01; day before maps to work via cycle ['off','w12'].
			const schedule = createCustomSchedule({
			name: 'carry-in',
			anchorDate: '1900-01-01',
			timezone: 'UTC',
			cycle: ['off', 'w12'],
			cycleOffset: 0,
			shiftDefinitions: [work, createOffShiftDefinition({ id: 'off' })],
			idFactory: createIncrementalIdFactory('c'),
			clock: fixedClock,
		})
		const assignment = resolveEffectiveAssignment(schedule, '1899-12-31')
		expect(assignment.createsWorkInterval).toBe(true)
		const resolved = resolveWorkInterval(schedule, assignment)
		expect(resolved.ok).toBe(true)
		if (!resolved.ok) {
			return
		}
		expect(resolved.interval.endInstant).toBe('1900-01-01T08:00:00.000Z')

		const expansion = expandWorkIntervals(schedule, {
			from: '1900-01-01',
			to: '1900-01-01',
			reportingTimezone: 'UTC',
		})
		expect(expansion.intervals).toHaveLength(1)
		expect(
			clippedElapsedMinutes(
				expansion.intervals[0]!,
				expansion.reportingStartUtcMs,
				expansion.reportingEndUtcMs,
			),
		).toBe(8 * 60)
		expect(
			civilDatesOccupiedByInterval(expansion.intervals[0]!, 'UTC').includes(
				'1900-01-01',
			),
		).toBe(true)
	})
})

describe('Vector D — bounded lookback', () => {
	it('1900-01-01 minus 5 days is 1899-12-27', () => {
		expect(addCalendarDays('1900-01-01', -5)).toBe('1899-12-27')
		expect(assertInternalCivilDate('1899-12-27')).toBe('1899-12-27')
	})
})

describe('Vector E — public vs internal', () => {
	it('rejects public extremes that remain valid internally', () => {
		expect(isValidPublicCivilDate('1899-12-31')).toBe(false)
		expect(isValidPublicCivilDate('2101-01-01')).toBe(false)
		expect(() => assertPublicCivilDate('1899-12-31')).toThrow(
			ShiftWorkDomainError,
		)
		expect(assertInternalCivilDate('1899-12-31')).toBe('1899-12-31')
		expect(assertInternalCivilDate('2101-01-01')).toBe('2101-01-01')
	})
})

describe('Vector F1 — Honolulu → Kiritimati', () => {
	it('includes 12h clipped elapsed across timezone difference', () => {
		const work = createWorkShiftDefinition({
			id: 'w12',
			shortName: 'W',
			kind: 'work',
			startTime: '08:00',
			nominalDurationMinutes: 12 * 60,
		})
			const schedule = createCustomSchedule({
			name: 'hnl',
			anchorDate: '2026-12-31',
			timezone: 'Pacific/Honolulu',
			cycle: ['w12'],
			shiftDefinitions: [work],
			idFactory: createIncrementalIdFactory('f'),
			clock: fixedClock,
		})
		const assignment = resolveEffectiveAssignment(schedule, '2026-12-31')
		const resolved = resolveWorkInterval(schedule, assignment)
		expect(resolved.ok).toBe(true)
		if (!resolved.ok) {
			return
		}
		expect(resolved.interval.startInstant).toBe('2026-12-31T18:00:00.000Z')
		expect(resolved.interval.endInstant).toBe('2027-01-01T06:00:00.000Z')

		const expansion = expandWorkIntervals(schedule, {
			from: '2027-01-01',
			to: '2027-01-01',
			reportingTimezone: 'Pacific/Kiritimati',
		})
		expect(expansion.reportingStartUtcMs).toBe(
			Date.parse('2026-12-31T10:00:00.000Z'),
		)
		expect(expansion.reportingEndUtcMs).toBe(
			Date.parse('2027-01-01T10:00:00.000Z'),
		)
		expect(expansion.intervals).toHaveLength(1)
		expect(
			sumClippedElapsedMinutes(
				expansion.intervals,
				expansion.reportingStartUtcMs,
				expansion.reportingEndUtcMs,
			),
		).toBe(12 * 60)
	})
})

describe('Vector F2 — reverse timezone direction', () => {
	it('does not exclude assignment with later schedule civil start', () => {
		const work = createWorkShiftDefinition({
			id: 'w2',
			shortName: 'W',
			kind: 'work',
			startTime: '00:30',
			nominalDurationMinutes: 2 * 60,
		})
			const schedule = createCustomSchedule({
			name: 'lint',
			anchorDate: '2027-01-01',
			timezone: 'Pacific/Kiritimati',
			cycle: ['w2'],
			shiftDefinitions: [work],
			idFactory: createIncrementalIdFactory('r'),
			clock: fixedClock,
		})
		const assignment = resolveEffectiveAssignment(schedule, '2027-01-01')
		const resolved = resolveWorkInterval(schedule, assignment)
		expect(resolved.ok).toBe(true)
		if (!resolved.ok) {
			return
		}
		// 2027-01-01 00:30 Kiritimati (UTC+14) = 2026-12-31T10:30Z
		expect(resolved.interval.startInstant).toBe('2026-12-31T10:30:00.000Z')
		expect(resolved.interval.endInstant).toBe('2026-12-31T12:30:00.000Z')

		const expansion = expandWorkIntervals(schedule, {
			from: '2026-12-31',
			to: '2026-12-31',
			reportingTimezone: 'Pacific/Honolulu',
		})
		expect(expansion.intervals).toHaveLength(1)
		expect(
			sumClippedElapsedMinutes(
				expansion.intervals,
				expansion.reportingStartUtcMs,
				expansion.reportingEndUtcMs,
			),
		).toBe(2 * 60)
	})
})
