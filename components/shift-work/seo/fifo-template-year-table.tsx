/**
 * SSR year-stats table for one FIFO roster template (Phase 4D).
 */

import { PUBLIC_EXAMPLE } from '@/lib/shift-work/seo/public-examples'
import {
	buildFifoTemplateYearStats,
	type FifoTemplateId,
} from '@/lib/shift-work/fifo'

type FifoTemplateYearTableProps = {
	templateId: FifoTemplateId
}

function hoursFromMinutes (minutes: number): string {
	return (minutes / 60).toFixed(1)
}

export function FifoTemplateYearTable ({
	templateId,
}: FifoTemplateYearTableProps) {
	const row = buildFifoTemplateYearStats(templateId)
	const { stats } = row

	return (
		<figure className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
			<figcaption className="border-b border-slate-100 px-3 py-2 text-sm font-semibold text-slate-900">
				{row.label}
			</figcaption>
			<p className="px-3 pt-2 text-xs text-slate-600">
				Shared assumptions: first day of cycle {PUBLIC_EXAMPLE.anchorDate},
				timezone {PUBLIC_EXAMPLE.timezone}, year {PUBLIC_EXAMPLE.year}. Each
				on-site day is a {row.hoursPerSiteDay}-hour planning interval by default
				— not 24-hour continuous work. Travel days are not modeled. Planning
				template only — not an employer roster or Fair Work calculator.
			</p>
			<table className="mt-2 w-full min-w-[20rem] border-collapse text-left text-sm">
				<caption className="sr-only">
					2027 public-example statistics for {row.label}
				</caption>
				<thead>
					<tr className="border-y border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
						<th scope="col" className="px-3 py-2 font-semibold">
							Metric
						</th>
						<th scope="col" className="px-3 py-2 font-semibold">
							Value
						</th>
					</tr>
				</thead>
				<tbody className="text-slate-800">
					<tr className="border-b border-slate-100">
						<th scope="row" className="px-3 py-2 font-medium">
							On-site / home days
						</th>
						<td className="px-3 py-2">
							{row.siteDays} site / {row.homeDays} home
						</td>
					</tr>
					<tr className="border-b border-slate-100">
						<th scope="row" className="px-3 py-2 font-medium">
							Hours per on-site day
						</th>
						<td className="px-3 py-2">{row.hoursPerSiteDay}</td>
					</tr>
					<tr className="border-b border-slate-100">
						<th scope="row" className="px-3 py-2 font-medium">
							Catalog mirrored
						</th>
						<td className="px-3 py-2">
							{row.catalogMirrored ? 'Yes (verified on/off preset)' : 'No (template only)'}
						</td>
					</tr>
					<tr className="border-b border-slate-100">
						<th scope="row" className="px-3 py-2 font-medium">
							On-site work starts
						</th>
						<td className="px-3 py-2">{stats.assignmentsStartingInRange}</td>
					</tr>
					<tr className="border-b border-slate-100">
						<th scope="row" className="px-3 py-2 font-medium">
							Days with work intervals
						</th>
						<td className="px-3 py-2">{stats.occupiedCivilDates}</td>
					</tr>
					<tr className="border-b border-slate-100">
						<th scope="row" className="px-3 py-2 font-medium">
							Fully free civil days
						</th>
						<td className="px-3 py-2">{stats.fullyFreeCivilDates}</td>
					</tr>
					<tr className="border-b border-slate-100">
						<th scope="row" className="px-3 py-2 font-medium">
							Nominal work hours
						</th>
						<td className="px-3 py-2">
							{hoursFromMinutes(stats.nominalWorkMinutes)}
						</td>
					</tr>
					<tr>
						<th scope="row" className="px-3 py-2 font-medium">
							Elapsed work hours
						</th>
						<td className="px-3 py-2">
							{hoursFromMinutes(stats.elapsedWorkMinutes)}
						</td>
					</tr>
				</tbody>
			</table>
		</figure>
	)
}
