/**
 * Cycle-index foundation tests (Phase 1A).
 */

import { describe, expect, it } from 'vitest'
import {
	MAX_CYCLE_LENGTH,
	getCycleIndex,
	resolveCycleSlot,
} from '@/lib/shift-work/domain'
import { ShiftWorkDomainError } from '@/lib/shift-work/domain/errors'

describe('getCycleIndex', () => {
	it('returns 0 on the anchor with default offset', () => {
		expect(getCycleIndex('2026-01-10', 4, '2026-01-10')).toBe(0)
	})

	it('advances forward and wraps', () => {
		expect(getCycleIndex('2026-01-10', 4, '2026-01-11')).toBe(1)
		expect(getCycleIndex('2026-01-10', 4, '2026-01-13')).toBe(3)
		expect(getCycleIndex('2026-01-10', 4, '2026-01-14')).toBe(0)
	})

	it('supports dates before the anchor via positive modulo', () => {
		expect(getCycleIndex('2026-01-10', 4, '2026-01-09')).toBe(3)
		expect(getCycleIndex('2026-01-10', 4, '2026-01-08')).toBe(2)
	})

	it('applies cycleOffset before modulo', () => {
		expect(getCycleIndex('2026-01-10', 4, '2026-01-10', 1)).toBe(1)
		expect(getCycleIndex('2026-01-10', 4, '2026-01-10', -1)).toBe(3)
		expect(getCycleIndex('2026-01-10', 3, '2026-01-10', 5)).toBe(2)
	})

	it('is deterministic across multiple complete cycles', () => {
		const anchor = '2024-02-28'
		const length = 8
		// Fixed fixtures across leap boundary and repeats
		expect(getCycleIndex(anchor, length, '2024-02-28')).toBe(0)
		expect(getCycleIndex(anchor, length, '2024-02-29')).toBe(1)
		expect(getCycleIndex(anchor, length, '2024-03-01')).toBe(2)
		expect(getCycleIndex(anchor, length, '2024-03-07')).toBe(0)
		expect(getCycleIndex(anchor, length, '2024-03-15')).toBe(0)
	})

	it('supports approved cycle lengths including 28/28 and 366', () => {
		for (const length of [1, 2, 4, 8, 56, 366]) {
			expect(getCycleIndex('2020-01-01', length, '2020-01-01')).toBe(0)
		}
		// 28 on / 28 off style length
		expect(getCycleIndex('2020-01-01', 56, '2020-01-29')).toBe(28)
		expect(MAX_CYCLE_LENGTH).toBe(366)
		expect(getCycleIndex('2020-01-01', 366, '2021-01-01')).toBe(0)
	})

	it('crosses year boundaries deterministically', () => {
		expect(getCycleIndex('2025-12-30', 3, '2026-01-01')).toBe(2)
		expect(getCycleIndex('2025-12-30', 3, '2025-12-29')).toBe(2)
	})

	it('rejects invalid cycle lengths', () => {
		expect(() => getCycleIndex('2020-01-01', 0, '2020-01-01')).toThrow(
			ShiftWorkDomainError,
		)
		expect(() => getCycleIndex('2020-01-01', 367, '2020-01-01')).toThrow(
			ShiftWorkDomainError,
		)
		expect(() => getCycleIndex('2020-01-01', 1.5, '2020-01-01')).toThrow(
			ShiftWorkDomainError,
		)
	})

	it('rejects non-integer offsets', () => {
		expect(() => getCycleIndex('2020-01-01', 4, '2020-01-01', 1.2)).toThrow(
			ShiftWorkDomainError,
		)
	})
})

describe('resolveCycleSlot', () => {
	it('returns the slot value for the computed index', () => {
		const cycle = ['A', 'B', 'C', 'D'] as const
		expect(resolveCycleSlot('2026-01-01', cycle, '2026-01-01')).toBe('A')
		expect(resolveCycleSlot('2026-01-01', cycle, '2026-01-03')).toBe('C')
		expect(resolveCycleSlot('2026-01-01', cycle, '2026-01-01', 2)).toBe('C')
	})

	it('rejects an empty cycle', () => {
		expect(() => resolveCycleSlot('2026-01-01', [], '2026-01-01')).toThrow(
			ShiftWorkDomainError,
		)
	})
})
