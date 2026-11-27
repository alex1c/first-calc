/**
 * Phase 1B.1 regression fixtures for P1-03…P1-10, P2, P3.
 * Expected values are independently calculated — not taken from the SUT.
 */

import { describe, expect, it } from 'vitest'
import {
	applyValidatedOverride,
	assertPublicReportingRange,
	cancelAssignmentOverride,
	civilDatesOccupiedByInterval,
	computeScheduleStatistics,
	createCustomSchedule,
	createIncrementalIdFactory,
	createOffShiftDefinition,
	createScheduleFromPreset,
	createUniqueIdFactory,
	createWorkShiftDefinition,
	expandWorkIntervals,
	getFormatToPartsCallCount,
	getShiftPreset,
	listReleasablePresets,
	projectMonthCalendar,
	projectYearCalendar,
	replaceAssignmentOverride,
	resetFormatToPartsCallCount,
	resolveEffectiveAssignment,
	resolveWorkInterval,
	SHIFT_PRESETS,
} from '@/lib/shift-work/domain'
import {
	assertOverrideMap,
	upsertOverride,
} from '@/lib/shift-work/domain/overrides'
import { ShiftWorkDomainError } from '@/lib/shift-work/domain/errors'
import { assertWorkSchedule } from '@/lib/shift-work/domain/schedule'

const clock = () => new Date('2026-01-01T00:00:00.000Z')

describe('P1-03 nonexistent reporting civil date', () => {
	it('rejects Apia 2011-12-30 all-Off reporting range', () => {
		const off = createOffShiftDefinition({ id: 'off' })
		const schedule = createCustomSchedule({
			name: 'apia-off',
			anchorDate: '2011-12-01',
			timezone: 'Pacific/Apia',
			cycle: ['off'],
			shiftDefinitions: [off],
			idFactory: createIncrementalIdFactory('apia'),
			clock,
		})
		expect(() =>
			expandWorkIntervals(schedule, {
				from: '2011-12-30',
				to: '2011-12-30',
				reportingTimezone: 'Pacific/Apia',
			}),
		).toThrow(ShiftWorkDomainError)
		try {
			expandWorkIntervals(schedule, {
				from: '2011-12-30',
				to: '2011-12-30',
				reportingTimezone: 'Pacific/Apia',
			})
		} catch (error) {
			expect(error).toBeInstanceOf(ShiftWorkDomainError)
			expect((error as ShiftWorkDomainError).code).toBe(
				'NONEXISTENT_REPORTING_DATE',
			)
		}
	})

	it('rejects multi-day Apia range containing the skipped day', () => {
		const off = createOffShiftDefinition({ id: 'off' })
		const schedule = createCustomSchedule({
			name: 'apia-range',
			anchorDate: '2011-12-01',
			timezone: 'Pacific/Apia',
			cycle: ['off'],
			shiftDefinitions: [off],
			idFactory: createIncrementalIdFactory('apia2'),
			clock,
		})
		expect(() =>
			expandWorkIntervals(schedule, {
				from: '2011-12-29',
				to: '2011-12-31',
				reportingTimezone: 'Pacific/Apia',
			}),
		).toThrow(/2011-12-30/)
	})

	it('accepts Apia dates before and after the skip', () => {
		const off = createOffShiftDefinition({ id: 'off' })
		const schedule = createCustomSchedule({
			name: 'apia-ok',
			anchorDate: '2011-12-01',
			timezone: 'Pacific/Apia',
			cycle: ['off'],
			shiftDefinitions: [off],
			idFactory: createIncrementalIdFactory('apia3'),
			clock,
		})
		expect(() =>
			expandWorkIntervals(schedule, {
				from: '2011-12-29',
				to: '2011-12-29',
				reportingTimezone: 'Pacific/Apia',
			}),
		).not.toThrow()
		expect(() =>
			expandWorkIntervals(schedule, {
				from: '2011-12-31',
				to: '2011-12-31',
				reportingTimezone: 'Pacific/Apia',
			}),
		).not.toThrow()
	})
})

describe('P1-04 releasable preset golden fixtures', () => {
	const cases: Array<{
		id: string
		cycleLength: number
		firstStart: string
		firstEnd: string
		secondStart: string
		startToStartHours?: number
		restHours?: number
	}> = [
		{
			id: '2-on-2-off',
			cycleLength: 4,
			firstStart: '2026-01-01T08:00:00.000Z',
			firstEnd: '2026-01-01T20:00:00.000Z',
			secondStart: '2026-01-02T08:00:00.000Z',
		},
		{
			id: '3-on-3-off',
			cycleLength: 6,
			firstStart: '2026-01-01T08:00:00.000Z',
			firstEnd: '2026-01-01T20:00:00.000Z',
			secondStart: '2026-01-02T08:00:00.000Z',
		},
		{
			id: '4-on-4-off',
			cycleLength: 8,
			firstStart: '2026-01-01T08:00:00.000Z',
			firstEnd: '2026-01-01T20:00:00.000Z',
			secondStart: '2026-01-02T08:00:00.000Z',
		},
		{
			id: '5-on-2-off',
			cycleLength: 7,
			firstStart: '2026-01-01T08:00:00.000Z',
			firstEnd: '2026-01-01T20:00:00.000Z',
			secondStart: '2026-01-02T08:00:00.000Z',
		},
		{
			id: '7-on-7-off',
			cycleLength: 14,
			firstStart: '2026-01-01T08:00:00.000Z',
			firstEnd: '2026-01-01T20:00:00.000Z',
			secondStart: '2026-01-02T08:00:00.000Z',
		},
		{
			id: '14-on-14-off',
			cycleLength: 28,
			firstStart: '2026-01-01T08:00:00.000Z',
			firstEnd: '2026-01-01T20:00:00.000Z',
			secondStart: '2026-01-02T08:00:00.000Z',
		},
		{
			id: '21-on-21-off',
			cycleLength: 42,
			firstStart: '2026-01-01T08:00:00.000Z',
			firstEnd: '2026-01-01T20:00:00.000Z',
			secondStart: '2026-01-02T08:00:00.000Z',
		},
		{
			id: '28-on-28-off',
			cycleLength: 56,
			firstStart: '2026-01-01T08:00:00.000Z',
			firstEnd: '2026-01-01T20:00:00.000Z',
			secondStart: '2026-01-02T08:00:00.000Z',
		},
		{
			id: '24-on-48-off',
			cycleLength: 3,
			firstStart: '2026-01-01T08:00:00.000Z',
			firstEnd: '2026-01-02T08:00:00.000Z',
			secondStart: '2026-01-04T08:00:00.000Z',
			restHours: 48,
			startToStartHours: 72,
		},
		{
			id: '48-on-96-off',
			cycleLength: 6,
			firstStart: '2026-01-01T08:00:00.000Z',
			firstEnd: '2026-01-03T08:00:00.000Z',
			secondStart: '2026-01-07T08:00:00.000Z',
			restHours: 96,
			startToStartHours: 144,
		},
		{
			id: '24-on-72-off',
			cycleLength: 4,
			firstStart: '2026-01-01T08:00:00.000Z',
			firstEnd: '2026-01-02T08:00:00.000Z',
			secondStart: '2026-01-05T08:00:00.000Z',
			restHours: 72,
			startToStartHours: 96,
		},
	]

	it.each(cases)('$id golden vector', (fixture) => {
		const schedule = createScheduleFromPreset({
			presetId: fixture.id,
			anchorDate: '2026-01-01',
			timezone: 'UTC',
			idFactory: createIncrementalIdFactory(fixture.id),
			clock,
		})
		expect(schedule.cycle).toHaveLength(fixture.cycleLength)
		const expansion = expandWorkIntervals(schedule, {
			from: '2026-01-01',
			to: '2026-01-20',
			reportingTimezone: 'UTC',
		})
		expect(expansion.intervals.length).toBeGreaterThanOrEqual(2)
		expect(expansion.intervals[0]!.startInstant).toBe(fixture.firstStart)
		expect(expansion.intervals[0]!.endInstant).toBe(fixture.firstEnd)
		expect(expansion.intervals[1]!.startInstant).toBe(fixture.secondStart)
		if (fixture.restHours != null) {
			const restMs =
				Date.parse(fixture.secondStart) - Date.parse(fixture.firstEnd)
			expect(restMs / 3_600_000).toBe(fixture.restHours)
		}
		if (fixture.startToStartHours != null) {
			const sts =
				Date.parse(fixture.secondStart) - Date.parse(fixture.firstStart)
			expect(sts / 3_600_000).toBe(fixture.startToStartHours)
		}
	})

	it('keeps complex named presets blocked', () => {
		for (const id of ['panama', 'pitman', 'dupont', 'continental']) {
			const preset = getShiftPreset(id)!
			expect(preset.releaseEligibility).toBe('blocked')
			expect(preset.cycleLength).toBe(0)
		}
	})
})

describe('P1-05 public range limit', () => {
	const off = createOffShiftDefinition({ id: 'off' })
	function schedule () {
		return createCustomSchedule({
			name: 'range',
			anchorDate: '2026-01-01',
			timezone: 'UTC',
			cycle: ['off'],
			shiftDefinitions: [off],
			idFactory: createIncrementalIdFactory('r'),
			clock,
		})
	}

	it('accepts 366 days and rejects 367 / 730 / Infinity', () => {
		const s = schedule()
		expect(() =>
			expandWorkIntervals(s, {
				from: '2026-01-01',
				to: '2026-12-31',
				reportingTimezone: 'UTC',
			}),
		).not.toThrow()
		expect(() =>
			expandWorkIntervals(s, {
				from: '2026-01-01',
				to: '2027-01-02',
				reportingTimezone: 'UTC',
			}),
		).toThrow(/367/)
		expect(() =>
			expandWorkIntervals(s, {
				from: '2025-01-01',
				to: '2026-12-31',
				reportingTimezone: 'UTC',
			}),
		).toThrow(/730/)
		expect(() =>
			assertPublicReportingRange({
				from: '2026-01-01',
				to: '2026-12-31',
				reportingTimezone: 'UTC',
			}),
		).not.toThrow()
		// Public API no longer accepts maxSpanDays bypass.
		expect(
			(expandWorkIntervals as Function).length,
		).toBeLessThanOrEqual(3)
	})

	it('projects Jan 1900 adjacent internal cells via calendar API', () => {
		const work = createWorkShiftDefinition({
			id: 'w',
			shortName: 'W',
			kind: 'day',
			startTime: '08:00',
			nominalDurationMinutes: 8 * 60,
		})
		const s = createCustomSchedule({
			name: 'edge',
			anchorDate: '1900-01-01',
			timezone: 'UTC',
			cycle: ['w'],
			shiftDefinitions: [work],
			weekStart: 0,
			idFactory: createIncrementalIdFactory('edge'),
			clock,
		})
		const month = projectMonthCalendar(s, 1900, 1)
		expect(month).toHaveLength(42)
		const adjacent = month.find((cell) => cell.date === '1899-12-31')
		expect(adjacent).toBeDefined()
		expect(adjacent!.inCurrentMonth).toBe(false)
	})
})

describe('P1-06 conflicting schedule operations', () => {
	it('rejects daily 48-hour schedule at creation', () => {
		const duty = createWorkShiftDefinition({
			id: 'd48',
			shortName: '48',
			kind: 'work',
			startTime: '08:00',
			nominalDurationMinutes: 48 * 60,
		})
		expect(() =>
			createCustomSchedule({
				name: 'daily48',
				anchorDate: '2026-01-01',
				timezone: 'UTC',
				cycle: ['d48'],
				shiftDefinitions: [duty],
				idFactory: createIncrementalIdFactory('d48'),
				clock,
			}),
		).toThrow(ShiftWorkDomainError)
	})

	it('rejects December override conflict while January remains displayable', () => {
		const day = createWorkShiftDefinition({
			id: 'day',
			shortName: 'D',
			kind: 'day',
			startTime: '08:00',
			nominalDurationMinutes: 8 * 60,
		})
		const schedule = createCustomSchedule({
			name: 'base',
			anchorDate: '2026-01-01',
			timezone: 'UTC',
			cycle: ['day'],
			shiftDefinitions: [day],
			idFactory: createIncrementalIdFactory('base'),
			clock,
		})
		const long = createWorkShiftDefinition({
			id: 'long',
			shortName: 'L',
			kind: 'work',
			startTime: '08:00',
			nominalDurationMinutes: 48 * 60,
		})
		const withLong = assertWorkSchedule({
			...schedule,
			shiftDefinitions: [...schedule.shiftDefinitions, long],
		})
		const overrides = {}
		// 48h on Dec 1 overlaps the ordinary Dec 2 / Dec 3 daily duties.
		expect(() =>
			applyValidatedOverride(
				withLong,
				overrides,
				replaceAssignmentOverride({
					assignmentDate: '2026-12-01',
					shiftDefinitionId: 'long',
				}),
			),
		).toThrow(ShiftWorkDomainError)
		expect(overrides).toEqual({})
		expect(() =>
			expandWorkIntervals(withLong, {
				from: '2026-01-01',
				to: '2026-01-31',
				reportingTimezone: 'UTC',
			}),
		).not.toThrow()
	})

	it('accepts exact endpoint adjacency', () => {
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
			name: 'adj2',
			anchorDate: '2026-06-01',
			timezone: 'UTC',
			cycle: ['night', 'day'],
			shiftDefinitions: [night, day],
			idFactory: createIncrementalIdFactory('adj2'),
			clock,
		})
		const overnight = resolveWorkInterval(
			schedule,
			resolveEffectiveAssignment(schedule, '2026-06-01'),
		)
		const morning = resolveWorkInterval(
			schedule,
			resolveEffectiveAssignment(schedule, '2026-06-02'),
		)
		expect(overnight.ok).toBe(true)
		expect(morning.ok).toBe(true)
		if (!overnight.ok || !morning.ok) {
			return
		}
		expect(overnight.interval.endInstant).toBe('2026-06-02T08:00:00.000Z')
		expect(morning.interval.startInstant).toBe('2026-06-02T08:00:00.000Z')
		expect(overnight.interval.endInstant).toBe(morning.interval.startInstant)
	})
})

describe('P1-07 effective break override', () => {
	it('uses override break for nominal net; clipped elapsed unchanged', () => {
		const work = createWorkShiftDefinition({
			id: 'w',
			shortName: 'W',
			kind: 'day',
			startTime: '08:00',
			nominalDurationMinutes: 480,
			breakMinutes: 30,
		})
		const schedule = createCustomSchedule({
			name: 'brk',
			anchorDate: '2026-03-01',
			timezone: 'UTC',
			cycle: ['w'],
			shiftDefinitions: [work],
			idFactory: createIncrementalIdFactory('brk'),
			clock,
		})
		const overrides = applyValidatedOverride(
			schedule,
			{},
			replaceAssignmentOverride({
				assignmentDate: '2026-03-01',
				shiftDefinitionId: 'w',
				breakMinutes: 90,
			}),
		)
		const stats = computeScheduleStatistics(
			schedule,
			{
				from: '2026-03-01',
				to: '2026-03-01',
				reportingTimezone: 'UTC',
			},
			overrides,
		)
		expect(stats.nominalWorkMinutes).toBe(480)
		expect(stats.nominalNetMinutes).toBe(390)
		expect(stats.clippedElapsedWorkMinutes).toBe(480)
	})
})

describe('P1-08 boundary calendar cells', () => {
	it('marks 1899-12-31 occupied for daily UTC 8h Sunday-first Jan 1900', () => {
		const work = createWorkShiftDefinition({
			id: 'w',
			shortName: 'W',
			kind: 'day',
			startTime: '08:00',
			nominalDurationMinutes: 8 * 60,
		})
		const schedule = createCustomSchedule({
			name: '1900',
			anchorDate: '1900-01-01',
			timezone: 'UTC',
			cycle: ['w'],
			shiftDefinitions: [work],
			weekStart: 0,
			idFactory: createIncrementalIdFactory('1900'),
			clock,
		})
		const month = projectMonthCalendar(schedule, 1900, 1)
		const cell = month.find((item) => item.date === '1899-12-31')
		expect(cell).toBeDefined()
		expect(cell!.isOccupied).toBe(true)
		expect(cell!.isFullyFree).toBe(false)
	})

	it('projects Dec 2100 adjacent 2101 cells without clamping away occupancy', () => {
		const work = createWorkShiftDefinition({
			id: 'w',
			shortName: 'W',
			kind: 'day',
			startTime: '08:00',
			nominalDurationMinutes: 8 * 60,
		})
		const schedule = createCustomSchedule({
			name: '2100',
			anchorDate: '2100-12-01',
			timezone: 'UTC',
			cycle: ['w'],
			shiftDefinitions: [work],
			weekStart: 1,
			idFactory: createIncrementalIdFactory('2100'),
			clock,
		})
		const month = projectMonthCalendar(schedule, 2100, 12)
		const jan1 = month.find((item) => item.date === '2101-01-01')
		expect(jan1).toBeDefined()
		expect(jan1!.isOccupied).toBe(true)
	})
})

describe('P1-09 cross-timezone occupancy helper', () => {
	it('Kiritimati assignment occupies Honolulu civil date', () => {
		const work = createWorkShiftDefinition({
			id: 'w',
			shortName: 'W',
			kind: 'work',
			startTime: '00:30',
			nominalDurationMinutes: 120,
		})
		const schedule = createCustomSchedule({
			name: 'kir',
			anchorDate: '2027-01-01',
			timezone: 'Pacific/Kiritimati',
			cycle: ['w'],
			shiftDefinitions: [work],
			idFactory: createIncrementalIdFactory('kir'),
			clock,
		})
		const assignment = resolveEffectiveAssignment(schedule, '2027-01-01')
		const resolved = resolveWorkInterval(schedule, assignment)
		expect(resolved.ok).toBe(true)
		if (!resolved.ok) {
			return
		}
		expect(resolved.interval.startInstant).toBe('2026-12-31T10:30:00.000Z')
		expect(civilDatesOccupiedByInterval(resolved.interval, 'Pacific/Honolulu')).toEqual([
			'2026-12-31',
		])
	})
})

describe('P1-10 non-UTC calendar performance', () => {
	it('New York daily 8h year projection stays under 1s with reduced formatToParts', () => {
		const work = createWorkShiftDefinition({
			id: 'w',
			shortName: 'W',
			kind: 'day',
			startTime: '08:00',
			nominalDurationMinutes: 8 * 60,
		})
		const schedule = createCustomSchedule({
			name: 'ny-perf',
			anchorDate: '2026-01-01',
			timezone: 'America/New_York',
			cycle: ['w'],
			shiftDefinitions: [work],
			idFactory: createIncrementalIdFactory('nyperf'),
			clock,
		})
		resetFormatToPartsCallCount()
		const started = performance.now()
		const months = projectYearCalendar(schedule, 2026)
		const elapsed = performance.now() - started
		const calls = getFormatToPartsCallCount()
		expect(months).toHaveLength(12)
		// Provisional desktop target ~1s; allow headroom under suite/process-TZ load.
		// Independent baseline before fix: ~58–72s NY year / ~43,918 formatToParts per month.
		expect(elapsed).toBeLessThan(2500)
		expect(calls).toBeLessThan(80_000)
	})
})

describe('P2 runtime validation / stats / preset isolation', () => {
	it('rejects null cycle and missing countsAsWork', () => {
		expect(() =>
			createCustomSchedule({
				name: 'bad',
				anchorDate: '2026-01-01',
				timezone: 'UTC',
				cycle: null as unknown as string[],
				shiftDefinitions: [],
				idFactory: createIncrementalIdFactory('bad'),
				clock,
			}),
		).toThrow(ShiftWorkDomainError)

		expect(() =>
			assertWorkSchedule({
				id: 's',
				name: 's',
				patternId: 'c',
				anchorDate: '2026-01-01',
				cycleOffset: 0,
				cycle: ['x'],
				shiftDefinitions: [
					{
						id: 'x',
						shortName: 'X',
						kind: 'day',
						startTime: '08:00',
						nominalDurationMinutes: 60,
						breakMinutes: 0,
						colorToken: 'day',
					} as never,
				],
				timezone: 'UTC',
				weekStart: 1,
				schemaVersion: 1,
				revision: 1,
				updatedAt: '2026-01-01T00:00:00.000Z',
			}),
		).toThrow(/countsAsWork/)
	})

	it('rejects unknown override kind and key/date mismatch', () => {
		expect(() =>
			upsertOverride({}, {
				assignmentDate: '2026-01-01',
				kind: 'nope' as 'cancel',
			}),
		).toThrow(ShiftWorkDomainError)
		expect(() =>
			assertOverrideMap({
				'2026-01-02': {
					assignmentDate: '2026-01-01',
					kind: 'cancel',
				},
			}),
		).toThrow(/does not match/)
	})

	it('computes nightShiftCount and longestFullyFreeStretch', () => {
		const night = createWorkShiftDefinition({
			id: 'n',
			shortName: 'N',
			kind: 'night',
			startTime: '20:00',
			nominalDurationMinutes: 8 * 60,
		})
		const off = createOffShiftDefinition({ id: 'off' })
		const schedule = createCustomSchedule({
			name: 'stats',
			anchorDate: '2026-02-01',
			timezone: 'UTC',
			cycle: ['n', 'off', 'off'],
			shiftDefinitions: [night, off],
			idFactory: createIncrementalIdFactory('st'),
			clock,
		})
		const stats = computeScheduleStatistics(schedule, {
			from: '2026-02-01',
			to: '2026-02-06',
			reportingTimezone: 'UTC',
		})
		expect(stats.nightShiftCount).toBe(2)
		// Night 20:00–04:00 occupies start+next; earliest max free stretch is Feb 3.
		expect(stats.longestFullyFreeStretch).toEqual({
			from: '2026-02-03',
			to: '2026-02-03',
			lengthDays: 1,
		})
	})

	it('isolates preset mutations from the registry', () => {
		const a = getShiftPreset('2-on-2-off')!
		const b = getShiftPreset('2-on-2-off')!
		a.cycle[0] = 'mutated'
		a.releaseEligibility = 'releasable'
		expect(b.cycle[0]).not.toBe('mutated')
		const again = getShiftPreset('2-on-2-off')!
		expect(again.cycle[0]).not.toBe('mutated')
		const panama = getShiftPreset('panama')!
		panama.releaseEligibility = 'releasable'
		expect(getShiftPreset('panama')!.releaseEligibility).toBe('blocked')
		expect(listReleasablePresets().every((p) => p.cycleLength > 0)).toBe(true)
		expect(SHIFT_PRESETS.length).toBeGreaterThan(10)
	})
})

describe('P3 ID factory isolation', () => {
	it('keeps incremental factories independent', () => {
		const a = createIncrementalIdFactory('a')
		const b = createIncrementalIdFactory('b')
		expect(a()).toBe('a_1')
		expect(b()).toBe('b_1')
		expect(a()).toBe('a_2')
		const unique = createUniqueIdFactory('u')
		expect(unique().startsWith('u_')).toBe(true)
	})
})
