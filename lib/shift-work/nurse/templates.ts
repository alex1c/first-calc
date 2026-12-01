/**
 * Nurse planning templates (Phase 4C).
 *
 * Templates are CustomCycleDraft packs — not releasable catalog presets
 * (Phase 4A O-5). They illustrate common 8h/12h day·evening·night styles for
 * personal planning. They are not employer rosters, national standards, or
 * Working Time compliance checkers.
 */

import {
	defaultOffSlot,
	defaultWorkSlot,
	type CustomCycleDraft,
	type CycleSlotDraft,
	type CycleSlotKind,
} from '@/lib/shift-work/ui-custom-cycle'

/** Stable nurse template identifiers used by UI and tests. */
export type NurseTemplateId =
	| 'fixed-12h-day-3-3'
	| 'fixed-12h-night-3-3'
	| 'fixed-8h-day-5-2'
	| 'fixed-8h-evening-5-2'
	| 'fixed-8h-night-5-2'
	| 'rotating-8h-den'
	| 'rotating-12h-day-night'

export type NurseTemplateDefinition = {
	id: NurseTemplateId
	/** Short English label for SSR tables and compact controls. */
	label: string
	/** One-line planning description (not a compliance claim). */
	summary: string
	/** Whether any work slot crosses midnight under the template defaults. */
	includesOvernight: boolean
	/** Fixed single-kind vs rotating multi-kind cycle. */
	rotation: 'fixed' | 'rotating'
	/** Nominal hours on each work slot. */
	hoursPerShift: 8 | 12
	/** Primary kinds present in the cycle. */
	kinds: readonly Exclude<CycleSlotKind, 'off' | 'work' | 'custom'>[]
}

/**
 * Civil on/off spacing presets nurses may still open as generic block
 * examples. These catalog presets use daytime `kind: 'day'` only.
 */
export const NURSE_SPACING_PRESET_IDS = [
	'2-on-2-off',
	'3-on-3-off',
	'4-on-4-off',
	'5-on-2-off',
] as const

export type NurseSpacingPresetId = (typeof NURSE_SPACING_PRESET_IDS)[number]

/** Default nurse calendar template (fixed long days). */
export const NURSE_DEFAULT_TEMPLATE_ID: NurseTemplateId = 'fixed-12h-day-3-3'

/**
 * Ordered template catalog for hub SSR and the interactive picker.
 * Definitions are planning examples only — start times vary by ward.
 */
export const NURSE_TEMPLATES: readonly NurseTemplateDefinition[] = Object.freeze([
	{
		id: 'fixed-12h-day-3-3',
		label: 'Fixed 12h days (3 on / 3 off)',
		summary:
			'Three consecutive 12-hour day shifts starting 07:00, then three off days.',
		includesOvernight: false,
		rotation: 'fixed',
		hoursPerShift: 12,
		kinds: ['day'],
	},
	{
		id: 'fixed-12h-night-3-3',
		label: 'Fixed 12h nights (3 on / 3 off)',
		summary:
			'Three consecutive 12-hour night shifts starting 19:00 (overnight carry), then three off days.',
		includesOvernight: true,
		rotation: 'fixed',
		hoursPerShift: 12,
		kinds: ['night'],
	},
	{
		id: 'fixed-8h-day-5-2',
		label: 'Fixed 8h days (5 on / 2 off)',
		summary:
			'Five consecutive 8-hour day shifts starting 07:00, then two off days.',
		includesOvernight: false,
		rotation: 'fixed',
		hoursPerShift: 8,
		kinds: ['day'],
	},
	{
		id: 'fixed-8h-evening-5-2',
		label: 'Fixed 8h evenings (5 on / 2 off)',
		summary:
			'Five consecutive 8-hour evening shifts starting 15:00, then two off days.',
		includesOvernight: false,
		rotation: 'fixed',
		hoursPerShift: 8,
		kinds: ['evening'],
	},
	{
		id: 'fixed-8h-night-5-2',
		label: 'Fixed 8h nights (5 on / 2 off)',
		summary:
			'Five consecutive 8-hour night shifts starting 23:00 (overnight carry), then two off days.',
		includesOvernight: true,
		rotation: 'fixed',
		hoursPerShift: 8,
		kinds: ['night'],
	},
	{
		id: 'rotating-8h-den',
		label: 'Rotating 8h day → evening → night',
		summary:
			'Six-day example: day 07:00, evening 15:00, night 23:00, then three off days.',
		includesOvernight: true,
		rotation: 'rotating',
		hoursPerShift: 8,
		kinds: ['day', 'evening', 'night'],
	},
	{
		id: 'rotating-12h-day-night',
		label: 'Rotating 12h day / night blocks',
		summary:
			'Twelve-day example: three long days, three off, three long nights, three off.',
		includesOvernight: true,
		rotation: 'rotating',
		hoursPerShift: 12,
		kinds: ['day', 'night'],
	},
])

function workSlot (
	kind: Exclude<CycleSlotKind, 'off'>,
	patch: Partial<CycleSlotDraft>,
): CycleSlotDraft {
	return {
		...defaultWorkSlot(kind),
		...patch,
		kind,
		colorToken: patch.colorToken || kind,
	}
}

function offs (count: number): CycleSlotDraft[] {
	return Array.from({ length: count }, () => defaultOffSlot())
}

/**
 * Build a cloneable CustomCycleDraft for a nurse template.
 * Fresh uiIds on every call so React list keys stay unique after re-apply.
 */
export function buildNurseTemplateDraft (
	templateId: NurseTemplateId,
): CustomCycleDraft {
	let slots: CycleSlotDraft[]
	switch (templateId) {
		case 'fixed-12h-day-3-3':
			slots = [
				workSlot('day', {
					shortName: 'Day',
					name: 'Day 12h',
					startTime: '07:00',
					durationHours: 12,
				}),
				workSlot('day', {
					shortName: 'Day',
					name: 'Day 12h',
					startTime: '07:00',
					durationHours: 12,
				}),
				workSlot('day', {
					shortName: 'Day',
					name: 'Day 12h',
					startTime: '07:00',
					durationHours: 12,
				}),
				...offs(3),
			]
			break
		case 'fixed-12h-night-3-3':
			slots = [
				workSlot('night', {
					shortName: 'Night',
					name: 'Night 12h',
					startTime: '19:00',
					durationHours: 12,
				}),
				workSlot('night', {
					shortName: 'Night',
					name: 'Night 12h',
					startTime: '19:00',
					durationHours: 12,
				}),
				workSlot('night', {
					shortName: 'Night',
					name: 'Night 12h',
					startTime: '19:00',
					durationHours: 12,
				}),
				...offs(3),
			]
			break
		case 'fixed-8h-day-5-2':
			slots = [
				...Array.from({ length: 5 }, () =>
					workSlot('day', {
						shortName: 'Day',
						name: 'Day 8h',
						startTime: '07:00',
						durationHours: 8,
					}),
				),
				...offs(2),
			]
			break
		case 'fixed-8h-evening-5-2':
			slots = [
				...Array.from({ length: 5 }, () =>
					workSlot('evening', {
						shortName: 'Eve',
						name: 'Evening 8h',
						startTime: '15:00',
						durationHours: 8,
					}),
				),
				...offs(2),
			]
			break
		case 'fixed-8h-night-5-2':
			slots = [
				...Array.from({ length: 5 }, () =>
					workSlot('night', {
						shortName: 'Night',
						name: 'Night 8h',
						startTime: '23:00',
						durationHours: 8,
					}),
				),
				...offs(2),
			]
			break
		case 'rotating-8h-den':
			slots = [
				workSlot('day', {
					shortName: 'Day',
					name: 'Day 8h',
					startTime: '07:00',
					durationHours: 8,
				}),
				workSlot('evening', {
					shortName: 'Eve',
					name: 'Evening 8h',
					startTime: '15:00',
					durationHours: 8,
				}),
				workSlot('night', {
					shortName: 'Night',
					name: 'Night 8h',
					startTime: '23:00',
					durationHours: 8,
				}),
				...offs(3),
			]
			break
		case 'rotating-12h-day-night':
			slots = [
				...Array.from({ length: 3 }, () =>
					workSlot('day', {
						shortName: 'Day',
						name: 'Day 12h',
						startTime: '07:00',
						durationHours: 12,
					}),
				),
				...offs(3),
				...Array.from({ length: 3 }, () =>
					workSlot('night', {
						shortName: 'Night',
						name: 'Night 12h',
						startTime: '19:00',
						durationHours: 12,
					}),
				),
				...offs(3),
			]
			break
		default: {
			const _exhaustive: never = templateId
			throw new Error(`Unknown nurse template: ${_exhaustive}`)
		}
	}

	return {
		slots,
		sourceTemplateId: templateId,
	}
}

export function getNurseTemplate (
	templateId: NurseTemplateId,
): NurseTemplateDefinition {
	const found = NURSE_TEMPLATES.find((item) => item.id === templateId)
	if (!found) {
		throw new Error(`Unknown nurse template: ${templateId}`)
	}
	return found
}

export function isNurseTemplateId (value: string): value is NurseTemplateId {
	return NURSE_TEMPLATES.some((item) => item.id === value)
}

export function listNurseTemplateIds (): NurseTemplateId[] {
	return NURSE_TEMPLATES.map((item) => item.id)
}
