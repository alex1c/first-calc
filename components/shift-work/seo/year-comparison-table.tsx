/**
 * Server-rendered pattern comparison for the Calendar 2027 page.
 * Durations stay pattern-specific — never normalized as equivalent.
 */

import Link from 'next/link'
import {
	PUBLIC_EXAMPLE,
	buildComparisonRows,
	formatDayCount,
	formatMinutesAsHours,
} from '@/lib/shift-work/seo/public-examples'

export function YearComparisonTable () {
	const rows = buildComparisonRows()

	return (
		<section className="space-y-3" aria-labelledby="year-compare-heading">
			<h2
				id="year-compare-heading"
				className="text-xl font-semibold text-slate-900"
			>
				2027 pattern comparison (shared example)
			</h2>
			<p className="text-sm text-slate-600">
				All rows use the same first day of cycle ({PUBLIC_EXAMPLE.anchorDate}),
				timezone ({PUBLIC_EXAMPLE.timezone}), and offset (
				{PUBLIC_EXAMPLE.cycleOffset}). Shift lengths differ by pattern — this
				is not a like-for-like hours comparison. Interactive results on each
				pattern page can differ when you change those settings.
			</p>
			<div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
				<table className="min-w-full text-left text-sm">
					<caption className="sr-only">
						Shared 2027 example comparison across implemented patterns
					</caption>
					<thead className="bg-slate-50 text-slate-700">
						<tr>
							<th scope="col" className="px-3 py-2 font-semibold">
								Pattern
							</th>
							<th scope="col" className="px-3 py-2 font-semibold">
								Cycle
							</th>
							<th scope="col" className="px-3 py-2 font-semibold">
								Nominal duty
							</th>
							<th scope="col" className="px-3 py-2 font-semibold">
								Avg weekly hrs
							</th>
							<th scope="col" className="px-3 py-2 font-semibold">
								Starts in 2027
							</th>
							<th scope="col" className="px-3 py-2 font-semibold">
								Days with work
							</th>
							<th scope="col" className="px-3 py-2 font-semibold">
								Full days off
							</th>
							<th scope="col" className="px-3 py-2 font-semibold">
								Scheduled hours
							</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-slate-100">
						{rows.map((row) => {
							const weekly =
								row.example.averageNominalWeeklyHours == null
									? '—'
									: Number.isInteger(row.example.averageNominalWeeklyHours)
										? String(row.example.averageNominalWeeklyHours)
										: row.example.averageNominalWeeklyHours.toFixed(1)
							return (
								<tr key={row.presetId}>
									<th scope="row" className="px-3 py-2 font-medium">
										<Link
											href={row.href}
											className="text-blue-700 underline-offset-2 hover:underline"
										>
											{row.label}
										</Link>
									</th>
									<td className="px-3 py-2">
										{formatDayCount(row.example.cycleLength)}
									</td>
									<td className="px-3 py-2">
										{row.example.nominalHoursPerWorkDay == null
											? '—'
											: `${row.example.nominalHoursPerWorkDay} h`}
									</td>
									<td className="px-3 py-2">{weekly}</td>
									<td className="px-3 py-2">
										{row.example.stats.assignmentsStartingInRange}
									</td>
									<td className="px-3 py-2">
										{row.example.stats.occupiedCivilDates}
									</td>
									<td className="px-3 py-2">
										{row.example.stats.fullyFreeCivilDates}
									</td>
									<td className="px-3 py-2">
										{formatMinutesAsHours(
											row.example.stats.nominalWorkMinutes,
										)}
									</td>
								</tr>
							)
						})}
					</tbody>
				</table>
			</div>
		</section>
	)
}
