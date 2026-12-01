/**
 * FIFO roster planning templates (Phase 4D).
 *
 * Templates are CustomCycleDraft packs — not silent catalog expansions
 * (Phase 4A O-4). Each on-site day is one configurable work interval
 * (default 12h) — never equated with 24 hours of continuous work (O-3).
 * Home / R&R slots are roster positions without modeled travel days.
 */

import {
	defaultOffSlot,
	defaultWorkSlot,
	type CustomCycleDraft,
	type CycleSlotDraft,
} from '@/lib/shift-work/ui-custom-cycle'

/** Stable FIFO template identifiers used by UI and tests. */
export type FifoTemplateId =
	| 'fifo-7-7'
	| 'fifo-14-14'
	| 'fifo-21-21'
	| 'fifo-28-28'
	| 'fifo-8-6'
	| 'fifo-14-7'

export type FifoTemplateDefinition = {
	id: FifoTemplateId
	label: string
	summary: string
	/** On-site roster days per cycle. */
	siteDays: number
	/** Home / R&R roster days per cycle. */
	homeDays: number
	/** Default nominal hours per on-site day (O-3). */
	hoursPerSiteDay: 12
	/** Default local start time for on-site work intervals. */
	defaultStartTime: '08:00'
	/**
	 * When true, the pack is an industry planning template not mirrored in
	 * the releasable catalog (8/6, 14/7).
	 */
	catalogMirrored: boolean
}

/**
 * Optional catalog presets users may open from advanced settings.
 * These remain the verified public pattern pages — templates do not replace them.
 */
export const FIFO_CATALOG_PRESET_IDS = [
	'7-on-7-off',
	'14-on-14-off',
	'21-on-21-off',
	'28-on-28-off',
] as const

export type FifoCatalogPresetId = (typeof FIFO_CATALOG_PRESET_IDS)[number]

/** Default FIFO calendar template (14/14 swing). */
export const FIFO_DEFAULT_TEMPLATE_ID: FifoTemplateId = 'fifo-14-14'

/**
 * Ordered FIFO roster pack for hub SSR and the interactive picker.
 * Definitions are personal planning examples — employers vary.
 */
export const FIFO_TEMPLATES: readonly FifoTemplateDefinition[] = Object.freeze([
	{
		id: 'fifo-7-7',
		label: '7 on / 7 off (1:1)',
		summary:
			'One-week on-site swing then one-week home swing (weeks on / weeks off). Each on-site roster day is a 12-hour planning shift by default — not 24-hour continuous work.',
		siteDays: 7,
		homeDays: 7,
		hoursPerSiteDay: 12,
		defaultStartTime: '08:00',
		catalogMirrored: true,
	},
	{
		id: 'fifo-14-14',
		label: '14 on / 14 off (2:2)',
		summary:
			'Two-week on-site swing then two-week home swing. Common even-time Australian FIFO roster length for personal planning.',
		siteDays: 14,
		homeDays: 14,
		hoursPerSiteDay: 12,
		defaultStartTime: '08:00',
		catalogMirrored: true,
	},
	{
		id: 'fifo-21-21',
		label: '21 on / 21 off (3:3)',
		summary:
			'Three-week on-site swing then three-week home swing for longer fly-in fly-out roster cycles.',
		siteDays: 21,
		homeDays: 21,
		hoursPerSiteDay: 12,
		defaultStartTime: '08:00',
		catalogMirrored: true,
	},
	{
		id: 'fifo-28-28',
		label: '28 on / 28 off (4:4)',
		summary:
			'Four-week on-site swing then four-week home swing for extended even-time roster cycles.',
		siteDays: 28,
		homeDays: 28,
		hoursPerSiteDay: 12,
		defaultStartTime: '08:00',
		catalogMirrored: true,
	},
	{
		id: 'fifo-8-6',
		label: '8 on / 6 off',
		summary:
			'Eight-day on-site swing then six-day home swing. Editable industry planning template — not a verified catalog preset and not a national standard.',
		siteDays: 8,
		homeDays: 6,
		hoursPerSiteDay: 12,
		defaultStartTime: '08:00',
		catalogMirrored: false,
	},
	{
		id: 'fifo-14-7',
		label: '14 on / 7 off (2:1)',
		summary:
			'Fourteen-day on-site swing then seven-day home swing. Editable 2:1 planning template — employer travel and award rules vary; not a verified catalog preset.',
		siteDays: 14,
		homeDays: 7,
		hoursPerSiteDay: 12,
		defaultStartTime: '08:00',
		catalogMirrored: false,
	},
])

function siteSlot (startTime: string, hours: number): CycleSlotDraft {
	return {
		...defaultWorkSlot('day'),
		kind: 'day',
		shortName: 'Site',
		name: 'On-site day',
		startTime,
		durationHours: hours,
		breakMinutes: 0,
		colorToken: 'site',
	}
}

function homeSlot (): CycleSlotDraft {
	return {
		...defaultOffSlot(),
		shortName: 'Home',
		name: 'Home / R&R',
		colorToken: 'home',
	}
}

function buildBlock (
	siteDays: number,
	homeDays: number,
	startTime: string,
	hours: number,
): CycleSlotDraft[] {
	return [
		...Array.from({ length: siteDays }, () => siteSlot(startTime, hours)),
		...Array.from({ length: homeDays }, () => homeSlot()),
	]
}

/**
 * Build a cloneable CustomCycleDraft for a FIFO roster template.
 * Fresh uiIds on every call so React list keys stay unique after re-apply.
 */
export function buildFifoTemplateDraft (
	templateId: FifoTemplateId,
): CustomCycleDraft {
	const meta = getFifoTemplate(templateId)
	return {
		slots: buildBlock(
			meta.siteDays,
			meta.homeDays,
			meta.defaultStartTime,
			meta.hoursPerSiteDay,
		),
		sourceTemplateId: templateId,
	}
}

export function getFifoTemplate (
	templateId: FifoTemplateId,
): FifoTemplateDefinition {
	const found = FIFO_TEMPLATES.find((item) => item.id === templateId)
	if (!found) {
		throw new Error(`Unknown FIFO template: ${templateId}`)
	}
	return found
}

export function isFifoTemplateId (value: string): value is FifoTemplateId {
	return FIFO_TEMPLATES.some((item) => item.id === value)
}

export function listFifoTemplateIds (): FifoTemplateId[] {
	return FIFO_TEMPLATES.map((item) => item.id)
}
