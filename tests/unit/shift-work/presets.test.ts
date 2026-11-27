import { describe, expect, it } from 'vitest'
import {
	createIncrementalIdFactory,
	createScheduleFromPreset,
	getCycleIndex,
	getShiftPreset,
	listReleasablePresets,
	resolveCycleSlot,
} from '@/lib/shift-work/domain'
import { ShiftWorkDomainError } from '@/lib/shift-work/domain/errors'

const clock = () => new Date('2026-01-01T00:00:00.000Z')

describe('preset registry', () => {
	it('marks only verified presets releasable', () => {
		const releasable = listReleasablePresets()
		expect(releasable.length).toBeGreaterThanOrEqual(11)
		expect(releasable.every((p) => p.verificationStatus === 'verified')).toBe(
			true,
		)
		expect(getShiftPreset('panama')?.releaseEligibility).toBe('blocked')
		expect(getShiftPreset('pitman')?.releaseEligibility).toBe('blocked')
		expect(getShiftPreset('dupont')?.releaseEligibility).toBe('blocked')
	})

	it('builds a 2-on-2-off schedule and cycles deterministically', () => {
			const schedule = createScheduleFromPreset({
			presetId: '2-on-2-off',
			anchorDate: '2026-01-01',
			timezone: 'UTC',
			idFactory: createIncrementalIdFactory('p'),
			clock,
		})
		expect(schedule.cycle).toHaveLength(4)
		expect(resolveCycleSlot('2026-01-01', schedule.cycle, '2026-01-01')).toBe(
			schedule.cycle[0],
		)
		expect(resolveCycleSlot('2026-01-01', schedule.cycle, '2026-01-03')).toBe(
			'off',
		)
		expect(getCycleIndex('2026-01-01', 56, '2026-01-01')).toBe(0)
	})

	it('maps crew labels to explicit offsets for 24/48', () => {
			const a = createScheduleFromPreset({
			presetId: '24-on-48-off',
			anchorDate: '2026-01-01',
			timezone: 'UTC',
			crewLabel: 'B',
			idFactory: createIncrementalIdFactory('c'),
			clock,
		})
		expect(a.cycleOffset).toBe(1)
		expect(() =>
			createScheduleFromPreset({
				presetId: 'panama',
				anchorDate: '2026-01-01',
				timezone: 'UTC',
				idFactory: createIncrementalIdFactory('x'),
				clock,
			}),
		).toThrow(ShiftWorkDomainError)
	})

	it('represents 28-on-28-off as length 56', () => {
		const preset = getShiftPreset('28-on-28-off')
		expect(preset?.cycleLength).toBe(56)
		expect(preset?.releaseEligibility).toBe('releasable')
	})
})
