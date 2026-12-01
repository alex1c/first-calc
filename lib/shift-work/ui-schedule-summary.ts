/**
 * Effective schedule summaries for calendar "More settings" (Phase 4C.1).
 *
 * Custom / nurse-template drafts must not surface stale preset start/duration
 * fields from ShiftCalendarConfig when those controls are disabled.
 */

import type { AssignmentOverrideMap } from '@/lib/shift-work/domain'
import {
	buildFifoTemplateDraft,
	isFifoTemplateId,
	type FifoTemplateId,
} from '@/lib/shift-work/fifo'
import {
	buildNurseTemplateDraft,
	isNurseTemplateId,
	type NurseTemplateId,
} from '@/lib/shift-work/nurse'
import type { CustomCycleDraft, CycleSlotDraft } from '@/lib/shift-work/ui-custom-cycle'

export type ScheduleSummaryParts = {
	/** Compact one-line summary for the advanced <details> closed state. */
	text: string
	/** True when work slots do not share one start time and duration. */
	isMixed: boolean
}

/**
 * Effective start/duration shown in Advanced settings when a custom draft is
 * active. Never surfaces stale preset config fields.
 */
export type EffectiveAdvancedScheduleFields = {
	/** Single start time when uniform; null when mixed or off-only. */
	startTime: string | null
	/** Single duration hours when uniform; null when mixed or off-only. */
	durationHours: number | null
	isMixed: boolean
	/** Short label for disabled inputs / read-only display. */
	displayStart: string
	displayDuration: string
}

function workSlots (draft: CustomCycleDraft): CycleSlotDraft[] {
	return draft.slots.filter((slot) => slot.kind !== 'off')
}

/**
 * Compare cycle content ignoring React uiIds so pristine template drafts match
 * freshly built packs.
 */
export function areCycleDraftsEquivalent (
	a: CustomCycleDraft,
	b: CustomCycleDraft,
): boolean {
	if (a.slots.length !== b.slots.length) return false
	for (let i = 0; i < a.slots.length; i += 1) {
		const left = a.slots[i]!
		const right = b.slots[i]!
		if (
			left.kind !== right.kind ||
			left.startTime !== right.startTime ||
			left.durationHours !== right.durationHours ||
			left.breakMinutes !== right.breakMinutes ||
			left.shortName !== right.shortName ||
			left.name !== right.name ||
			left.colorToken !== right.colorToken
		) {
			return false
		}
	}
	return true
}

/** True when the draft still matches an untouched named nurse template. */
export function isPristineNurseTemplateDraft (
	draft: CustomCycleDraft | null | undefined,
	templateId: NurseTemplateId | null | undefined,
): boolean {
	if (!draft || !templateId) return false
	if (draft.sourceTemplateId !== templateId) return false
	return areCycleDraftsEquivalent(draft, buildNurseTemplateDraft(templateId))
}

/** True when the draft still matches an untouched named FIFO template. */
export function isPristineFifoTemplateDraft (
	draft: CustomCycleDraft | null | undefined,
	templateId: FifoTemplateId | null | undefined,
): boolean {
	if (!draft || !templateId) return false
	if (draft.sourceTemplateId !== templateId) return false
	return areCycleDraftsEquivalent(draft, buildFifoTemplateDraft(templateId))
}

/**
 * User changes that must not be discarded silently when switching templates
 * or civil spacing presets (Phase 4C.1 / 4D / Phase 5 persistence foreshadow).
 */
export function scheduleHasDiscardableUserChanges (input: {
	draft: CustomCycleDraft | null
	activeNurseTemplateId?: NurseTemplateId | null
	activeFifoTemplateId?: FifoTemplateId | null
	overrides: AssignmentOverrideMap
}): boolean {
	if (Object.keys(input.overrides).length > 0) return true
	if (!input.draft) return false
	if (
		input.activeNurseTemplateId &&
		isPristineNurseTemplateDraft(input.draft, input.activeNurseTemplateId)
	) {
		return false
	}
	if (
		input.activeFifoTemplateId &&
		isPristineFifoTemplateDraft(input.draft, input.activeFifoTemplateId)
	) {
		return false
	}
	// Any custom draft that is not an untouched named template is user-owned.
	return true
}

export function resolveFifoTemplateId (
	value: string | null | undefined,
): FifoTemplateId | null {
	if (!value) return null
	return isFifoTemplateId(value) ? value : null
}

/**
 * Build a truthful closed-state summary for a custom cycle draft.
 */
export function summarizeCustomDraftSchedule (
	draft: CustomCycleDraft,
	options: { cycleOffset: number; timezone: string },
): ScheduleSummaryParts {
	const work = workSlots(draft)
	const cycle = draft.slots.length
	const offset = options.cycleOffset
	const timezone = options.timezone

	if (work.length === 0) {
		return {
			isMixed: false,
			text: `Off-only · ${cycle}-day cycle · offset ${offset} · ${timezone}`,
		}
	}

	const starts = new Set(work.map((slot) => slot.startTime))
	const hours = new Set(work.map((slot) => slot.durationHours))
	const kinds = Array.from(new Set(work.map((slot) => slot.kind)))

	if (starts.size === 1 && hours.size === 1) {
		const start = [...starts][0]!
		const hour = [...hours][0]!
		const siteCount = work.filter((slot) => slot.shortName === 'Site').length
		const homeCount = draft.slots.length - siteCount
		if (siteCount > 0 && homeCount >= 0 && siteCount === work.length) {
			return {
				isMixed: false,
				text: `${start} · ${hour}h/site · ${siteCount} site / ${homeCount} home · offset ${offset} · ${timezone}`,
			}
		}
		return {
			isMixed: false,
			text: `${start} · ${hour}h · ${cycle}-day cycle · offset ${offset} · ${timezone}`,
		}
	}

	const kindLabel = kinds.join('/')
	const hourLabel = [...hours]
		.sort((a, b) => a - b)
		.map((value) => `${value}h`)
		.join('/')
	return {
		isMixed: true,
		text: `Mixed ${kindLabel} (${hourLabel}) · ${cycle}-day cycle · offset ${offset} · ${timezone}`,
	}
}

/**
 * Prefer draft-backed summary when a custom pattern is active; otherwise use
 * the uniform preset start/duration fields.
 */
export function summarizeActiveSchedule (input: {
	draft: CustomCycleDraft | null
	startTime: string
	durationHours: number
	cycleOffset: number
	timezone: string
}): ScheduleSummaryParts {
	if (input.draft) {
		return summarizeCustomDraftSchedule(input.draft, {
			cycleOffset: input.cycleOffset,
			timezone: input.timezone,
		})
	}
	return {
		isMixed: false,
		text: `${input.startTime} · ${input.durationHours}h · offset ${input.cycleOffset} · ${input.timezone}`,
	}
}

/**
 * Resolve Advanced start/duration display for the active schedule.
 * Custom drafts never fall back to stale preset config values.
 */
export function resolveEffectiveAdvancedScheduleFields (input: {
	draft: CustomCycleDraft | null
	startTime: string
	durationHours: number
}): EffectiveAdvancedScheduleFields {
	if (!input.draft) {
		return {
			startTime: input.startTime,
			durationHours: input.durationHours,
			isMixed: false,
			displayStart: input.startTime,
			displayDuration: String(input.durationHours),
		}
	}

	const work = workSlots(input.draft)
	if (work.length === 0) {
		return {
			startTime: null,
			durationHours: null,
			isMixed: false,
			displayStart: '—',
			displayDuration: '—',
		}
	}

	const starts = new Set(work.map((slot) => slot.startTime))
	const hours = new Set(work.map((slot) => slot.durationHours))
	if (starts.size === 1 && hours.size === 1) {
		const start = [...starts][0]!
		const hour = [...hours][0]!
		return {
			startTime: start,
			durationHours: hour,
			isMixed: false,
			displayStart: start,
			displayDuration: String(hour),
		}
	}

	const startLabel = [...starts].sort().join(' / ')
	const hourLabel = [...hours]
		.sort((a, b) => a - b)
		.map((value) => `${value}h`)
		.join(' / ')
	return {
		startTime: null,
		durationHours: null,
		isMixed: true,
		displayStart: `Mixed (${startLabel})`,
		displayDuration: `Mixed (${hourLabel})`,
	}
}

export function resolveNurseTemplateId (
	value: string | null | undefined,
): NurseTemplateId | null {
	if (!value) return null
	return isNurseTemplateId(value) ? value : null
}
