/**
 * SSR year-stats table for one nurse planning template (Phase 4C).
 */

import { PUBLIC_EXAMPLE } from '@/lib/shift-work/seo/public-examples'
import {
	buildNurseTemplateYearStats,
	type NurseTemplateId,
} from '@/lib/shift-work/nurse'

type NurseTemplateYearTableProps = {
	templateId: NurseTemplateId
}

function hoursFromMinutes (minutes: number): string {
	return (minutes / 60).toFixed(1)
}

export function NurseTemplateYearTable ({
	templateId,
}: NurseTemplateYearTableProps) {
	const row = buildNurseTemplateYearStats(templateId)
	const { stats } = row

	return (
		<figure className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
			<figcaption className="border-b border-slate-100 px-3 py-2 text-sm font-semibold text-slate-900">
				{row.label}
			</figcaption>
			<p className="px-3 pt-2 text-xs text-slate-600">
				Shared assumptions: first day of cycle {PUBLIC_EXAMPLE.anchorDate},
				timezone {PUBLIC_EXAMPLE.timezone}, year {PUBLIC_EXAMPLE.year}. Planning
				template only — not an employer roster.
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
							Hours per shift
						</th>
						<td className="px-3 py-2">{row.hoursPerShift}</td>
					</tr>
					<tr className="border-b border-slate-100">
						<th scope="row" className="px-3 py-2 font-medium">
							Rotation style
						</th>
						<td className="px-3 py-2 capitalize">{row.rotation}</td>
					</tr>
					<tr className="border-b border-slate-100">
						<th scope="row" className="px-3 py-2 font-medium">
							Overnight example
						</th>
						<td className="px-3 py-2">
							{row.includesOvernight ? 'Yes' : 'No'}
						</td>
					</tr>
					<tr className="border-b border-slate-100">
						<th scope="row" className="px-3 py-2 font-medium">
							Shift starts
						</th>
						<td className="px-3 py-2">{stats.assignmentsStartingInRange}</td>
					</tr>
					<tr className="border-b border-slate-100">
						<th scope="row" className="px-3 py-2 font-medium">
							Days with work
						</th>
						<td className="px-3 py-2">{stats.occupiedCivilDates}</td>
					</tr>
					<tr className="border-b border-slate-100">
						<th scope="row" className="px-3 py-2 font-medium">
							Fully free days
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
							Night shift starts
						</th>
						<td className="px-3 py-2">{stats.nightShiftCount}</td>
					</tr>
				</tbody>
			</table>
		</figure>
	)
}
