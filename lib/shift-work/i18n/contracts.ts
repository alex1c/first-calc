/**
 * Localization contracts for Shift Work surfaces (Phase 6B).
 *
 * These contracts list dictionary namespaces and required top-level sections.
 * They do not ship translated copy — Phase 6D/6E fill locale files. Automated
 * completeness checks compare released locale/page combinations against the
 * English key set for the required namespaces.
 */

/** Namespaces that interactive tools require before a locale can ship. */
export const SHIFT_WORK_UI_NAMESPACES = ['shift-work/ui'] as const

/** SEO / metadata namespace (titles, descriptions, breadcrumbs). */
export const SHIFT_WORK_SEO_NAMESPACES = ['shift-work/seo'] as const

/**
 * Required top-level sections inside `shift-work/ui.json` for tool surfaces.
 * Editorial SSR pages may add `shift-work/seo` and page-content namespaces
 * in later phases without mass-translating here.
 */
export const SHIFT_WORK_UI_REQUIRED_SECTIONS = [
	'hub',
	'calendar',
	'format',
	'customEditor',
	'lookup',
	'override',
	'presets',
	'stats',
	'legend',
	'weekdays',
	'weekdaysShort',
	'a11y',
	'firefighter',
	'nurse',
	'fifo',
	'daysOffTogether',
	'export',
	'persistence',
] as const

export type ShiftWorkUiRequiredSection =
	(typeof SHIFT_WORK_UI_REQUIRED_SECTIONS)[number]

/**
 * Mapping from page families to the UI sections they must have complete.
 * Used by completeness gates for released locale/page combinations.
 */
export const SHIFT_WORK_PAGE_UI_SECTIONS: Record<string, readonly string[]> = {
	'SW-001': ['hub', 'a11y'],
	'SW-002': [
		'calendar',
		'customEditor',
		'lookup',
		'override',
		'presets',
		'stats',
		'legend',
		'weekdays',
		'weekdaysShort',
		'a11y',
		'export',
		'persistence',
	],
	'SW-003': ['calendar', 'stats', 'legend', 'weekdays', 'a11y'],
	'SW-SCH-INDEX': ['hub', 'presets', 'a11y'],
	'SW-FF-HUB': ['firefighter', 'hub', 'a11y'],
	'SW-FF-TOOL': [
		'firefighter',
		'calendar',
		'customEditor',
		'override',
		'stats',
		'legend',
		'weekdays',
		'a11y',
		'export',
		'persistence',
	],
	'SW-NU-HUB': ['nurse', 'hub', 'a11y'],
	'SW-NU-TOOL': [
		'nurse',
		'calendar',
		'customEditor',
		'override',
		'stats',
		'legend',
		'weekdays',
		'a11y',
		'export',
		'persistence',
	],
	'SW-FIFO-HUB': ['fifo', 'hub', 'a11y'],
	'SW-FIFO-TOOL': [
		'fifo',
		'calendar',
		'customEditor',
		'override',
		'stats',
		'legend',
		'weekdays',
		'a11y',
		'export',
		'persistence',
	],
	'SW-DAYS-OFF-TOGETHER': [
		'daysOffTogether',
		'calendar',
		'customEditor',
		'override',
		'legend',
		'weekdays',
		'a11y',
		'persistence',
	],
	'SW-COMPARE-SCHEDULES': ['hub', 'stats', 'a11y'],
	'SW-METHODOLOGY': ['hub', 'a11y'],
}

/** Human-readable contract coverage checklist for architecture docs / QA. */
export const SHIFT_WORK_LOCALIZATION_SURFACE_CHECKLIST = [
	'Interactive calendar',
	'Custom cycle editor',
	'Individual assignment overrides',
	'Firefighter, Nurse and FIFO tools',
	'Days Off Together comparison',
	'Persistence, backup and recovery',
	'Export, print and result sharing',
	'Validation and calculation errors',
	'Accessibility labels',
	'Navigation and footer (site chrome — siteLocales only until market chrome ships)',
	'Metadata and server-rendered editorial content',
] as const
