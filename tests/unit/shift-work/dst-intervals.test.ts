/**
 * DST acceptance cases (Architecture §6.2) — America/New_York fixtures.
 */

import { describe, expect, it } from 'vitest'
import {
	createCustomSchedule,
	createIncrementalIdFactory,
	createWorkShiftDefinition,
	resolveEffectiveAssignment,
	resolveWorkInterval,
	zonedCivilToUtcMs,
} from '@/lib/shift-work/domain'
import { ShiftWorkDomainError } from '@/lib/shift-work/domain/errors'

const clock = () => new Date('2026-01-01T00:00:00.000Z')

function nySchedule (
	assignmentDate: string,
	startTime: string,
	nominalDurationMinutes: number,
) {
	const work = createWorkShiftDefinition({
		id: 'w',
		shortName: 'W',
		kind: 'work',
		startTime,
		nominalDurationMinutes,
	})
	return createCustomSchedule({
		name: 'ny',
		anchorDate: assignmentDate,
		timezone: 'America/New_York',
		cycle: ['w'],
		shiftDefinitions: [work],
		idFactory: createIncrementalIdFactory('ny'),
		clock,
	})
}

describe('NY 2025-03-09 gap rejection cases', () => {
	it('rejects negative elapsed when start in gap and end before resolved start', () => {
		const schedule = nySchedule('2025-03-09', '02:30', 30)
		const assignment = resolveEffectiveAssignment(schedule, '2025-03-09')
		const resolved = resolveWorkInterval(schedule, assignment)
		expect(resolved.ok).toBe(false)
		if (resolved.ok) {
			return
		}
		expect(resolved.error).toBeInstanceOf(ShiftWorkDomainError)
		expect(resolved.error.code).toBe('INVALID_INTERVAL')
	})

	it('rejects zero elapsed when start and end both resolve to 03:30', () => {
		const schedule = nySchedule('2025-03-09', '02:30', 60)
		const assignment = resolveEffectiveAssignment(schedule, '2025-03-09')
		const resolved = resolveWorkInterval(schedule, assignment)
		expect(resolved.ok).toBe(false)
		if (resolved.ok) {
			return
		}
		expect(resolved.error.code).toBe('INVALID_INTERVAL')
	})
})

describe('24h wall across DST', () => {
	it('spring-forward yields 23 elapsed hours', () => {
		const schedule = nySchedule('2025-03-08', '12:00', 24 * 60)
		const assignment = resolveEffectiveAssignment(schedule, '2025-03-08')
		const resolved = resolveWorkInterval(schedule, assignment)
		expect(resolved.ok).toBe(true)
		if (!resolved.ok) {
			return
		}
		expect(resolved.interval.elapsedDurationMinutes).toBe(23 * 60)
		expect(resolved.interval.nominalDurationMinutes).toBe(24 * 60)
	})

	it('fall-back yields 25 elapsed hours', () => {
		const schedule = nySchedule('2025-11-01', '12:00', 24 * 60)
		const assignment = resolveEffectiveAssignment(schedule, '2025-11-01')
		const resolved = resolveWorkInterval(schedule, assignment)
		expect(resolved.ok).toBe(true)
		if (!resolved.ok) {
			return
		}
		expect(resolved.interval.elapsedDurationMinutes).toBe(25 * 60)
	})
})

describe('end-in-gap fixture', () => {
	it('resolves end forward when nominal civil end lands in spring gap', () => {
		// Start 01:30, +60 minutes → nominal end 02:30 (nonexistent).
		const schedule = nySchedule('2025-03-09', '01:30', 60)
		const assignment = resolveEffectiveAssignment(schedule, '2025-03-09')
		const resolved = resolveWorkInterval(schedule, assignment)
		expect(resolved.ok).toBe(true)
		if (!resolved.ok) {
			return
		}
		// Start 01:30 EST = 06:30Z; end gap 02:30 → forward to 03:30 EDT = 07:30Z
		expect(resolved.interval.startInstant).toBe('2025-03-09T06:30:00.000Z')
		expect(resolved.interval.endInstant).toBe('2025-03-09T07:30:00.000Z')
		expect(resolved.interval.elapsedDurationMinutes).toBe(60)
	})
})

describe('ambiguous fold prefers earlier', () => {
	it('chooses earlier occurrence for 01:30 on fall-back day', () => {
		const earlier = zonedCivilToUtcMs(
			{ year: 2025, month: 11, day: 2, hours: 1, minutes: 30 },
			'America/New_York',
		)
		// Earlier 01:30 EDT = 05:30Z; later 01:30 EST = 06:30Z
		expect(new Date(earlier).toISOString()).toBe('2025-11-02T05:30:00.000Z')
	})
})

describe('invalid timezone', () => {
	it('rejects unknown IANA ids', () => {
		expect(() =>
			zonedCivilToUtcMs(
				{ year: 2026, month: 1, day: 1, hours: 0, minutes: 0 },
				'Not/AZone',
			),
		).toThrow(ShiftWorkDomainError)
	})
})
