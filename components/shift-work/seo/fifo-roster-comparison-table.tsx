/**
 * Engine-derived FIFO roster cycle comparison for SSR (Phase 6C).
 *
 * Uses the same public-example assumptions as FIFO year tables so workers can
 * compare supported roster cycles without inventing travel, payroll, or fatigue
 * claims. Roster positions stay distinct from occupied / fully free civil dates.
 */

import { HardNavLink } from '@/components/hard-nav-link'
import {
	buildFifoTemplateYearStats,
	FIFO_TEMPLATES,
	type FifoTemplateId,
} from '@/lib/shift-work/fifo'
import { PUBLIC_EXAMPLE } from '@/lib/shift-work/seo/public-examples'

const COMPARED_TEMPLATE_IDS: readonly FifoTemplateId[] = [
	'fifo-7-7',
	'fifo-14-14',
	'fifo-21-21',
	'fifo-28-28',
	'fifo-8-6',
	'fifo-14-7',
]

function hoursFromMinutes (minutes: number): string {
	return (minutes / 60).toFixed(1)
}

function stretchLabel (
	stretch: { lengthDays: number; from: string; to: string } | null,
): string {
	if (!stretch) return 'none'
	return `${stretch.lengthDays} days (${stretch.from}–${stretch.to})`
}

export function FifoRosterComparisonTable () {
	const rows = COMPARED_TEMPLATE_IDS.map((id) => buildFifoTemplateYearStats(id))

	return (
		<figure
			className="overflow-x-auto rounded-lg border border-slate-200 bg-white"
			data-testid="fifo-roster-comparison"
		>
			<figcaption className="border-b border-slate-100 px-3 py-2 text-sm font-semibold text-slate-900">
				Supported FIFO roster cycles — 2027 public example
			</figcaption>
			<p className="px-3 pt-2 text-xs text-slate-600">
				Shared assumptions: first day of cycle {PUBLIC_EXAMPLE.anchorDate},
				timezone {PUBLIC_EXAMPLE.timezone}, reporting period{' '}
				{PUBLIC_EXAMPLE.reportingFrom} to {PUBLIC_EXAMPLE.reportingTo}. Each
				on-site roster day uses a 12-hour planning interval starting 08:00 —
				on-site presence is not treated as 24-hour continuous work. Travel days,
				camp rules, and award compliance are not modeled. 8/6 and 14/7 remain
				editable planning templates only.
			</p>
			<table className="mt-2 w-full min-w-[40rem] border-collapse text-left text-sm">
				<caption className="sr-only">
					Comparison of FIFO roster templates under shared 2027 assumptions
				</caption>
				<thead>
					<tr className="border-y border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
						<th scope="col" className="px-3 py-2 font-semibold">
							Roster cycle
						</th>
						<th scope="col" className="px-3 py-2 font-semibold">
							On-site / home swing
						</th>
						<th scope="col" className="px-3 py-2 font-semibold">
							Work starts
						</th>
						<th scope="col" className="px-3 py-2 font-semibold">
							Days with work
						</th>
						<th scope="col" className="px-3 py-2 font-semibold">
							Fully free days
						</th>
						<th scope="col" className="px-3 py-2 font-semibold">
							Nominal hours
						</th>
						<th scope="col" className="px-3 py-2 font-semibold">
							Longest free stretch
						</th>
						<th scope="col" className="px-3 py-2 font-semibold">
							Catalog status
						</th>
					</tr>
				</thead>
				<tbody className="text-slate-800">
					{rows.map((row) => {
						const meta = FIFO_TEMPLATES.find((item) => item.id === row.templateId)!
						return (
							<tr
								key={row.templateId}
								className="border-b border-slate-100 align-top"
							>
								<th scope="row" className="px-3 py-2 font-medium">
									{row.label}
								</th>
								<td className="px-3 py-2">
									{meta.siteDays} on-site / {meta.homeDays} home
								</td>
								<td className="px-3 py-2">
									{row.stats.assignmentsStartingInRange}
								</td>
								<td className="px-3 py-2">{row.stats.occupiedCivilDates}</td>
								<td className="px-3 py-2">{row.stats.fullyFreeCivilDates}</td>
								<td className="px-3 py-2">
									{hoursFromMinutes(row.stats.nominalWorkMinutes)}
								</td>
								<td className="px-3 py-2">
									{stretchLabel(row.stats.longestFullyFreeStretch)}
								</td>
								<td className="px-3 py-2">
									{row.catalogMirrored
										? 'Verified on/off pattern page'
										: 'Template only'}
								</td>
							</tr>
						)
					})}
				</tbody>
			</table>
			<p className="px-3 py-2 text-xs text-slate-600">
				Open the interactive tool to change the roster cycle, first day of
				cycle, timezone, or on-site hours:{' '}
				<HardNavLink
					href="/shift-work/fifo/calendar"
					className="font-medium text-teal-800 underline-offset-2 hover:underline"
				>
					FIFO roster calendar
				</HardNavLink>
				. Methodology for assignment starts, occupied dates, and fully free
				dates:{' '}
				<HardNavLink
					href="/shift-work/methodology"
					className="font-medium text-teal-800 underline-offset-2 hover:underline"
				>
					Shift Work methodology
				</HardNavLink>
				.
			</p>
		</figure>
	)
}
