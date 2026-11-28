/**
 * Server-rendered example schedule statistics for Shift Work SEO pages.
 */

import {
	PUBLIC_EXAMPLE,
	buildPublicExampleStats,
	formatDayCount,
	formatMinutesAsHours,
} from '@/lib/shift-work/seo/public-examples'

export function EngineStatsPanel ({
	presetId,
	title = 'Example schedule statistics for 2027',
}: {
	presetId: string
	title?: string
}) {
	const example = buildPublicExampleStats(presetId)
	const { stats } = example
	const stretch = stats.longestFullyFreeStretch

	return (
		<section className="space-y-3" aria-labelledby="engine-stats-heading">
			<h2
				id="engine-stats-heading"
				className="text-xl font-semibold text-slate-900"
			>
				{title}
			</h2>
			<p className="text-sm text-slate-600">
				These figures come from one fixed example schedule (first day of cycle{' '}
				{PUBLIC_EXAMPLE.anchorDate}, timezone {PUBLIC_EXAMPLE.timezone}). They
				are not universal totals for every worker on this pattern. Your
				interactive calendar may show different year results when you change
				the first day of cycle, offset, or timezone.
			</p>
			<div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
				<table className="min-w-full text-left text-sm">
					<caption className="sr-only">
						{title} for {presetId}
					</caption>
					<thead className="bg-slate-50 text-slate-700">
						<tr>
							<th scope="col" className="px-3 py-2 font-semibold">
								Metric
							</th>
							<th scope="col" className="px-3 py-2 font-semibold">
								Value
							</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-slate-100">
						<tr>
							<th scope="row" className="px-3 py-2 font-medium">
								Shifts starting in {PUBLIC_EXAMPLE.year}
							</th>
							<td className="px-3 py-2">
								{stats.assignmentsStartingInRange}
							</td>
						</tr>
						<tr>
							<th scope="row" className="px-3 py-2 font-medium">
								Days with work
							</th>
							<td className="px-3 py-2">{stats.occupiedCivilDates}</td>
						</tr>
						<tr>
							<th scope="row" className="px-3 py-2 font-medium">
								Full days off
							</th>
							<td className="px-3 py-2">{stats.fullyFreeCivilDates}</td>
						</tr>
						<tr>
							<th scope="row" className="px-3 py-2 font-medium">
								Scheduled work hours
							</th>
							<td className="px-3 py-2">
								{formatMinutesAsHours(stats.nominalWorkMinutes)}
							</td>
						</tr>
						<tr>
							<th scope="row" className="px-3 py-2 font-medium">
								Elapsed work hours
							</th>
							<td className="px-3 py-2">
								{formatMinutesAsHours(stats.elapsedWorkMinutes)}
							</td>
						</tr>
						<tr>
							<th scope="row" className="px-3 py-2 font-medium">
								Elapsed hours inside the year window
							</th>
							<td className="px-3 py-2">
								{formatMinutesAsHours(stats.clippedElapsedWorkMinutes)}
							</td>
						</tr>
						<tr>
							<th scope="row" className="px-3 py-2 font-medium">
								Night shifts starting in the year
							</th>
							<td className="px-3 py-2">{stats.nightShiftCount}</td>
						</tr>
						<tr>
							<th scope="row" className="px-3 py-2 font-medium">
								Longest stretch of full days off
							</th>
							<td className="px-3 py-2">
								{stretch
									? `${formatDayCount(stretch.lengthDays)} (${stretch.from} → ${stretch.to})`
									: 'None'}
							</td>
						</tr>
					</tbody>
				</table>
			</div>
			<ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">
				{example.assumptions.map((item) => (
					<li key={item}>{item}</li>
				))}
			</ul>
		</section>
	)
}

export function PatternKeyFacts ({ presetId }: { presetId: string }) {
	const example = buildPublicExampleStats(presetId)
	const weekly =
		example.averageNominalWeeklyHours == null
			? '—'
			: Number.isInteger(example.averageNominalWeeklyHours)
				? String(example.averageNominalWeeklyHours)
				: example.averageNominalWeeklyHours.toFixed(1)

	return (
		<section
			className="rounded-lg border border-slate-200 bg-white p-4"
			aria-labelledby="key-facts-heading"
		>
			<h2
				id="key-facts-heading"
				className="text-lg font-semibold text-slate-900"
			>
				Key facts
			</h2>
			<dl className="mt-3 grid gap-3 sm:grid-cols-2 text-sm">
				<div>
					<dt className="font-medium text-slate-700">Cycle length</dt>
					<dd className="text-slate-900">
						{formatDayCount(example.cycleLength)}
					</dd>
				</div>
				<div>
					<dt className="font-medium text-slate-700">Work / rest rotation</dt>
					<dd className="text-slate-900">{example.workRestLabel}</dd>
				</div>
				<div>
					<dt className="font-medium text-slate-700">
						Nominal shift duration
					</dt>
					<dd className="text-slate-900">
						{example.nominalHoursPerWorkDay == null
							? '—'
							: `${example.nominalHoursPerWorkDay} hours`}
						{example.breakMinutes > 0
							? ` (breaks recorded as ${example.breakMinutes} minutes; not deducted from elapsed hours in the current calculator)`
							: ' (no unpaid break deducted in this preset)'}
					</dd>
				</div>
				<div>
					<dt className="font-medium text-slate-700">
						Average nominal weekly hours
					</dt>
					<dd className="text-slate-900">
						{weekly} hours/week from the cycle formula — not payroll hours
					</dd>
				</div>
			</dl>
			<p className="mt-3 text-xs text-slate-600">
				Example timezone for published tables: {PUBLIC_EXAMPLE.timezone}. Work
				start positions are not the same thing as calendar days that contain
				any work time.
			</p>
		</section>
	)
}

export function CycleTable ({ presetId }: { presetId: string }) {
	const example = buildPublicExampleStats(presetId)
	const presetCycle = example.schedule.cycle
	const defs = example.schedule.shiftDefinitions

	return (
		<section className="space-y-3" aria-labelledby="cycle-table-heading">
			<h2
				id="cycle-table-heading"
				className="text-xl font-semibold text-slate-900"
			>
				How the cycle is built
			</h2>
			<p className="text-sm text-slate-600">
				The repeating cycle has {formatDayCount(example.cycleLength)}:{' '}
				{example.workPositions} work start{' '}
				{example.workPositions === 1 ? 'position' : 'positions'} and{' '}
				{example.offPositions}{' '}
				{example.offPositions === 1 ? 'position' : 'positions'} without a new
				shift start. A position without a new start is not automatically a full
				day off if a long duty from an earlier day is still running.
			</p>
			<div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
				<table className="min-w-full text-left text-sm">
					<caption className="sr-only">
						Ordered cycle positions for {presetId}
					</caption>
					<thead className="bg-slate-50 text-slate-700">
						<tr>
							<th scope="col" className="px-3 py-2 font-semibold">
								Position
							</th>
							<th scope="col" className="px-3 py-2 font-semibold">
								Type
							</th>
							<th scope="col" className="px-3 py-2 font-semibold">
								Start
							</th>
							<th scope="col" className="px-3 py-2 font-semibold">
								Scheduled length
							</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-slate-100">
						{presetCycle.map((shiftId, index) => {
							const def = defs.find((item) => item.id === shiftId)
							return (
								<tr key={`${shiftId}-${index}`}>
									<th scope="row" className="px-3 py-2 font-medium">
										{index + 1}
									</th>
									<td className="px-3 py-2">
										{def?.countsAsWork ? def.kind : 'no new start'}
									</td>
									<td className="px-3 py-2">{def?.startTime ?? '—'}</td>
									<td className="px-3 py-2">
										{def?.countsAsWork
											? `${formatMinutesAsHours(def.nominalDurationMinutes ?? 0)} h`
											: '—'}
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
