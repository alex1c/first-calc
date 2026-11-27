import { describe, expect, it } from 'vitest'
import {
	LOOKBACK_DAYS,
	MAX_CYCLE_LENGTH,
	MAX_EXPANSION_INTERVALS,
	MAX_EXPORT_RANGE_DAYS,
	MAX_NOMINAL_DURATION_MINUTES,
	MAX_REPORTING_RANGE_DAYS,
} from '@/lib/shift-work/domain'

describe('approved domain constants', () => {
	it('matches Phase 0C.2 approved limits', () => {
		expect(MAX_NOMINAL_DURATION_MINUTES).toBe(4320)
		expect(LOOKBACK_DAYS).toBe(5)
		expect(MAX_CYCLE_LENGTH).toBe(366)
		expect(MAX_REPORTING_RANGE_DAYS).toBe(366)
		expect(MAX_EXPORT_RANGE_DAYS).toBe(366)
		expect(MAX_EXPANSION_INTERVALS).toBe(20_000)
	})
})
