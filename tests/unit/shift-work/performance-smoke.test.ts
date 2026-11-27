/**
 * Bounded workload smoke timings (observational, not hard budgets).
 */

import { describe, expect, it } from 'vitest'
import {
	createIncrementalIdFactory,
	createScheduleFromPreset,
	expandWorkIntervals,
	projectYearCalendar,
} from '@/lib/shift-work/domain'

describe('bounded expansion performance smoke', () => {
	it('expands a year of 24/48 without exceeding interval caps', () => {
			const schedule = createScheduleFromPreset({
			presetId: '24-on-48-off',
			anchorDate: '2026-01-01',
			timezone: 'UTC',
			idFactory: createIncrementalIdFactory('perf'),
			clock: () => new Date('2026-01-01T00:00:00.000Z'),
		})
		// Use performance.now — vitest setup freezes Date.now via fake timers.
		const started = performance.now()
		const expansion = expandWorkIntervals(schedule, {
			from: '2026-01-01',
			to: '2026-12-31',
			reportingTimezone: 'UTC',
		})
		const elapsedMs = performance.now() - started
		expect(expansion.intervals.length).toBeGreaterThan(100)
		expect(expansion.intervals.length).toBeLessThan(20000)
		expect(elapsedMs).toBeLessThan(5000)

		const yearStarted = performance.now()
		const months = projectYearCalendar(schedule, 2026)
		expect(months).toHaveLength(12)
		expect(performance.now() - yearStarted).toBeLessThan(5000)
	})
})
