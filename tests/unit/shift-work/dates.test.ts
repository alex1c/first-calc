/**
 * Civil-date foundation tests (Phase 1A).
 * Expected values are fixed fixtures, not derived from the SUT via circular helpers.
 */

import { describe, expect, it } from 'vitest'
import {
	INTERNAL_CIVIL_DATE_MAX,
	INTERNAL_CIVIL_DATE_MIN,
	PUBLIC_CIVIL_DATE_MAX,
	PUBLIC_CIVIL_DATE_MIN,
	addCalendarDays,
	addMonths,
	assertInternalCivilDate,
	assertPublicCivilDate,
	calendarDaysBetween,
	compareCivilDates,
	daysInMonth,
	formatCivilDate,
	isGregorianLeapYear,
	isValidInternalCivilDate,
	isValidPublicCivilDate,
	mondayFirstWeekday,
	parseCivilDateParts,
	parseInternalCivilDate,
	parsePublicCivilDate,
	positiveModulo,
	sundayFirstWeekday,
} from '@/lib/shift-work/domain'
import { ShiftWorkDomainError } from '@/lib/shift-work/domain/errors'

describe('parseCivilDateParts', () => {
	it('parses a valid ISO civil date', () => {
		expect(parseCivilDateParts('2026-09-09')).toEqual({
			year: 2026,
			month: 9,
			day: 9,
		})
	})

	it('rejects malformed and impossible dates without normalizing', () => {
		expect(() => parseCivilDateParts('2026/09/09')).toThrow(ShiftWorkDomainError)
		expect(() => parseCivilDateParts('2026-09-31')).toThrow(ShiftWorkDomainError)
		expect(() => parseCivilDateParts('2025-02-29')).toThrow(ShiftWorkDomainError)
		expect(() => parseCivilDateParts('')).toThrow(ShiftWorkDomainError)
	})
})

describe('Gregorian leap years', () => {
	it('classifies century and leap rules', () => {
		expect(isGregorianLeapYear(1900)).toBe(false)
		expect(isGregorianLeapYear(2000)).toBe(true)
		expect(isGregorianLeapYear(2100)).toBe(false)
		expect(isGregorianLeapYear(2024)).toBe(true)
		expect(isGregorianLeapYear(2025)).toBe(false)
	})

	it('accepts valid leap day and rejects invalid leap day', () => {
		expect(parseCivilDateParts('2000-02-29')).toEqual({
			year: 2000,
			month: 2,
			day: 29,
		})
		expect(() => parseCivilDateParts('1900-02-29')).toThrow(ShiftWorkDomainError)
		expect(() => parseCivilDateParts('2100-02-29')).toThrow(ShiftWorkDomainError)
	})
})

describe('public vs internal civil-date bounds', () => {
	it('accepts public min and max', () => {
		expect(assertPublicCivilDate(PUBLIC_CIVIL_DATE_MIN)).toBe('1900-01-01')
		expect(assertPublicCivilDate(PUBLIC_CIVIL_DATE_MAX)).toBe('2100-12-31')
		expect(isValidPublicCivilDate('1900-01-01')).toBe(true)
		expect(isValidPublicCivilDate('2100-12-31')).toBe(true)
	})

	it('rejects public dates outside 1900-01-01…2100-12-31', () => {
		expect(() => assertPublicCivilDate('1899-12-31')).toThrow(ShiftWorkDomainError)
		expect(() => assertPublicCivilDate('2101-01-01')).toThrow(ShiftWorkDomainError)
		expect(isValidPublicCivilDate('1899-12-31')).toBe(false)
		expect(isValidPublicCivilDate('2101-01-01')).toBe(false)
	})

	it('accepts internal representation bounds and derived edges', () => {
		expect(assertInternalCivilDate(INTERNAL_CIVIL_DATE_MIN)).toBe('1899-01-01')
		expect(assertInternalCivilDate(INTERNAL_CIVIL_DATE_MAX)).toBe('2101-12-31')
		expect(isValidInternalCivilDate('1899-12-31')).toBe(true)
		expect(isValidInternalCivilDate('2101-01-01')).toBe(true)
		expect(parseInternalCivilDate('1899-12-27').day).toBe(27)
	})

	it('rejects dates outside the internal representation range', () => {
		expect(() => assertInternalCivilDate('1898-12-31')).toThrow(ShiftWorkDomainError)
		expect(() => assertInternalCivilDate('2102-01-01')).toThrow(ShiftWorkDomainError)
	})

	it('keeps public rejection while allowing the same date internally', () => {
		expect(() => parsePublicCivilDate('1899-12-31')).toThrow(ShiftWorkDomainError)
		expect(parseInternalCivilDate('1899-12-31')).toEqual({
			year: 1899,
			month: 12,
			day: 31,
		})
		expect(() => parsePublicCivilDate('2101-01-01')).toThrow(ShiftWorkDomainError)
		expect(parseInternalCivilDate('2101-01-01')).toEqual({
			year: 2101,
			month: 1,
			day: 1,
		})
	})

	it('supports approved boundary arithmetic fixtures', () => {
		expect(addCalendarDays('2100-12-31', 1)).toBe('2101-01-01')
		expect(addCalendarDays('1900-01-01', -5)).toBe('1899-12-27')
		expect(addCalendarDays('2100-12-31', 2)).toBe('2101-01-02')
	})
})

describe('calendarDaysBetween / addCalendarDays', () => {
	it('returns signed day differences', () => {
		expect(calendarDaysBetween('2026-09-01', '2026-09-05')).toBe(4)
		expect(calendarDaysBetween('2026-09-01', '2026-09-01')).toBe(0)
		expect(calendarDaysBetween('2026-09-01', '2026-08-30')).toBe(-2)
	})

	it('crosses month and year edges including leap days', () => {
		expect(addCalendarDays('2026-01-31', 1)).toBe('2026-02-01')
		expect(addCalendarDays('2025-12-31', 1)).toBe('2026-01-01')
		expect(addCalendarDays('2024-02-28', 1)).toBe('2024-02-29')
		expect(addCalendarDays('2025-02-28', 1)).toBe('2025-03-01')
		expect(addCalendarDays('2024-02-29', 1)).toBe('2024-03-01')
	})

	it('rejects non-integer day offsets', () => {
		expect(() => addCalendarDays('2026-01-01', 1.5)).toThrow(ShiftWorkDomainError)
	})
})

describe('month helpers and comparison', () => {
	it('reports February lengths', () => {
		expect(daysInMonth(2024, 2)).toBe(29)
		expect(daysInMonth(2025, 2)).toBe(28)
		expect(daysInMonth(1900, 2)).toBe(28)
		expect(daysInMonth(2000, 2)).toBe(29)
	})

	it('shifts months across year boundaries', () => {
		expect(addMonths(2026, 1, -1)).toEqual({ year: 2025, month: 12 })
		expect(addMonths(2025, 12, 1)).toEqual({ year: 2026, month: 1 })
	})

	it('compares civil dates chronologically', () => {
		expect(compareCivilDates('2020-01-01', '2020-01-02')).toBeLessThan(0)
		expect(compareCivilDates('2020-01-02', '2020-01-02')).toBe(0)
		expect(compareCivilDates('2020-01-03', '2020-01-02')).toBeGreaterThan(0)
	})

	it('formats civil dates', () => {
		expect(formatCivilDate(2026, 9, 1)).toBe('2026-09-01')
	})
})

describe('weekdays (UTC civil)', () => {
	it('uses Monday-first and Sunday-first indexes', () => {
		// 2026-09-01 is Tuesday
		expect(mondayFirstWeekday('2026-09-01')).toBe(1)
		expect(sundayFirstWeekday('2026-09-01')).toBe(2)
		// 2026-08-31 is Monday
		expect(mondayFirstWeekday('2026-08-31')).toBe(0)
		expect(sundayFirstWeekday('2026-08-31')).toBe(1)
	})
})

describe('positiveModulo', () => {
	it('wraps negative values', () => {
		expect(positiveModulo(-1, 4)).toBe(3)
		expect(positiveModulo(5, 4)).toBe(1)
		expect(positiveModulo(0, 4)).toBe(0)
	})

	it('rejects non-positive modulo', () => {
		expect(() => positiveModulo(1, 0)).toThrow(ShiftWorkDomainError)
		expect(() => positiveModulo(1, -2)).toThrow(ShiftWorkDomainError)
	})
})
