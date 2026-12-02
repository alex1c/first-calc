/**
 * SSR table of reproducible public-example year stats for firefighter crews.
 */

import {
	buildFirefighterCrewYearStats,
	type FirefighterPresetId,
} from '@/lib/shift-work/firefighter/crew'
import { PUBLIC_EXAMPLE } from '@/lib/shift-work/seo/public-examples'

const PRESET_LABELS: Record<FirefighterPresetId, string> = {
	'24-on-48-off': '24/48',
	'48-on-96-off': '48/96',
	'24-on-72-off': '24/72',
}

export function FirefighterCrewYearTable ({
	presetId,
}: {
	presetId: FirefighterPresetId
}) {
	const rows = buildFirefighterCrewYearStats(presetId)

	return (
		<section
			className="space-y-2"
			aria-labelledby={`ff-crew-year-${presetId}`}
		>
			<h3
				id={`ff-crew-year-${presetId}`}
				className="text-lg font-semibold text-slate-900"
			>
				{PRESET_LABELS[presetId]} — crew comparison (
				{PUBLIC_EXAMPLE.year} UTC example)
			</h3>
			<p className="text-sm text-slate-600">
				Shared assumptions: first day of cycle {PUBLIC_EXAMPLE.anchorDate},
				timezone {PUBLIC_EXAMPLE.timezone}, catalog start time 08:00. Crew
				letters map to the verified cycle offsets for this preset (
				{rows
					.map((row) => `${row.crewLabel}=${row.cycleOffset}`)
					.join(', ')}
				). Figures change when those inputs change.
			</p>
			<div className="overflow-x-auto">
				<table className="min-w-full border-collapse text-left text-sm">
					<thead>
						<tr className="border-b border-slate-200">
							<th scope="col" className="py-2 pr-3 font-semibold">
								Crew
							</th>
							<th scope="col" className="px-2 py-2 font-semibold">
								Cycle offset
							</th>
							<th scope="col" className="px-2 py-2 font-semibold">
								Duty starts
							</th>
							<th scope="col" className="px-2 py-2 font-semibold">
								Days with work
							</th>
							<th scope="col" className="px-2 py-2 font-semibold">
								Fully free days
							</th>
						</tr>
					</thead>
					<tbody>
						{rows.map((row) => (
							<tr
								key={row.crewLabel}
								className="border-b border-slate-100"
							>
								<th scope="row" className="py-2 pr-3 font-medium">
									Crew {row.crewLabel}
								</th>
								<td className="px-2 py-2 tabular-nums">
									{row.cycleOffset}
								</td>
								<td className="px-2 py-2 tabular-nums">
									{row.stats.assignmentsStartingInRange}
								</td>
								<td className="px-2 py-2 tabular-nums">
									{row.stats.occupiedCivilDates}
								</td>
								<td className="px-2 py-2 tabular-nums">
									{row.stats.fullyFreeCivilDates}
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</section>
	)
}
