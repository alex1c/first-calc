/**
 * Phase 2B custom cycle draft helpers.
 * Maps UI cycle slots onto createCustomSchedule without duplicating domain math.
 */

import {
	MAX_CYCLE_LENGTH,
	MIN_CYCLE_LENGTH,
	createCustomSchedule,
	createIncrementalIdFactory,
	createOffShiftDefinition,
	createWorkShiftDefinition,
	listReleasablePresets,
	ShiftWorkDomainError,
	type ShiftKind,
	type WorkSchedule,
} from '@/lib/shift-work/domain'

export type CycleSlotKind = Extract<
	ShiftKind,
	'off' | 'day' | 'evening' | 'night' | 'work' | 'custom'
>

/** Editable cycle position for the custom pattern editor. */
export type CycleSlotDraft = {
	/** Stable React list key — not the domain shift definition id. */
	uiId: string
	kind: CycleSlotKind
	shortName: string
	name: string
	startTime: string
	durationHours: number
	breakMinutes: number
	colorToken: string
}

export type CustomCycleDraft = {
	slots: CycleSlotDraft[]
	/** Preset the user started from, if any (for “customized from …” labeling). */
	basedOnPresetId?: string
	/**
	 * Optional profession / planning template id (Phase 4C nurse packs).
	 * Not a releasable catalog preset — used only for UI labeling.
	 */
	sourceTemplateId?: string
}

let slotSeq = 0

function nextUiId (): string {
	slotSeq += 1
	return `slot-${slotSeq}`
}

export function defaultWorkSlot (
	kind: Exclude<CycleSlotKind, 'off'> = 'day',
): CycleSlotDraft {
	const defaults: Record<Exclude<CycleSlotKind, 'off'>, Partial<CycleSlotDraft>> = {
		day: { shortName: 'Day', startTime: '08:00', durationHours: 12, colorToken: 'day' },
		evening: {
			shortName: 'Eve',
			startTime: '16:00',
			durationHours: 8,
			colorToken: 'evening',
		},
		night: {
			shortName: 'Night',
			startTime: '20:00',
			durationHours: 12,
			colorToken: 'night',
		},
		work: { shortName: 'Work', startTime: '08:00', durationHours: 12, colorToken: 'work' },
		custom: {
			shortName: 'Custom',
			startTime: '08:00',
			durationHours: 12,
			colorToken: 'custom',
		},
	}
	const base = defaults[kind]
	return {
		uiId: nextUiId(),
		kind,
		shortName: base.shortName || 'Work',
		name: base.shortName || 'Work',
		startTime: base.startTime || '08:00',
		durationHours: base.durationHours || 12,
		breakMinutes: 0,
		colorToken: base.colorToken || kind,
	}
}

export function defaultOffSlot (): CycleSlotDraft {
	return {
		uiId: nextUiId(),
		kind: 'off',
		shortName: 'Off',
		name: 'Off',
		startTime: '08:00',
		durationHours: 0,
		breakMinutes: 0,
		colorToken: 'off',
	}
}

/** Seed a custom draft from a releasable preset’s cycle positions. */
export function draftFromPreset (presetId: string): CustomCycleDraft {
	const preset = listReleasablePresets().find((item) => item.id === presetId)
	if (!preset) {
		throw new ShiftWorkDomainError('INVALID_SCHEDULE', 'Unknown preset')
	}
	const slots: CycleSlotDraft[] = preset.cycle.map((slotId) => {
		const def = preset.shiftDefinitions.find((item) => item.id === slotId)
		if (!def || !def.countsAsWork) {
			return defaultOffSlot()
		}
		const kind = (['day', 'evening', 'night', 'work', 'custom'] as const).includes(
			def.kind as Exclude<CycleSlotKind, 'off'>,
		)
			? (def.kind as Exclude<CycleSlotKind, 'off'>)
			: 'work'
		return {
			uiId: nextUiId(),
			kind,
			shortName: def.shortName,
			name: def.name || def.shortName,
			startTime: def.startTime || '08:00',
			durationHours: (def.nominalDurationMinutes || 720) / 60,
			breakMinutes: def.breakMinutes || 0,
			colorToken: def.colorToken || kind,
		}
	})
	return { slots, basedOnPresetId: presetId }
}

export function assertDraftCycleLength (length: number): void {
	if (
		!Number.isInteger(length) ||
		length < MIN_CYCLE_LENGTH ||
		length > MAX_CYCLE_LENGTH
	) {
		throw new ShiftWorkDomainError(
			'INVALID_CYCLE_LENGTH',
			`Cycle length must be ${MIN_CYCLE_LENGTH}…${MAX_CYCLE_LENGTH}`,
		)
	}
}

/**
 * Build a validated WorkSchedule from a custom cycle draft.
 * Each slot becomes its own shift definition id for straightforward editing.
 */
export function buildScheduleFromCustomDraft (input: {
	draft: CustomCycleDraft
	anchorDate: string
	timezone: string
	cycleOffset: number
	/** Calendar week start preference (display only). */
	weekStart?: 0 | 1
	clock?: () => Date
}): WorkSchedule {
	assertDraftCycleLength(input.draft.slots.length)
	const ids = createIncrementalIdFactory('custom')
	const off = createOffShiftDefinition({ id: 'off', shortName: 'Off' })
	const shiftDefinitions = [off]
	const cycle: string[] = []

	input.draft.slots.forEach((slot, index) => {
		if (slot.kind === 'off') {
			// Preserve labeled off positions (e.g. FIFO Home / R&R) instead of
			// collapsing every rest slot onto the shared anonymous Off definition.
			const shortName = (slot.shortName || 'Off').slice(0, 12) || 'Off'
			const colorToken = slot.colorToken || 'off'
			const isLabeledOff = shortName !== 'Off' || colorToken !== 'off'
			if (isLabeledOff) {
				const defId = `off-${index}`
				shiftDefinitions.push(
					createOffShiftDefinition({
						id: defId,
						shortName,
						colorToken,
					}),
				)
				cycle.push(defId)
			} else {
				cycle.push(off.id)
			}
			return
		}
		const defId = `work-${index}`
		const def = createWorkShiftDefinition({
			id: defId,
			shortName: slot.shortName.slice(0, 12) || 'W',
			name: slot.name || slot.shortName,
			kind: slot.kind,
			startTime: slot.startTime,
			nominalDurationMinutes: Math.round(slot.durationHours * 60),
			breakMinutes: Math.max(0, Math.round(slot.breakMinutes)),
			colorToken: slot.colorToken || slot.kind,
		})
		shiftDefinitions.push(def)
		cycle.push(defId)
	})

	const based = input.draft.basedOnPresetId
	return createCustomSchedule({
		name: based ? `custom:${based}` : 'custom',
		patternId: based ? `custom:${based}` : 'custom',
		anchorDate: input.anchorDate,
		timezone: input.timezone,
		cycleOffset: input.cycleOffset,
		weekStart: input.weekStart,
		cycle,
		shiftDefinitions,
		idFactory: ids,
		clock: input.clock || (() => new Date()),
	})
}

export function moveSlot (
	slots: CycleSlotDraft[],
	fromIndex: number,
	toIndex: number,
): CycleSlotDraft[] {
	if (
		fromIndex < 0 ||
		toIndex < 0 ||
		fromIndex >= slots.length ||
		toIndex >= slots.length ||
		fromIndex === toIndex
	) {
		return slots
	}
	const next = [...slots]
	const [item] = next.splice(fromIndex, 1)
	next.splice(toIndex, 0, item!)
	return next
}

export const CUSTOM_CYCLE_PAGE_SIZE = 12
