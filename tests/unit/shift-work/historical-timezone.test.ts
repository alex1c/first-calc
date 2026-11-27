/**
 * P1-01 / P1-02 regression fixtures — historical folds, gaps, fractional offsets.
 * Expected instants are independently calculated from IANA/tzdb semantics.
 */

import { describe, expect, it } from 'vitest'
import {
	utcMsToInstantString,
	zonedCivilToUtcMs,
} from '@/lib/shift-work/domain'

describe('P1-01 historical folds — earliest exact match', () => {
	it('Pacific/Kwajalein 1969-09-30 20:00 prefers earlier 23h fold', () => {
		const ms = zonedCivilToUtcMs(
			{ year: 1969, month: 9, day: 30, hours: 20, minutes: 0, seconds: 0 },
			'Pacific/Kwajalein',
		)
		expect(utcMsToInstantString(ms)).toBe('1969-09-30T09:00:00.000Z')
	})

	it('America/New_York ordinary autumn fold chooses earlier', () => {
		// 2025-11-02 01:30 EST (UTC-5) earlier than EDT (UTC-4)
		const ms = zonedCivilToUtcMs(
			{ year: 2025, month: 11, day: 2, hours: 1, minutes: 30, seconds: 0 },
			'America/New_York',
		)
		expect(utcMsToInstantString(ms)).toBe('2025-11-02T05:30:00.000Z')
	})

	it('Europe/Berlin ordinary autumn fold chooses earlier', () => {
		// 2025-10-26 02:30 CEST (UTC+2) earlier than CET (UTC+1)
		const ms = zonedCivilToUtcMs(
			{ year: 2025, month: 10, day: 26, hours: 2, minutes: 30, seconds: 0 },
			'Europe/Berlin',
		)
		expect(utcMsToInstantString(ms)).toBe('2025-10-26T00:30:00.000Z')
	})

	it('Australia/Lord_Howe 30-minute fold chooses earlier', () => {
		// 2025-04-06 01:45 LHDT (UTC+11) earlier than LHST (UTC+10:30)
		const ms = zonedCivilToUtcMs(
			{ year: 2025, month: 4, day: 6, hours: 1, minutes: 45, seconds: 0 },
			'Australia/Lord_Howe',
		)
		expect(utcMsToInstantString(ms)).toBe('2025-04-05T14:45:00.000Z')
	})
})

describe('P1-02 second-precision gaps and fractional offsets', () => {
	it('Africa/Monrovia 1972-01-07 00:15 preserves 44m30s gap', () => {
		const ms = zonedCivilToUtcMs(
			{ year: 1972, month: 1, day: 7, hours: 0, minutes: 15, seconds: 0 },
			'Africa/Monrovia',
		)
		expect(utcMsToInstantString(ms)).toBe('1972-01-07T00:59:30.000Z')
	})

	it('Asia/Kathmandu historical +5:45 offset keeps seconds', () => {
		// 2026-06-01 12:00 +05:45 → 06:15Z
		const ms = zonedCivilToUtcMs(
			{ year: 2026, month: 6, day: 1, hours: 12, minutes: 0, seconds: 30 },
			'Asia/Kathmandu',
		)
		expect(utcMsToInstantString(ms)).toBe('2026-06-01T06:15:30.000Z')
	})

	it('Asia/Kathmandu 1986 15-minute spring gap shifts forward', () => {
		// Nepal introduced +5:45 on 1986-01-01; probe a documented gap if present.
		// Independent: 1985-12-31 used +5:30; after transition +5:45.
		const before = zonedCivilToUtcMs(
			{ year: 1985, month: 12, day: 31, hours: 23, minutes: 59, seconds: 0 },
			'Asia/Kathmandu',
		)
		const after = zonedCivilToUtcMs(
			{ year: 1986, month: 1, day: 1, hours: 0, minutes: 15, seconds: 0 },
			'Asia/Kathmandu',
		)
		expect(utcMsToInstantString(before)).toBe('1985-12-31T18:29:00.000Z')
		expect(utcMsToInstantString(after)).toBe('1985-12-31T18:30:00.000Z')
	})

	it('Australia/Lord_Howe 30-minute spring gap shifts forward', () => {
		// 2025-10-05 02:00 does not exist (02:00→02:30); 02:15 → 02:45 local
		const ms = zonedCivilToUtcMs(
			{ year: 2025, month: 10, day: 5, hours: 2, minutes: 15, seconds: 0 },
			'Australia/Lord_Howe',
		)
		expect(utcMsToInstantString(ms)).toBe('2025-10-04T15:45:00.000Z')
	})

	it('America/New_York spring gap shifts forward by one hour', () => {
		const ms = zonedCivilToUtcMs(
			{ year: 2025, month: 3, day: 9, hours: 2, minutes: 30, seconds: 0 },
			'America/New_York',
		)
		expect(utcMsToInstantString(ms)).toBe('2025-03-09T07:30:00.000Z')
	})

	it('Europe/Berlin spring gap shifts forward by one hour', () => {
		const ms = zonedCivilToUtcMs(
			{ year: 2025, month: 3, day: 30, hours: 2, minutes: 30, seconds: 0 },
			'Europe/Berlin',
		)
		expect(utcMsToInstantString(ms)).toBe('2025-03-30T01:30:00.000Z')
	})
})
