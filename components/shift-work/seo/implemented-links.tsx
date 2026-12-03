/**
 * Internal links restricted to implemented Shift Work destinations.
 * Locale-aware paths (Phase 6D) — only link pages available in the locale.
 */

import { HardNavLink } from '@/components/hard-nav-link'
import type { RoutingLocale } from '@/lib/i18n'
import { isShiftWorkPageAvailableInLocale } from '@/lib/shift-work/i18n/access'
import { resolveShiftWorkLocalePath } from '@/lib/shift-work/i18n/routes'
import {
	listShiftWorkShippedPages,
	requireShiftWorkSeoPage,
	resolveShiftWorkBreadcrumbLabel,
	type ShiftWorkPageId,
} from '@/lib/shift-work/seo'

export function ImplementedShiftWorkLinks ({
	ids,
	heading = 'Related pages',
	locale = 'en',
}: {
	ids: readonly ShiftWorkPageId[]
	heading?: string
	locale?: RoutingLocale
}) {
	// Include both pre-index (implemented) and indexed (release-approved) pages.
	const shipped = new Set(
		listShiftWorkShippedPages().map((page) => page.id),
	)
	const links = ids
		.filter((id) => shipped.has(id))
		.filter((id) => isShiftWorkPageAvailableInLocale(id, locale))
		.map((id) => requireShiftWorkSeoPage(id))

	if (links.length === 0) return null

	return (
		<section className="space-y-2" aria-labelledby="related-shift-work">
			<h2
				id="related-shift-work"
				className="text-xl font-semibold text-slate-900"
			>
				{heading}
			</h2>
			<ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
				{links.map((page) => (
					<li key={page.id}>
						<HardNavLink
							href={resolveShiftWorkLocalePath(page, locale)}
							className="font-medium text-sky-800 underline-offset-2 hover:underline"
						>
							{resolveShiftWorkBreadcrumbLabel(page, locale)}
						</HardNavLink>
					</li>
				))}
			</ul>
		</section>
	)
}
