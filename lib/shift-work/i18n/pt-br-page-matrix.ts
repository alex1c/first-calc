/**
 * Phase 6D — Brazilian Portuguese first-wave page matrix.
 *
 * Page count is not a quota. Selection follows Phase 6A W1 priorities,
 * research emphasis on escala/plantão (not AU FIFO), and existing verified
 * presets only. Blocked BR national patterns (12x36, 6x1, local 5x2 framing)
 * stay excluded from publication.
 */

import type { ShiftWorkPageId } from '@/lib/shift-work/seo/types'

/** Pages published in pt-BR for Phase 6D (17). */
export const PT_BR_PHASE_6D_PAGE_IDS = [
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
] as const satisfies readonly ShiftWorkPageId[]

export type PtBrPhase6dPageId = (typeof PT_BR_PHASE_6D_PAGE_IDS)[number]

export function isPtBrPhase6dPage (pageId: string): pageId is PtBrPhase6dPageId {
	return (PT_BR_PHASE_6D_PAGE_IDS as readonly string[]).includes(pageId)
}

/**
 * Implemented EN pages intentionally excluded from pt-BR wave 1.
 * Reasons are governance/product — not missing translations alone.
 */
export const PT_BR_PHASE_6D_EXCLUSIONS: readonly {
	pageId: ShiftWorkPageId
	reason: string
}[] = [
	{
		pageId: 'SW-FIFO-HUB',
		reason:
			'Australian FIFO vertical; research ranks BR plantão/12x36 ahead of FIFO for first wave',
	},
	{
		pageId: 'SW-FIFO-TOOL',
		reason: 'Same as FIFO hub — defer with AU vertical',
	},
	{
		pageId: 'SW-SCH-14-14',
		reason: 'Long even-time swing tied to FIFO AU enrichment; not BR-first intent',
	},
	{
		pageId: 'SW-SCH-21-21',
		reason: 'Long even-time swing; defer with FIFO cluster',
	},
	{
		pageId: 'SW-SCH-28-28',
		reason: 'Long even-time swing; defer with FIFO cluster',
	},
	{
		pageId: 'SW-SCH-48-96',
		reason: 'US/EMS crew spacing; 24/48 covers plantão duty example for wave 1',
	},
	{
		pageId: 'SW-SCH-24-72',
		reason: 'Lower BR first-wave priority vs 24/48 plantão framing',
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
export const PT_BR_LOCALE_ROUTES: Partial<
	Record<PtBrPhase6dPageId, string>
> = {
	'SW-001': '/shift-work',
	'SW-002': '/shift-work/calendario',
	'SW-003': '/shift-work/calendario-2027',
	'SW-SCH-INDEX': '/shift-work/escalas',
	'SW-METHODOLOGY': '/shift-work/metodologia',
	'SW-COMPARE-SCHEDULES': '/shift-work/comparar-escalas',
	'SW-DAYS-OFF-TOGETHER': '/shift-work/ferramentas/folgas-em-comum',
	'SW-NU-HUB': '/shift-work/enfermagem',
	'SW-NU-TOOL': '/shift-work/enfermagem/calendario',
	'SW-FF-HUB': '/shift-work/bombeiros',
	'SW-FF-TOOL': '/shift-work/bombeiros/calendario',
	'SW-SCH-2-2': '/shift-work/escalas/2-on-2-off',
	'SW-SCH-3-3': '/shift-work/escalas/3-on-3-off',
	'SW-SCH-4-4': '/shift-work/escalas/4-on-4-off',
	'SW-SCH-5-2': '/shift-work/escalas/5-on-2-off',
	'SW-SCH-7-7': '/shift-work/escalas/7-on-7-off',
	'SW-SCH-24-48': '/shift-work/escalas/24-48',
}

/** Map localized pt-BR pathname → English App Router pathname. */
export const PT_BR_PATH_REWRITES: readonly {
	from: string
	to: string
}[] = [
	{ from: '/shift-work/calendario', to: '/shift-work/calendar' },
	{ from: '/shift-work/calendario-2027', to: '/shift-work/calendar-2027' },
	{ from: '/shift-work/escalas', to: '/shift-work/schedules' },
	{ from: '/shift-work/metodologia', to: '/shift-work/methodology' },
	{ from: '/shift-work/comparar-escalas', to: '/shift-work/compare-schedules' },
	{
		from: '/shift-work/ferramentas/folgas-em-comum',
		to: '/shift-work/tools/days-off-together',
	},
	{ from: '/shift-work/enfermagem', to: '/shift-work/nurse' },
	{ from: '/shift-work/enfermagem/calendario', to: '/shift-work/nurse/calendar' },
	{ from: '/shift-work/bombeiros', to: '/shift-work/firefighter' },
	{
		from: '/shift-work/bombeiros/calendario',
		to: '/shift-work/firefighter/calendar',
	},
	{ from: '/shift-work/escalas/2-on-2-off', to: '/shift-work/schedules/2-on-2-off' },
	{ from: '/shift-work/escalas/3-on-3-off', to: '/shift-work/schedules/3-on-3-off' },
	{ from: '/shift-work/escalas/4-on-4-off', to: '/shift-work/schedules/4-on-4-off' },
	{ from: '/shift-work/escalas/5-on-2-off', to: '/shift-work/schedules/5-on-2-off' },
	{ from: '/shift-work/escalas/7-on-7-off', to: '/shift-work/schedules/7-on-7-off' },
	{ from: '/shift-work/escalas/24-48', to: '/shift-work/schedules/24-48' },
]
