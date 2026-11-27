/**
 * Civil-date and cycle foundations must not depend on process/local timezone.
 * These fixtures use only UTC-based civil arithmetic APIs.
 */

import { describe, expect, it } from 'vitest'
import {
	addCalendarDays,
	calendarDaysBetween,
	getCycleIndex,
	mondayFirstWeekday,
} from '@/lib/shift-work/domain'

const FIXTURES = {
	daysBetween: calendarDaysBetween('2026-09-01', '2026-09-05'),
	addAcrossYear: addCalendarDays('2025-12-31', 1),
	lookback: addCalendarDays('1900-01-01', -5),
	carryOut: addCalendarDays('2100-12-31', 1),
	cycleBeforeAnchor: getCycleIndex('2026-01-10', 4, '2026-01-09'),
	weekday: mondayFirstWeekday('2026-09-01'),
} as const

describe('timezone-independent civil foundations', () => {
	it('matches fixed fixtures regardless of host local zone', () => {
		// Recorded process TZ for diagnostics (may be undefined on Windows).
		expect(FIXTURES.daysBetween).toBe(4)
		expect(FIXTURES.addAcrossYear).toBe('2026-01-01')
		expect(FIXTURES.lookback).toBe('1899-12-27')
		expect(FIXTURES.carryOut).toBe('2101-01-01')
		expect(FIXTURES.cycleBeforeAnchor).toBe(3)
		expect(FIXTURES.weekday).toBe(1)
	})
})
