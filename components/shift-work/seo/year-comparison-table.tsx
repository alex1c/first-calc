/**
 * Server-rendered pattern comparison tables (Calendar 2027 + compare-schedules).
 * Durations stay pattern-specific — never normalized as equivalent.
 */

import Link from 'next/link'
import {
	PUBLIC_EXAMPLE,
	buildComparisonRows,
	formatDayCount,
	formatMinutesAsHours,
	type ComparisonPresetId,
	type ComparisonRow,
} from '@/lib/shift-work/seo/public-examples'

function formatWeekly (hours: number | null): string {
	if (hours == null) return '—'
	return Number.isInteger(hours) ? String(hours) : hours.toFixed(1)
}

function ComparisonTableBody ({ rows }: { rows: ComparisonRow[] }) {
	return (
		<tbody className="divide-y divide-slate-100">
			{rows.map((row) => (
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
					<td className="px-3 py-2">
						{formatWeekly(row.example.averageNominalWeeklyHours)}
					</td>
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
						{formatMinutesAsHours(row.example.stats.nominalWorkMinutes)}
					</td>
				</tr>
			))}
		</tbody>
	)
}

function ComparisonTableShell ({
	caption,
	rows,
}: {
	caption: string
	rows: ComparisonRow[]
}) {
	return (
		<div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
			<table className="min-w-full text-left text-sm">
				<caption className="sr-only">{caption}</caption>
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
				<ComparisonTableBody rows={rows} />
			</table>
		</div>
	)
}

export function YearComparisonTable ({
	heading = '2027 pattern comparison (shared example)',
	presetIds,
}: {
	heading?: string
	presetIds?: readonly ComparisonPresetId[]
} = {}) {
	const rows = buildComparisonRows(presetIds)

	return (
		<section className="space-y-3" aria-labelledby="year-compare-heading">
			<h2
				id="year-compare-heading"
				className="text-xl font-semibold text-slate-900"
			>
				{heading}
			</h2>
			<p className="text-sm text-slate-600">
				All rows use the same first day of cycle ({PUBLIC_EXAMPLE.anchorDate}),
				timezone ({PUBLIC_EXAMPLE.timezone}), and offset (
				{PUBLIC_EXAMPLE.cycleOffset}). Shift lengths differ by pattern — this
				is not a like-for-like hours comparison. Interactive results on each
				pattern page can differ when you change those settings.
			</p>
			<ComparisonTableShell
				caption="Shared 2027 example comparison across patterns"
				rows={rows}
			/>
		</section>
	)
}

/**
 * Compare-schedules view: group 12h on/off separately from multi-day duties
 * so different duty lengths are not presented as equivalent.
 */
export function CompareSchedulesTables () {
	const rows = buildComparisonRows()
	const onOff = rows.filter((row) => row.group === 'on-off-12h')
	const duties = rows.filter((row) => row.group === 'multi-day-duty')

	return (
		<div className="space-y-8">
			<section className="space-y-3" aria-labelledby="compare-onoff">
				<h2
					id="compare-onoff"
					className="text-xl font-semibold text-slate-900"
				>
					12-hour on/off patterns (shared 2027 example)
				</h2>
				<p className="text-sm text-slate-600">
					These patterns use the same nominal 12-hour daytime duty in the
					verified presets, so cycle shape is the main difference. Shared
					assumptions: first day of cycle {PUBLIC_EXAMPLE.anchorDate}, timezone{' '}
					{PUBLIC_EXAMPLE.timezone}, offset {PUBLIC_EXAMPLE.cycleOffset}.
				</p>
				<ComparisonTableShell
					caption="2027 comparison for 12-hour on/off patterns"
					rows={onOff}
				/>
			</section>

			<section className="space-y-3" aria-labelledby="compare-duty">
				<h2
					id="compare-duty"
					className="text-xl font-semibold text-slate-900"
				>
					Multi-day duty patterns (shared 2027 example)
				</h2>
				<p className="text-sm text-slate-600">
					These rows use different nominal duty lengths (24 h or 48 h). Do not
					treat scheduled-hour totals as a normalized ranking. Overnight and
					multi-day duties can make days with work exceed assignment starts.
				</p>
				<ComparisonTableShell
					caption="2027 comparison for multi-day duty patterns"
					rows={duties}
				/>
			</section>
		</div>
	)
}
