/**
 * Phase 6E — German first-wave page matrix.
 *
 * Selection is market-led (Schichtkalender / Wechselschicht / Pflege /
 * Feuerwehr), not a mechanical copy of the Brazilian matrix. Kontischicht and
 * other unverified continuous systems stay excluded from publication.
 */

import type { ShiftWorkPageId } from '@/lib/shift-work/seo/types'

/** Pages published in de for Phase 6E (18). */
export const DE_PHASE_6E_PAGE_IDS = [
	'SW-001',
	'SW-002',
	'SW-003',
	'SW-SCH-INDEX',
	'SW-METHODOLOGY',
	'SW-COMPARE-SCHEDULES',
	'SW-DAYS-OFF-TOGETHER',
	'SW-NU-HUB',
	'SW-NU-TOOL',
	'SW-FF-HUB',
	'SW-FF-TOOL',
	'SW-SCH-2-2',
	'SW-SCH-3-3',
	'SW-SCH-4-4',
	'SW-SCH-5-2',
	'SW-SCH-7-7',
	'SW-SCH-24-48',
	'SW-SCH-48-96',
] as const satisfies readonly ShiftWorkPageId[]

export type DePhase6ePageId = (typeof DE_PHASE_6E_PAGE_IDS)[number]

export function isDePhase6ePage (pageId: string): pageId is DePhase6ePageId {
	return (DE_PHASE_6E_PAGE_IDS as readonly string[]).includes(pageId)
}

/**
 * Implemented EN pages intentionally excluded from German wave 1.
 */
export const DE_PHASE_6E_EXCLUSIONS: readonly {
	pageId: ShiftWorkPageId
	reason: string
}[] = [
	{
		pageId: 'SW-FIFO-HUB',
		reason:
			'Australian FIFO vertical; DE research prioritizes Schichtkalender / Wechselschicht over FIFO',
	},
	{
		pageId: 'SW-FIFO-TOOL',
		reason: 'Same as FIFO hub — defer with AU vertical',
	},
	{
		pageId: 'SW-SCH-14-14',
		reason: 'Long even-time FIFO swing; not DE first-wave Schicht intent',
	},
	{
		pageId: 'SW-SCH-21-21',
		reason: 'Long even-time FIFO swing; defer with FIFO cluster',
	},
	{
		pageId: 'SW-SCH-28-28',
		reason: 'Long even-time FIFO swing; defer with FIFO cluster',
	},
	{
		pageId: 'SW-SCH-24-72',
		reason:
			'Lower DE first-wave priority vs 24/48 and 48/96 Feuerwehr examples',
	},
	{
		pageId: 'SW-TOOL-AM-I-WORKING',
		reason: 'Not implemented (candidate / deferred standalone)',
	},
	{
		pageId: 'SW-RESEARCH-HUB',
		reason: 'Not implemented (candidate)',
	},
]

/**
 * Justified localized public pathnames (no locale prefix).
 * App Router still serves English file segments; middleware rewrites map these.
 */
export const DE_LOCALE_ROUTES: Partial<Record<DePhase6ePageId, string>> = {
	'SW-001': '/shift-work',
	'SW-002': '/shift-work/schichtkalender',
	'SW-003': '/shift-work/schichtkalender-2027',
	'SW-SCH-INDEX': '/shift-work/schichtplaene',
	'SW-METHODOLOGY': '/shift-work/methodik',
	'SW-COMPARE-SCHEDULES': '/shift-work/schichtplaene-vergleichen',
	'SW-DAYS-OFF-TOGETHER':
		'/shift-work/werkzeuge/gemeinsame-freie-tage',
	'SW-NU-HUB': '/shift-work/pflege',
	'SW-NU-TOOL': '/shift-work/pflege/kalender',
	'SW-FF-HUB': '/shift-work/feuerwehr',
	'SW-FF-TOOL': '/shift-work/feuerwehr/kalender',
	'SW-SCH-2-2': '/shift-work/schichtplaene/2-on-2-off',
	'SW-SCH-3-3': '/shift-work/schichtplaene/3-on-3-off',
	'SW-SCH-4-4': '/shift-work/schichtplaene/4-on-4-off',
	'SW-SCH-5-2': '/shift-work/schichtplaene/5-on-2-off',
	'SW-SCH-7-7': '/shift-work/schichtplaene/7-on-7-off',
	'SW-SCH-24-48': '/shift-work/schichtplaene/24-48',
	'SW-SCH-48-96': '/shift-work/schichtplaene/48-96',
}

/** Map localized de pathname → English App Router pathname. */
export const DE_PATH_REWRITES: readonly {
	from: string
	to: string
}[] = [
	{ from: '/shift-work/schichtkalender', to: '/shift-work/calendar' },
	{
		from: '/shift-work/schichtkalender-2027',
		to: '/shift-work/calendar-2027',
	},
	{ from: '/shift-work/schichtplaene', to: '/shift-work/schedules' },
	{ from: '/shift-work/methodik', to: '/shift-work/methodology' },
	{
		from: '/shift-work/schichtplaene-vergleichen',
		to: '/shift-work/compare-schedules',
	},
	{
		from: '/shift-work/werkzeuge/gemeinsame-freie-tage',
		to: '/shift-work/tools/days-off-together',
	},
	{ from: '/shift-work/pflege', to: '/shift-work/nurse' },
	{ from: '/shift-work/pflege/kalender', to: '/shift-work/nurse/calendar' },
	{ from: '/shift-work/feuerwehr', to: '/shift-work/firefighter' },
	{
		from: '/shift-work/feuerwehr/kalender',
		to: '/shift-work/firefighter/calendar',
	},
	{
		from: '/shift-work/schichtplaene/2-on-2-off',
		to: '/shift-work/schedules/2-on-2-off',
	},
	{
		from: '/shift-work/schichtplaene/3-on-3-off',
		to: '/shift-work/schedules/3-on-3-off',
	},
	{
		from: '/shift-work/schichtplaene/4-on-4-off',
		to: '/shift-work/schedules/4-on-4-off',
	},
	{
		from: '/shift-work/schichtplaene/5-on-2-off',
		to: '/shift-work/schedules/5-on-2-off',
	},
	{
		from: '/shift-work/schichtplaene/7-on-7-off',
		to: '/shift-work/schedules/7-on-7-off',
	},
	{
		from: '/shift-work/schichtplaene/24-48',
		to: '/shift-work/schedules/24-48',
	},
	{
		from: '/shift-work/schichtplaene/48-96',
		to: '/shift-work/schedules/48-96',
	},
]
