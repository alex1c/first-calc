/**
 * Clock-time foundation tests (Phase 1A).
 */

import { describe, expect, it } from 'vitest'
import {
	clockTimeToMinutes,
	dialDurationMinutes,
	formatClockTime,
	isValidClockTime,
	parseClockTime,
	requireClockTime,
} from '@/lib/shift-work/domain'
import { ShiftWorkDomainError } from '@/lib/shift-work/domain/errors'

describe('parseClockTime', () => {
	it('parses valid HH:mm values including midnight and end of day', () => {
		expect(parseClockTime('00:00')).toEqual({ hours: 0, minutes: 0 })
		expect(parseClockTime('08:30')).toEqual({ hours: 8, minutes: 30 })
		expect(parseClockTime('23:59')).toEqual({ hours: 23, minutes: 59 })
		expect(parseClockTime(' 12:00 ')).toEqual({ hours: 12, minutes: 0 })
	})

	it('rejects invalid hours, minutes, and formats', () => {
		expect(parseClockTime('24:00')).toBeNull()
		expect(parseClockTime('12:60')).toBeNull()
		expect(parseClockTime('8:00')).toBeNull()
		expect(parseClockTime('12:0')).toBeNull()
		expect(parseClockTime('12.00')).toBeNull()
		expect(parseClockTime('')).toBeNull()
		expect(isValidClockTime('25:00')).toBe(false)
	})

	it('requireClockTime throws a typed error', () => {
		expect(() => requireClockTime('99:99')).toThrow(ShiftWorkDomainError)
		expect(requireClockTime('07:05')).toEqual({ hours: 7, minutes: 5 })
	})
})

describe('formatClockTime / minutes', () => {
	it('formats and converts minutes from midnight', () => {
		expect(formatClockTime(0, 0)).toBe('00:00')
		expect(formatClockTime(23, 59)).toBe('23:59')
		expect(clockTimeToMinutes('00:00')).toBe(0)
		expect(clockTimeToMinutes('01:00')).toBe(60)
		expect(clockTimeToMinutes('08:30')).toBe(510)
	})

	it('rejects invalid format components', () => {
		expect(() => formatClockTime(24, 0)).toThrow(ShiftWorkDomainError)
		expect(() => formatClockTime(1, 60)).toThrow(ShiftWorkDomainError)
	})
})

describe('dialDurationMinutes', () => {
	it('handles same-day, overnight, and equal clocks as 24h', () => {
		expect(dialDurationMinutes('08:00', '20:00')).toBe(12 * 60)
		expect(dialDurationMinutes('20:00', '08:00')).toBe(12 * 60)
		expect(dialDurationMinutes('08:00', '08:00')).toBe(24 * 60)
	})
})
