/**
 * Phase 2A UI schedule configuration helpers.
 *
 * Keeps React components free of cycle/date arithmetic by delegating to the
 * domain factory while mapping form controls onto verified presets or an
 * explicit custom configuration.
 */

import {
	createCustomSchedule,
	createIncrementalIdFactory,
	createOffShiftDefinition,
	createScheduleFromPreset,
	createWorkShiftDefinition,
	listReleasablePresets,
	ShiftWorkDomainError,
	type WorkSchedule,
} from '@/lib/shift-work/domain'

export type ShiftCalendarConfig = {
	presetId: string
	anchorDate: string
	cycleOffset: number
	startTime: string
	durationHours: number
	timezone: string
	/**
	 * Calendar week start (0 = Sunday, 1 = Monday).
	 * Display preference only — does not change assignment math.
	 */
	weekStart?: 0 | 1
}

/** Nominal hours implied by a releasable preset id. */
export function presetDefaultDurationHours (presetId: string): number {
	if (presetId.startsWith('24-')) return 24
	if (presetId.startsWith('48-')) return 48
	return 12
}

/**
 * True when controls left the named preset's defining start/duration defaults.
 * Custom cycle editing belongs to Phase 2B — here we only flag duration/start.
 */
export function isCustomizedPresetConfig (config: ShiftCalendarConfig): boolean {
	return (
		config.durationHours !== presetDefaultDurationHours(config.presetId) ||
		config.startTime !== '08:00'
	)
}

/**
 * Build a validated WorkSchedule from calendar UI controls.
 * Throws ShiftWorkDomainError on invalid configuration.
 */
export function buildScheduleFromUiConfig (
	config: ShiftCalendarConfig,
	clock: () => Date = () => new Date(),
): WorkSchedule {
	const ids = createIncrementalIdFactory('ui')

	if (!isCustomizedPresetConfig(config)) {
		return createScheduleFromPreset({
			presetId: config.presetId,
			anchorDate: config.anchorDate,
			timezone: config.timezone,
			cycleOffset: config.cycleOffset,
			weekStart: config.weekStart,
			idFactory: ids,
			clock,
			name: config.presetId,
		})
	}

	const preset = listReleasablePresets().find(
		(item) => item.id === config.presetId,
	)
	if (!preset) {
		throw new ShiftWorkDomainError('INVALID_SCHEDULE', 'Unknown preset')
	}

	const workId = 'work'
	const off = createOffShiftDefinition({ id: 'off', shortName: 'Off' })
	const work = createWorkShiftDefinition({
		id: workId,
		shortName: 'W',
		kind: 'work',
		startTime: config.startTime,
		nominalDurationMinutes: Math.round(config.durationHours * 60),
	})

	// Preserve on/off counts from the named pattern without inventing new slots.
	const onCount = preset.cycle.filter((slot) => {
		const def = preset.shiftDefinitions.find((item) => item.id === slot)
		return def?.countsAsWork
	}).length
	const offCount = preset.cycleLength - onCount
	const rebuilt = [
		...Array.from({ length: onCount }, () => workId),
		...Array.from({ length: offCount }, () => 'off'),
	]

	return createCustomSchedule({
		name: `custom:${config.presetId}`,
		anchorDate: config.anchorDate,
		timezone: config.timezone,
		cycleOffset: config.cycleOffset,
		weekStart: config.weekStart,
		cycle: rebuilt,
		shiftDefinitions: [work, off],
		idFactory: ids,
		clock,
		patternId: `custom:${config.presetId}`,
	})
}
