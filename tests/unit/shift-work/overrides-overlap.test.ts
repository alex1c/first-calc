import { describe, expect, it } from 'vitest'
import {
	applyValidatedOverride,
	cancelAssignmentOverride,
	computeScheduleStatistics,
	createCustomSchedule,
	createIncrementalIdFactory,
	createOffShiftDefinition,
	createWorkShiftDefinition,
	expandWorkIntervals,
	projectCivilDateRange,
	resolveEffectiveAssignment,
	resolveWorkInterval,
} from '@/lib/shift-work/domain'
import { ShiftWorkDomainError } from '@/lib/shift-work/domain/errors'

const clock = () => new Date('2026-06-01T00:00:00.000Z')

describe('assignment-date overrides', () => {
	it('keeps Monday overnight when Tuesday is cancelled', () => {
			const night = createWorkShiftDefinition({
			id: 'night',
			shortName: 'N',
			kind: 'night',
			startTime: '20:00',
			nominalDurationMinutes: 12 * 60,
		})
		const day = createWorkShiftDefinition({
			id: 'day',
			shortName: 'D',
			kind: 'day',
			startTime: '08:00',
			nominalDurationMinutes: 8 * 60,
		})
		const schedule = createCustomSchedule({
			name: 'ovr',
			anchorDate: '2026-06-01',
			timezone: 'UTC',
			cycle: ['night', 'day'],
			shiftDefinitions: [night, day],
			idFactory: createIncrementalIdFactory('o'),
			clock,
		})
		const overrides = applyValidatedOverride(
			schedule,
			{},
			cancelAssignmentOverride('2026-06-02'),
		)
		const monday = resolveEffectiveAssignment(schedule, '2026-06-01', overrides)
		const tuesday = resolveEffectiveAssignment(schedule, '2026-06-02', overrides)
		expect(monday.createsWorkInterval).toBe(true)
		expect(tuesday.createsWorkInterval).toBe(false)

		const mondayInterval = resolveWorkInterval(schedule, monday)
		expect(mondayInterval.ok).toBe(true)
		if (!mondayInterval.ok) {
			return
		}
		expect(mondayInterval.interval.endInstant).toBe('2026-06-02T08:00:00.000Z')

		const days = projectCivilDateRange(
			schedule,
			'2026-06-01',
			'2026-06-02',
			overrides,
		)
		expect(days[1]?.isOccupied).toBe(true)
		expect(days[1]?.isFullyFree).toBe(false)
		expect(days[1]?.hasCarryIn).toBe(true)
		expect(days[1]?.hasAssignmentStart).toBe(false)
	})
})

describe('overlap validation', () => {
	it('rejects overlapping effective assignments at creation', () => {
		const long = createWorkShiftDefinition({
			id: 'long',
			shortName: 'L',
			kind: 'work',
			startTime: '08:00',
			nominalDurationMinutes: 30 * 60,
		})
		const short = createWorkShiftDefinition({
			id: 'short',
			shortName: 'S',
			kind: 'work',
			startTime: '10:00',
			nominalDurationMinutes: 2 * 60,
		})
		expect(() =>
			createCustomSchedule({
				name: 'overlap',
				anchorDate: '2026-06-01',
				timezone: 'UTC',
				cycle: ['long', 'short'],
				shiftDefinitions: [long, short],
				idFactory: createIncrementalIdFactory('x'),
				clock,
			}),
		).toThrow(ShiftWorkDomainError)
	})

	it('allows adjacent half-open intervals', () => {
			const a = createWorkShiftDefinition({
			id: 'a',
			shortName: 'A',
			kind: 'work',
			startTime: '08:00',
			nominalDurationMinutes: 8 * 60,
		})
		const b = createWorkShiftDefinition({
			id: 'b',
			shortName: 'B',
			kind: 'work',
			startTime: '16:00',
			nominalDurationMinutes: 8 * 60,
		})
		const schedule = createCustomSchedule({
			name: 'adj',
			anchorDate: '2026-06-01',
			timezone: 'UTC',
			cycle: ['a', 'b'],
			shiftDefinitions: [a, b],
			idFactory: createIncrementalIdFactory('a'),
			clock,
		})
		const expansion = expandWorkIntervals(schedule, {
			from: '2026-06-01',
			to: '2026-06-02',
			reportingTimezone: 'UTC',
		})
		expect(expansion.intervals).toHaveLength(2)
		const stats = computeScheduleStatistics(schedule, {
			from: '2026-06-01',
			to: '2026-06-02',
			reportingTimezone: 'UTC',
		})
		expect(stats.occupiedCivilDates).toBe(2)
		expect(stats.assignmentsStartingInRange).toBe(2)
	})
})
