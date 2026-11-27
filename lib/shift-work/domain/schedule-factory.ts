/**
 * Deterministic schedule construction from presets / custom cycles.
 * IDs and timestamps come from injected factories — not Math.random/Date.now
 * inside calculation paths.
 *
 * Provenance: adapted from mobile schedule factory pattern @ b75d5cd… — ADAPT.
 */

import type { Clock, IdFactory } from './boundaries'
import { assertCycleLength } from './cycle'
import { assertPublicCivilDate } from './dates'
import { ShiftWorkDomainError } from './errors'
import { requireShiftPreset } from './presets/catalog'
import { assertWorkSchedule } from './schedule'
import { assertShiftDefinition } from './shift-definition'
import { assertTimeZone } from './timezone'
import { assertScheduleStructurallyValid } from './validate-schedule'
import type { ShiftDefinition, WorkSchedule } from './types'

export function createScheduleFromPreset (input: {
	presetId: string
	anchorDate: string
	timezone: string
	cycleOffset?: number
	crewLabel?: string
	name?: string
	weekStart?: 0 | 1
	idFactory: IdFactory
	clock: Clock
}): WorkSchedule {
	const preset = requireShiftPreset(input.presetId)
	if (
		preset.releaseEligibility !== 'releasable' ||
		preset.verificationStatus !== 'verified' ||
		preset.cycleLength <= 0
	) {
		throw new ShiftWorkDomainError(
			'INVALID_SCHEDULE',
			`Preset ${input.presetId} is not releasable/verified`,
		)
	}
	let cycleOffset = input.cycleOffset ?? 0
	if (input.crewLabel) {
		const mapped = preset.crewOffsetByLabel?.[input.crewLabel]
		if (mapped == null) {
			throw new ShiftWorkDomainError(
				'INVALID_CYCLE_OFFSET',
				`Unknown crew label ${input.crewLabel} for preset ${preset.id}`,
			)
		}
		cycleOffset = mapped
	}
	const now = input.clock().toISOString()
	const schedule = assertWorkSchedule({
		id: input.idFactory(),
		name: input.name ?? input.presetId,
		patternId: preset.id,
		anchorDate: assertPublicCivilDate(input.anchorDate),
		cycleOffset,
		cycle: [...preset.cycle],
		shiftDefinitions: preset.shiftDefinitions.map((item) =>
			assertShiftDefinition({ ...item }),
		),
		timezone: assertTimeZone(input.timezone),
		weekStart: input.weekStart ?? 1,
		schemaVersion: 1,
		revision: 1,
		updatedAt: now,
	})
	assertScheduleStructurallyValid(schedule)
	return schedule
}

export function createCustomSchedule (input: {
	name: string
	anchorDate: string
	timezone: string
	cycle: string[]
	shiftDefinitions: ShiftDefinition[]
	cycleOffset?: number
	weekStart?: 0 | 1
	patternId?: string
	idFactory: IdFactory
	clock: Clock
}): WorkSchedule {
	if (!Array.isArray(input.cycle) || !Array.isArray(input.shiftDefinitions)) {
		throw new ShiftWorkDomainError(
			'INVALID_SCHEDULE',
			'cycle and shiftDefinitions must be arrays',
		)
	}
	assertCycleLength(input.cycle.length)
	const now = input.clock().toISOString()
	const schedule = assertWorkSchedule({
		id: input.idFactory(),
		name: input.name,
		patternId: input.patternId ?? 'custom',
		anchorDate: assertPublicCivilDate(input.anchorDate),
		cycleOffset: input.cycleOffset ?? 0,
		cycle: [...input.cycle],
		shiftDefinitions: input.shiftDefinitions.map((item) =>
			assertShiftDefinition({ ...item }),
		),
		timezone: assertTimeZone(input.timezone),
		weekStart: input.weekStart ?? 1,
		schemaVersion: 1,
		revision: 1,
		updatedAt: now,
	})
	assertScheduleStructurallyValid(schedule)
	return schedule
}
