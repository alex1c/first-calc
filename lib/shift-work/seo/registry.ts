/**
 * Shift Work SEO page registry (Phase 3E.1).
 *
 * Single source of planning/release truth for Shift Work public pages.
 * Candidate records must not leak into sitemap, public nav, or indexable
 * metadata until releaseStatus and indexability gates pass.
 */

import { getShiftPreset } from '@/lib/shift-work/domain/presets/catalog'
import {
	isPtBrPhase6dPage,
	PT_BR_LOCALE_ROUTES,
	type PtBrPhase6dPageId,
} from '@/lib/shift-work/i18n/pt-br-page-matrix'
import {
	isDePhase6ePage,
	DE_LOCALE_ROUTES,
	type DePhase6ePageId,
} from '@/lib/shift-work/i18n/de-page-matrix'
import type { RoutingLocale } from '@/lib/i18n'
import type {
	ShiftWorkPageId,
	ShiftWorkReleaseStatus,
	ShiftWorkSeoPage,
} from './types'

const EN = ['en'] as const

/**
 * Whether a release status counts as a shipped public page (pre- or post-
 * indexing gate). Candidates stay excluded.
 */
export function isShiftWorkShippedReleaseStatus (
	status: ShiftWorkReleaseStatus | undefined,
): boolean {
	return status === 'implemented' || status === 'release-approved'
}

/**
 * Apply Phase 6D/6E market availability, reciprocal hreflang, and justified
 * localized pathnames. Pages may be EN-only, EN+pt-BR, EN+de, or all three.
 */
function withPhase6MarketLocales (page: ShiftWorkSeoPage): ShiftWorkSeoPage {
	const inPt = isPtBrPhase6dPage(page.id)
	const inDe = isDePhase6ePage(page.id)
	if (!inPt && !inDe) return page

	const availableLocales: RoutingLocale[] = ['en']
	if (inPt) availableLocales.push('pt-BR')
	if (inDe) availableLocales.push('de')

	const localeRoutes: Partial<Record<RoutingLocale, string>> = {
		...page.localeRoutes,
	}
	if (inPt) {
		const ptRoute = PT_BR_LOCALE_ROUTES[page.id as PtBrPhase6dPageId]
		if (ptRoute) localeRoutes['pt-BR'] = ptRoute
	}
	if (inDe) {
		const deRoute = DE_LOCALE_ROUTES[page.id as DePhase6ePageId]
		if (deRoute) localeRoutes.de = deRoute
	}

	const revisionParts = [
		page.contentRevision,
		inPt && !page.contentRevision?.includes('6d') ? '6d' : null,
		inDe ? '6e' : null,
	].filter(Boolean)
	const contentRevision = revisionParts.join('-').includes('6e')
		? '2026-12-01-6e'
		: page.contentRevision?.includes('6d')
			? page.contentRevision
			: '2026-12-01-6d'

	return {
		...page,
		availableLocales,
		hreflangPolicy: 'reciprocal',
		localeRoutes,
		contentRevision,
		contentModifiedAt: '2026-12-01',
	}
}

/**
 * Canonical nested topical routes (owner-approved in Phase 3E.1 finalization).
 * Phase 0C flat alternatives remain on `phase0cFlatRoute` for redirect history.
 */
const SHIFT_WORK_SEO_PAGES_BASE: readonly ShiftWorkSeoPage[] = Object.freeze([
	{
		id: 'SW-001',
		route: '/shift-work',
		phase0cFlatRoute: '/shift-work',
		pageType: 'hub',
		primaryIntent: 'Discover shift-work tools and entry points',
		availableLocales: EN,
		releaseStatus: 'release-approved',
		indexabilityPolicy: 'after-release-gate',
		hreflangPolicy: 'en-only',
		titleKey: 'shift-work/seo.hub.title',
		descriptionKey: 'shift-work/seo.hub.description',
		titleFallback: 'Shift Work Tools | First Calc',
		descriptionFallback:
			'Plan your life around your shifts with private, browser-first shift calendars and verified rotating patterns.',
		relatedPageIds: [
			'SW-002',
			'SW-SCH-INDEX',
			'SW-003',
			'SW-FF-HUB',
			'SW-NU-HUB',
			'SW-FIFO-HUB',
			'SW-COMPARE-SCHEDULES',
			'SW-DAYS-OFF-TOGETHER',
			'SW-METHODOLOGY',
		],
		breadcrumbLabelFallback: 'Shift Work',
		privacySurface: 'privacy',
		firstClusterCandidate: true,
		contentRevision: '2026-12-01-4d',
		notes:
			'Stays under (privacy) root. Indexability is release-controlled via releaseStatus.',
	},
	{
		id: 'SW-002',
		route: '/shift-work/calendar',
		phase0cFlatRoute: '/shift-work/calendar',
		pageType: 'tool',
		primaryIntent: 'Primary organic shift-calendar landing and interactive tool',
		availableLocales: EN,
		releaseStatus: 'release-approved',
		indexabilityPolicy: 'after-release-gate',
		hreflangPolicy: 'en-only',
		titleKey: 'shift-work/seo.calendar.title',
		descriptionKey: 'shift-work/seo.calendar.description',
		titleFallback: 'Shift Schedule Calendar | First Calc',
		descriptionFallback:
			'Private browser-first shift schedule calendar with custom patterns, overrides, and date lookup.',
		relatedPageIds: ['SW-001', 'SW-003', 'SW-SCH-INDEX', 'SW-METHODOLOGY'],
		breadcrumbParentId: 'SW-001',
		breadcrumbLabelFallback: 'Calendar',
		privacySurface: 'privacy',
		firstClusterCandidate: true,
		contentRevision: '2026-11-28-3e2a1',
		notes:
			'Primary organic landing once release-approved. Never encode personal schedule state in URLs. Integrated Am I Working stays in-tool.',
	},
	{
		id: 'SW-003',
		route: '/shift-work/calendar-2027',
		phase0cFlatRoute: '/shift-work/calendar-2027',
		pageType: 'year-calendar',
		primaryIntent: 'Plan shifts for calendar year 2027',
		availableLocales: EN,
		releaseStatus: 'release-approved',
		indexabilityPolicy: 'year-conditional',
		hreflangPolicy: 'en-only',
		titleKey: 'shift-work/seo.calendar2027.title',
		descriptionKey: 'shift-work/seo.calendar2027.description',
		titleFallback: 'Shift Work Calendar 2027 | First Calc',
		descriptionFallback:
			'Plan rotating shifts for 2027 with verified patterns, FIFO roster examples, a setup guide, and year comparison tables.',
		relatedPageIds: [
			'SW-001',
			'SW-002',
			'SW-FIFO-HUB',
			'SW-FIFO-TOOL',
			'SW-SCH-INDEX',
			'SW-METHODOLOGY',
		],
		breadcrumbParentId: 'SW-001',
		breadcrumbLabelFallback: 'Calendar 2027',
		year: 2027,
		privacySurface: 'privacy',
		firstClusterCandidate: true,
		contentRevision: '2026-12-01-6c',
		contentModifiedAt: '2026-12-01',
		notes:
			'Phase 6C: FIFO roster planning section for 2027; annual lifecycle policy unchanged.',
	},
	{
		id: 'SW-SCH-INDEX',
		route: '/shift-work/schedules',
		phase0cFlatRoute: '/shift-work',
		pageType: 'schedule-index',
		primaryIntent: 'Browse verified rotating schedule patterns',
		availableLocales: EN,
		releaseStatus: 'release-approved',
		indexabilityPolicy: 'after-release-gate',
		hreflangPolicy: 'en-only',
		titleKey: 'shift-work/seo.schedulesIndex.title',
		descriptionKey: 'shift-work/seo.schedulesIndex.description',
		titleFallback: 'Shift Schedules | First Calc',
		descriptionFallback:
			'Verified rotating shift patterns with interactive calendars and example year statistics.',
		relatedPageIds: [
			'SW-001',
			'SW-SCH-4-4',
			'SW-SCH-24-48',
			'SW-SCH-48-96',
			'SW-COMPARE-SCHEDULES',
			'SW-METHODOLOGY',
		],
		breadcrumbParentId: 'SW-001',
		breadcrumbLabelFallback: 'Schedules',
		privacySurface: 'privacy',
		firstClusterCandidate: true,
		contentRevision: '2026-11-29-3e2b',
	},
	patternPage({
		id: 'SW-SCH-2-2',
		slug: '2-on-2-off',
		presetId: '2-on-2-off',
		label: '2 on 2 off',
		phase0cFlatRoute: '/shift-work/2-on-2-off',
		intent: '2 on 2 off rotating schedule calendar',
		releaseStatus: 'release-approved',
	}),
	patternPage({
		id: 'SW-SCH-3-3',
		slug: '3-on-3-off',
		presetId: '3-on-3-off',
		label: '3 on 3 off',
		phase0cFlatRoute: '/shift-work/3-on-3-off',
		intent: '3 on 3 off rotating schedule calendar',
		releaseStatus: 'release-approved',
	}),
	patternPage({
		id: 'SW-SCH-4-4',
		slug: '4-on-4-off',
		presetId: '4-on-4-off',
		label: '4 on 4 off',
		phase0cFlatRoute: '/shift-work/4-on-4-off',
		intent: '4 on 4 off rotating schedule calendar',
		releaseStatus: 'release-approved',
	}),
	patternPage({
		id: 'SW-SCH-5-2',
		slug: '5-on-2-off',
		presetId: '5-on-2-off',
		label: '5 on 2 off',
		phase0cFlatRoute: '/shift-work/5-on-2-off',
		intent: '5 on 2 off rotating schedule calendar',
		releaseStatus: 'release-approved',
	}),
	patternPage({
		id: 'SW-SCH-7-7',
		slug: '7-on-7-off',
		presetId: '7-on-7-off',
		label: '7 on 7 off',
		phase0cFlatRoute: '/shift-work/7-on-7-off',
		intent: '7 on 7 off rotating schedule calendar',
		releaseStatus: 'release-approved',
		relatedPageIds: [
			'SW-SCH-INDEX',
			'SW-FIFO-HUB',
			'SW-FIFO-TOOL',
			'SW-002',
			'SW-METHODOLOGY',
		],
	}),
	patternPage({
		id: 'SW-SCH-14-14',
		slug: '14-on-14-off',
		presetId: '14-on-14-off',
		label: '14 on 14 off',
		phase0cFlatRoute: '/shift-work/14-on-14-off',
		intent: '14 on 14 off rotating schedule calendar',
		releaseStatus: 'release-approved',
		relatedPageIds: [
			'SW-SCH-INDEX',
			'SW-FIFO-HUB',
			'SW-FIFO-TOOL',
			'SW-002',
			'SW-METHODOLOGY',
		],
	}),
	patternPage({
		id: 'SW-SCH-21-21',
		slug: '21-on-21-off',
		presetId: '21-on-21-off',
		label: '21 on 21 off',
		phase0cFlatRoute: '/shift-work/21-on-21-off',
		intent: '21 on 21 off rotating schedule calendar',
		releaseStatus: 'release-approved',
		relatedPageIds: [
			'SW-SCH-INDEX',
			'SW-FIFO-HUB',
			'SW-FIFO-TOOL',
			'SW-002',
			'SW-METHODOLOGY',
		],
	}),
	patternPage({
		id: 'SW-SCH-28-28',
		slug: '28-on-28-off',
		presetId: '28-on-28-off',
		label: '28 on 28 off',
		phase0cFlatRoute: '/shift-work/28-on-28-off',
		intent: '28 on 28 off rotating schedule calendar',
		releaseStatus: 'release-approved',
		relatedPageIds: [
			'SW-SCH-INDEX',
			'SW-FIFO-HUB',
			'SW-FIFO-TOOL',
			'SW-002',
			'SW-METHODOLOGY',
		],
	}),
	patternPage({
		id: 'SW-SCH-24-48',
		slug: '24-48',
		presetId: '24-on-48-off',
		label: '24/48',
		phase0cFlatRoute: '/shift-work/24-48',
		intent: '24/48 firefighter-style shift calendar',
		releaseStatus: 'release-approved',
		relatedPageIds: [
			'SW-SCH-INDEX',
			'SW-FF-HUB',
			'SW-FF-TOOL',
			'SW-002',
			'SW-METHODOLOGY',
		],
	}),
	patternPage({
		id: 'SW-SCH-48-96',
		slug: '48-96',
		presetId: '48-on-96-off',
		label: '48/96',
		phase0cFlatRoute: '/shift-work/48-96',
		intent: '48/96 firefighter-style shift calendar',
		releaseStatus: 'release-approved',
		relatedPageIds: [
			'SW-SCH-INDEX',
			'SW-FF-HUB',
			'SW-FF-TOOL',
			'SW-002',
			'SW-METHODOLOGY',
		],
	}),
	patternPage({
		id: 'SW-SCH-24-72',
		slug: '24-72',
		presetId: '24-on-72-off',
		label: '24/72',
		phase0cFlatRoute: '/shift-work/24-72',
		intent: '24/72 firefighter-style shift calendar',
		releaseStatus: 'release-approved',
		relatedPageIds: [
			'SW-SCH-INDEX',
			'SW-FF-HUB',
			'SW-FF-TOOL',
			'SW-002',
			'SW-METHODOLOGY',
		],
	}),
	{
		id: 'SW-FF-HUB',
		route: '/shift-work/firefighter',
		pageType: 'profession',
		primaryIntent:
			'Firefighter shift calendar and platoon planning with verified duty examples',
		availableLocales: EN,
		releaseStatus: 'release-approved',
		indexabilityPolicy: 'after-release-gate',
		hreflangPolicy: 'en-only',
		titleKey: 'shift-work/seo.firefighterHub.title',
		descriptionKey: 'shift-work/seo.firefighterHub.description',
		titleFallback: 'Firefighter Shift Calendar | First Calc',
		descriptionFallback:
			'Plan firefighter-style 24/48, 48/96, and 24/72 rotations with crew offsets. Private planning examples — not an official department roster.',
		relatedPageIds: [
			'SW-FF-TOOL',
			'SW-SCH-24-48',
			'SW-SCH-48-96',
			'SW-SCH-24-72',
			'SW-001',
			'SW-METHODOLOGY',
		],
		breadcrumbParentId: 'SW-001',
		breadcrumbLabelFallback: 'Firefighter',
		privacySurface: 'privacy',
		firstClusterCandidate: false,
		contentRevision: '2026-11-30-4b',
		contentModifiedAt: '2026-11-30',
		notes:
			'Phase 4B profession hub. Distinct from generic /schedules/24-48|48-96|24-72 pattern pages.',
	},
	{
		id: 'SW-FF-TOOL',
		route: '/shift-work/firefighter/calendar',
		pageType: 'profession',
		primaryIntent:
			'Interactive firefighter platoon calendar with crew A/B/C selection',
		availableLocales: EN,
		releaseStatus: 'release-approved',
		indexabilityPolicy: 'after-release-gate',
		hreflangPolicy: 'en-only',
		titleKey: 'shift-work/seo.firefighterCalendar.title',
		descriptionKey: 'shift-work/seo.firefighterCalendar.description',
		titleFallback: 'Firefighter Platoon Calendar Tool | First Calc',
		descriptionFallback:
			'Interactive firefighter shift calendar with verified 24/48, 48/96, and 24/72 presets, crew offsets, and multi-day duty visualization.',
		relatedPageIds: [
			'SW-FF-HUB',
			'SW-SCH-24-48',
			'SW-SCH-48-96',
			'SW-SCH-24-72',
			'SW-002',
			'SW-METHODOLOGY',
		],
		breadcrumbParentId: 'SW-FF-HUB',
		breadcrumbLabelFallback: 'Calendar',
		privacySurface: 'privacy',
		firstClusterCandidate: false,
		contentRevision: '2026-11-30-4b',
		contentModifiedAt: '2026-11-30',
		notes:
			'Phase 4B profession tool. Share copies the public tool URL only.',
	},
	{
		id: 'SW-NU-HUB',
		route: '/shift-work/nurse',
		pageType: 'profession',
		primaryIntent:
			'Nurse shift calendar planning with 8h/12h day, evening, and night templates',
		availableLocales: EN,
		releaseStatus: 'release-approved',
		indexabilityPolicy: 'after-release-gate',
		hreflangPolicy: 'en-only',
		titleKey: 'shift-work/seo.nurseHub.title',
		descriptionKey: 'shift-work/seo.nurseHub.description',
		titleFallback: 'Nurse Shift Calendar | First Calc',
		descriptionFallback:
			'Plan nurse-style 8-hour and 12-hour day, evening, and night rotations with private planning templates — not an employer roster or NHS scheduling system.',
		relatedPageIds: [
			'SW-NU-TOOL',
			'SW-SCH-2-2',
			'SW-SCH-3-3',
			'SW-SCH-5-2',
			'SW-001',
			'SW-METHODOLOGY',
		],
		breadcrumbParentId: 'SW-001',
		breadcrumbLabelFallback: 'Nurse',
		privacySurface: 'privacy',
		firstClusterCandidate: false,
		contentRevision: '2026-12-01-4c',
		contentModifiedAt: '2026-12-01',
		notes:
			'Phase 4C profession hub. Templates are custom drafts, not releasable catalog presets.',
	},
	{
		id: 'SW-NU-TOOL',
		route: '/shift-work/nurse/calendar',
		pageType: 'profession',
		primaryIntent:
			'Interactive nurse shift calendar with day/evening/night templates and overnight planning',
		availableLocales: EN,
		releaseStatus: 'release-approved',
		indexabilityPolicy: 'after-release-gate',
		hreflangPolicy: 'en-only',
		titleKey: 'shift-work/seo.nurseCalendar.title',
		descriptionKey: 'shift-work/seo.nurseCalendar.description',
		titleFallback: 'Nurse Shift Calendar Tool | First Calc',
		descriptionFallback:
			'Interactive nurse shift calendar with verified 8h/12h day, evening, and night planning templates, overnight occupancy, and working-hours summaries.',
		relatedPageIds: [
			'SW-NU-HUB',
			'SW-SCH-2-2',
			'SW-SCH-3-3',
			'SW-SCH-5-2',
			'SW-002',
			'SW-METHODOLOGY',
		],
		breadcrumbParentId: 'SW-NU-HUB',
		breadcrumbLabelFallback: 'Calendar',
		privacySurface: 'privacy',
		firstClusterCandidate: false,
		contentRevision: '2026-12-01-4c',
		contentModifiedAt: '2026-12-01',
		notes:
			'Phase 4C profession tool. Share copies the public tool URL only.',
	},
	{
		id: 'SW-FIFO-HUB',
		route: '/shift-work/fifo',
		pageType: 'profession',
		primaryIntent:
			'Australian FIFO roster calendar planning with site-on and home R&R examples',
		availableLocales: EN,
		releaseStatus: 'release-approved',
		indexabilityPolicy: 'after-release-gate',
		hreflangPolicy: 'en-only',
		titleKey: 'shift-work/seo.fifoHub.title',
		descriptionKey: 'shift-work/seo.fifoHub.description',
		titleFallback: 'FIFO Roster Calendar | First Calc',
		descriptionFallback:
			'Plan Australian FIFO-style on-site and home swings with private roster calendars and verified even-time patterns — not an employer roster or Fair Work calculator.',
		relatedPageIds: [
			'SW-FIFO-TOOL',
			'SW-SCH-7-7',
			'SW-SCH-14-14',
			'SW-SCH-21-21',
			'SW-SCH-28-28',
			'SW-DAYS-OFF-TOGETHER',
			'SW-003',
			'SW-001',
			'SW-METHODOLOGY',
		],
		breadcrumbParentId: 'SW-001',
		breadcrumbLabelFallback: 'FIFO',
		privacySurface: 'privacy',
		firstClusterCandidate: false,
		contentRevision: '2026-12-01-6c',
		contentModifiedAt: '2026-12-01',
		notes:
			'Phase 6C AU FIFO enrichment. Templates include 8/6 and 14/7 without expanding the releasable catalog.',
	},
	{
		id: 'SW-FIFO-TOOL',
		route: '/shift-work/fifo/calendar',
		pageType: 'profession',
		primaryIntent:
			'Interactive FIFO roster calendar with long-cycle site/home planning and working-hours summaries',
		availableLocales: EN,
		releaseStatus: 'release-approved',
		indexabilityPolicy: 'after-release-gate',
		hreflangPolicy: 'en-only',
		titleKey: 'shift-work/seo.fifoCalendar.title',
		descriptionKey: 'shift-work/seo.fifoCalendar.description',
		titleFallback: 'FIFO Roster Calendar Tool | First Calc',
		descriptionFallback:
			'Interactive fly-in fly-out roster calendar with editable on-site swings, home swings, and configurable work hours.',
		relatedPageIds: [
			'SW-FIFO-HUB',
			'SW-SCH-7-7',
			'SW-SCH-14-14',
			'SW-SCH-21-21',
			'SW-SCH-28-28',
			'SW-DAYS-OFF-TOGETHER',
			'SW-003',
			'SW-METHODOLOGY',
		],
		breadcrumbParentId: 'SW-FIFO-HUB',
		breadcrumbLabelFallback: 'Calendar',
		privacySurface: 'privacy',
		firstClusterCandidate: false,
		contentRevision: '2026-12-01-6c',
		contentModifiedAt: '2026-12-01',
		notes:
			'Phase 6C AU FIFO enrichment. Share copies the public tool URL only. Travel days are not modeled.',
	},
	{
		id: 'SW-TOOL-AM-I-WORKING',
		route: '/shift-work/tools/am-i-working',
		phase0cFlatRoute: '/shift-work/am-i-working',
		pageType: 'tool',
		primaryIntent: 'Answer whether a specific date is a work day',
		availableLocales: EN,
		releaseStatus: 'candidate',
		indexabilityPolicy: 'after-release-gate',
		hreflangPolicy: 'en-only',
		titleKey: 'shift-work/seo.amIWorking.title',
		descriptionKey: 'shift-work/seo.amIWorking.description',
		titleFallback: 'Am I Working? Shift Date Lookup | First Calc',
		descriptionFallback:
			'Look up whether a chosen date falls on a work shift for a verified rotating pattern.',
		relatedPageIds: ['SW-002', 'SW-001', 'SW-SCH-INDEX'],
		breadcrumbParentId: 'SW-001',
		breadcrumbLabelFallback: 'Am I Working',
		privacySurface: 'privacy',
		firstClusterCandidate: true,
		notes:
			'Standalone landing deferred (3E.1 finalization). Integrated date lookup remains in the calendar tool. Kept as backlog candidate.',
	},
	{
		id: 'SW-METHODOLOGY',
		route: '/shift-work/methodology',
		phase0cFlatRoute: '/shift-work/methodology',
		pageType: 'methodology',
		primaryIntent: 'Explain cycle arithmetic, assumptions, and limits',
		availableLocales: EN,
		releaseStatus: 'release-approved',
		indexabilityPolicy: 'after-release-gate',
		hreflangPolicy: 'en-only',
		titleKey: 'shift-work/seo.methodology.title',
		descriptionKey: 'shift-work/seo.methodology.description',
		titleFallback: 'Shift Work Methodology | First Calc',
		descriptionFallback:
			'How First Calc computes rotating shifts: cycle arithmetic, nominal vs elapsed hours, timezone and DST assumptions.',
		relatedPageIds: ['SW-001', 'SW-002', 'SW-SCH-INDEX'],
		breadcrumbParentId: 'SW-001',
		breadcrumbLabelFallback: 'Methodology',
		privacySurface: 'privacy',
		firstClusterCandidate: true,
		contentRevision: '2026-11-28-3e2a1',
	},
	{
		id: 'SW-COMPARE-SCHEDULES',
		route: '/shift-work/compare-schedules',
		phase0cFlatRoute: '/shift-work/compare-schedules',
		pageType: 'compare-patterns',
		primaryIntent: 'Compare standard verified patterns (not personal schedules)',
		availableLocales: EN,
		releaseStatus: 'release-approved',
		indexabilityPolicy: 'after-release-gate',
		hreflangPolicy: 'en-only',
		titleKey: 'shift-work/seo.compareSchedules.title',
		descriptionKey: 'shift-work/seo.compareSchedules.description',
		titleFallback: 'Compare Shift Schedules | First Calc',
		descriptionFallback:
			'Compare verified standard shift patterns with shared 2027 example statistics — not a personal two-schedule overlay.',
		relatedPageIds: [
			'SW-SCH-INDEX',
			'SW-METHODOLOGY',
			'SW-001',
			'SW-002',
			'SW-DAYS-OFF-TOGETHER',
		],
		breadcrumbParentId: 'SW-001',
		breadcrumbLabelFallback: 'Compare Schedules',
		privacySurface: 'privacy',
		firstClusterCandidate: true,
		contentRevision: '2026-11-29-3e2b',
		notes:
			'Phase 3E.2B. Distinct from Days Off Together (personal comparison, Phase 5C).',
	},
	{
		id: 'SW-DAYS-OFF-TOGETHER',
		route: '/shift-work/tools/days-off-together',
		phase0cFlatRoute: '/shift-work/days-off-together',
		pageType: 'tool',
		primaryIntent:
			'Find common fully free days between two personal shift schedules',
		availableLocales: EN,
		releaseStatus: 'release-approved',
		indexabilityPolicy: 'after-release-gate',
		hreflangPolicy: 'en-only',
		titleKey: 'shift-work/seo.daysOffTogether.title',
		descriptionKey: 'shift-work/seo.daysOffTogether.description',
		titleFallback: 'Days Off Together | First Calc',
		descriptionFallback:
			'Find common fully free days between two personal shift schedules, including FIFO roster partners — privately in your browser.',
		relatedPageIds: [
			'SW-002',
			'SW-FIFO-HUB',
			'SW-FIFO-TOOL',
			'SW-SCH-14-14',
			'SW-COMPARE-SCHEDULES',
			'SW-METHODOLOGY',
			'SW-001',
		],
		breadcrumbParentId: 'SW-001',
		breadcrumbLabelFallback: 'Days Off Together',
		privacySurface: 'privacy',
		firstClusterCandidate: false,
		contentRevision: '2026-12-01-6c',
		contentModifiedAt: '2026-12-01',
		notes:
			'Phase 6C: FIFO partner planning copy. Nested tools route per 3E.1; distinct from static compare-schedules.',
	},
	{
		id: 'SW-RESEARCH-HUB',
		route: '/shift-work/research',
		pageType: 'research-hub',
		primaryIntent: 'Original engine-generated shift-work research hub',
		availableLocales: EN,
		releaseStatus: 'candidate',
		indexabilityPolicy: 'after-release-gate',
		hreflangPolicy: 'en-only',
		titleKey: 'shift-work/seo.researchHub.title',
		descriptionKey: 'shift-work/seo.researchHub.description',
		titleFallback: 'Shift Work Research | First Calc',
		descriptionFallback:
			'Original, reproducible shift-work datasets and comparisons generated from the verified domain engine.',
		relatedPageIds: ['SW-METHODOLOGY', 'SW-COMPARE-SCHEDULES', 'SW-001'],
		breadcrumbParentId: 'SW-001',
		breadcrumbLabelFallback: 'Research',
		privacySurface: 'privacy',
		firstClusterCandidate: false,
		notes: 'Future original-research section candidate (not in the first 18).',
	},
])

/**
 * Public registry view with Phase 6D pt-BR locales applied to the selected
 * first-wave matrix. German remains unavailable until Phase 6E.
 */
export const SHIFT_WORK_SEO_PAGES: readonly ShiftWorkSeoPage[] = Object.freeze(
	SHIFT_WORK_SEO_PAGES_BASE.map(withPhase6MarketLocales),
)

function patternPage (input: {
	id: ShiftWorkPageId
	slug: string
	presetId: string
	label: string
	phase0cFlatRoute: string
	intent: string
	releaseStatus?: ShiftWorkReleaseStatus
	relatedPageIds?: readonly ShiftWorkPageId[]
}): ShiftWorkSeoPage {
	return {
		id: input.id,
		route: `/shift-work/schedules/${input.slug}`,
		phase0cFlatRoute: input.phase0cFlatRoute,
		pageType: 'schedule-pattern',
		primaryIntent: input.intent,
		verifiedPresetId: input.presetId,
		availableLocales: EN,
		releaseStatus: input.releaseStatus ?? 'candidate',
		indexabilityPolicy: 'after-release-gate',
		hreflangPolicy: 'en-only',
		titleKey: `shift-work/seo.pattern.${input.slug}.title`,
		descriptionKey: `shift-work/seo.pattern.${input.slug}.description`,
		titleFallback: `${input.label} Shift Schedule | First Calc`,
		descriptionFallback: `${input.label} rotating shift calendar with verified cycle assumptions and example schedule statistics.`,
		relatedPageIds: input.relatedPageIds ?? [
			'SW-SCH-INDEX',
			'SW-002',
			'SW-METHODOLOGY',
		],
		breadcrumbParentId: 'SW-SCH-INDEX',
		breadcrumbLabelFallback: input.label,
		privacySurface: 'privacy',
		firstClusterCandidate: true,
		// Treat release-approved the same as implemented for shipped content
		// metadata so the indexing flip does not strip revisions / lastmod.
		contentRevision: isShiftWorkShippedReleaseStatus(input.releaseStatus)
			? input.slug === '7-on-7-off' ||
				input.slug === '14-on-14-off' ||
				input.slug === '21-on-21-off' ||
				input.slug === '28-on-28-off'
				? '2026-12-01-6c'
				: '2026-11-29-3e2b'
			: undefined,
		contentModifiedAt:
			isShiftWorkShippedReleaseStatus(input.releaseStatus) &&
			(input.slug === '7-on-7-off' ||
				input.slug === '14-on-14-off' ||
				input.slug === '21-on-21-off' ||
				input.slug === '28-on-28-off')
				? '2026-12-01'
				: undefined,
	}
}

const BY_ID = new Map(
	SHIFT_WORK_SEO_PAGES.map((page) => [page.id, page]),
)

const BY_ROUTE = new Map(
	SHIFT_WORK_SEO_PAGES.map((page) => [page.route, page]),
)

export function listShiftWorkSeoPages (): readonly ShiftWorkSeoPage[] {
	return SHIFT_WORK_SEO_PAGES
}

export function getShiftWorkSeoPage (
	id: ShiftWorkPageId,
): ShiftWorkSeoPage | undefined {
	return BY_ID.get(id)
}

export function requireShiftWorkSeoPage (id: ShiftWorkPageId): ShiftWorkSeoPage {
	const page = getShiftWorkSeoPage(id)
	if (!page) {
		throw new Error(`Unknown Shift Work SEO page: ${id}`)
	}
	return page
}

export function getShiftWorkSeoPageByRoute (
	route: string,
): ShiftWorkSeoPage | undefined {
	return BY_ROUTE.get(route)
}

export function listShiftWorkPagesByReleaseStatus (
	status: ShiftWorkReleaseStatus,
): ShiftWorkSeoPage[] {
	return SHIFT_WORK_SEO_PAGES.filter((page) => page.releaseStatus === status)
}

/**
 * Public shipped pages — implemented (pre-index) or release-approved (indexed).
 * Prefer this over filtering only one status when enumerating live routes.
 */
export function listShiftWorkShippedPages (): ShiftWorkSeoPage[] {
	return SHIFT_WORK_SEO_PAGES.filter((page) =>
		isShiftWorkShippedReleaseStatus(page.releaseStatus),
	)
}

export function listFirstClusterCandidates (): ShiftWorkSeoPage[] {
	return SHIFT_WORK_SEO_PAGES.filter((page) => page.firstClusterCandidate)
}

/**
 * Pages eligible for sitemap emission.
 * Requires release-approved + after-release/year-conditional policy + locale.
 * Candidates and privacy-never tools are excluded.
 */
export function listSitemapEligibleShiftWorkPages (): ShiftWorkSeoPage[] {
	return SHIFT_WORK_SEO_PAGES.filter((page) => isShiftWorkSitemapEligible(page))
}

export function isShiftWorkSitemapEligible (page: ShiftWorkSeoPage): boolean {
	if (page.releaseStatus !== 'release-approved') return false
	if (page.indexabilityPolicy === 'never') return false
	return page.availableLocales.length > 0
}

/**
 * Effective robots index flag for metadata generation.
 * Unreleased and never-index pages stay noindex.
 */
export function isShiftWorkIndexable (page: ShiftWorkSeoPage): boolean {
	if (page.indexabilityPolicy === 'never') return false
	if (page.releaseStatus !== 'release-approved') return false
	return (
		page.indexabilityPolicy === 'after-release-gate' ||
		page.indexabilityPolicy === 'year-conditional'
	)
}

/** Public nav links — only shipped (implemented or release-approved) pages. */
export function listShiftWorkPublicNavPages (): ShiftWorkSeoPage[] {
	return listShiftWorkShippedPages()
}

/**
 * Validate pattern pages against the domain preset catalog.
 * Returns human-readable issues (empty = ok).
 */
export function validateShiftWorkSeoRegistry (): string[] {
	const issues: string[] = []
	const ids = new Set<string>()
	const routes = new Set<string>()

	for (const page of SHIFT_WORK_SEO_PAGES) {
		if (ids.has(page.id)) {
			issues.push(`Duplicate page id: ${page.id}`)
		}
		ids.add(page.id)

		if (routes.has(page.route)) {
			issues.push(`Duplicate route: ${page.route}`)
		}
		routes.add(page.route)

		if (!page.route.startsWith('/shift-work')) {
			issues.push(`${page.id} route must stay under /shift-work`)
		}

		if (page.route.includes('/en/') || page.route.startsWith('/en')) {
			issues.push(`${page.id} must not introduce /en prefixes`)
		}

		// Locale path overrides must stay under /shift-work and never invent /en.
		if (page.localeRoutes) {
			for (const [locale, override] of Object.entries(page.localeRoutes)) {
				if (typeof override !== 'string' || !override.startsWith('/shift-work')) {
					issues.push(
						`${page.id} localeRoutes.${locale} must stay under /shift-work`,
					)
				}
				if (override.includes('/en/') || override.startsWith('/en')) {
					issues.push(
						`${page.id} localeRoutes.${locale} must not introduce /en prefixes`,
					)
				}
				if (!page.availableLocales.includes(locale as (typeof page.availableLocales)[number])) {
					issues.push(
						`${page.id} localeRoutes.${locale} is not in availableLocales`,
					)
				}
			}
		}

		if (page.verifiedPresetId) {
			const preset = getShiftPreset(page.verifiedPresetId)
			if (!preset) {
				issues.push(
					`${page.id} references unknown preset ${page.verifiedPresetId}`,
				)
			} else if (
				page.releaseStatus === 'release-approved' &&
				(preset.releaseEligibility !== 'releasable' ||
					preset.verificationStatus !== 'verified')
			) {
				issues.push(
					`${page.id} cannot be release-approved with non-releasable preset`,
				)
			}
		}

		for (const relatedId of page.relatedPageIds) {
			if (!BY_ID.has(relatedId)) {
				issues.push(`${page.id} relatedPageIds missing ${relatedId}`)
			}
		}

		if (page.breadcrumbParentId && !BY_ID.has(page.breadcrumbParentId)) {
			issues.push(
				`${page.id} breadcrumbParentId missing ${page.breadcrumbParentId}`,
			)
		}

		if (
			page.releaseStatus === 'candidate' &&
			page.indexabilityPolicy !== 'never' &&
			isShiftWorkIndexable(page)
		) {
			issues.push(`${page.id} candidate must not be indexable`)
		}
	}

	const cluster = listFirstClusterCandidates()
	if (cluster.length !== 18) {
		issues.push(
			`Expected 18 first-cluster candidates, found ${cluster.length}`,
		)
	}

	return issues
}
