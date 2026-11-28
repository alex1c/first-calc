/**
 * SSR / AI Search content foundation contracts (Phase 3E.1).
 *
 * Public SEO pages must expose titles, definitions, methodology, tables,
 * breadcrumbs, internal links, and assumptions as server-rendered HTML.
 * Interactive calendars stay in client islands. No AI-only pages, hidden
 * cloaking, special AI schema, or Markdown mirrors.
 */

import type { ShiftWorkPageId, ShiftWorkSeoPage } from './types'
import { requireShiftWorkSeoPage } from './registry'

export interface ShiftWorkSsrContentBlock {
	/** Visible H1 text (must match page intent). */
	h1: string
	/** Short definitional / intent paragraph for humans and answer engines. */
	definition: string
	/** Explanatory sections rendered as HTML on the server. */
	explanatorySections: readonly {
		heading: string
		body: string
	}[]
	/** Engine-generated HTML tables (strings of safe server-built markup). */
	engineTables: readonly {
		caption: string
		/** Pre-serialized semantic HTML table markup from verified calculations. */
		html: string
	}[]
	methodologySummary?: string
	assumptions: readonly string[]
	sources: readonly string[]
	internalLinks: readonly {
		pageId: ShiftWorkPageId
		href: string
		label: string
	}[]
}

/**
 * Minimal SSR shell derived from registry fallbacks.
 * Phase 3E.2 replaces placeholders with real localized copy and engine tables.
 */
export function buildShiftWorkSsrContentStub (
	page: ShiftWorkSeoPage,
): ShiftWorkSsrContentBlock {
	return {
		h1: page.titleFallback.replace(/\s*\|\s*First Calc\s*$/, ''),
		definition: page.descriptionFallback,
		explanatorySections: [],
		engineTables: [],
		methodologySummary:
			page.pageType === 'methodology'
				? page.descriptionFallback
				: undefined,
		assumptions: page.verifiedPresetId
			? [
					`Pattern calculations must use verified preset ${page.verifiedPresetId}.`,
					'Do not invent numeric tables without the domain engine.',
				]
			: [
					'Public claims must be reproducible from the verified domain engine.',
				],
		sources: [],
		internalLinks: page.relatedPageIds.map((pageId) => {
			const related = requireShiftWorkSeoPage(pageId)
			return {
				pageId,
				href: related.route,
				label: related.breadcrumbLabelFallback,
			}
		}),
	}
}

/** Client islands may own interactive calendars; SSR owns the public content. */
export const SHIFT_WORK_CLIENT_ISLAND_BOUNDARIES = {
	interactiveCalendar: 'client',
	patternEditor: 'client',
	overridesUi: 'client',
	publicH1AndDefinitions: 'server',
	engineGeneratedTables: 'server',
	methodologyAndAssumptions: 'server',
	breadcrumbsAndInternalLinks: 'server',
	jsonLd: 'server',
} as const
