/**
 * Internal links restricted to implemented Shift Work destinations.
 */

import { HardNavLink } from '@/components/hard-nav-link'
import {
	listShiftWorkPagesByReleaseStatus,
	requireShiftWorkSeoPage,
	type ShiftWorkPageId,
} from '@/lib/shift-work/seo'

export function ImplementedShiftWorkLinks ({
	ids,
	heading = 'Related pages',
}: {
	ids: readonly ShiftWorkPageId[]
	heading?: string
}) {
	const implemented = new Set(
		listShiftWorkPagesByReleaseStatus('implemented').map((page) => page.id),
	)
	const links = ids
		.filter((id) => implemented.has(id))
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
							href={page.route}
							className="font-medium text-sky-800 underline-offset-2 hover:underline"
						>
							{page.breadcrumbLabelFallback}
						</HardNavLink>
					</li>
				))}
			</ul>
		</section>
	)
}
