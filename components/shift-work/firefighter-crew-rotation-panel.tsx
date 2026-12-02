'use client'

/**
 * Collapsible all-crew month matrix for firefighter planning (Phase 4B.1 / 4E.3).
 *
 * Reference view of the standard base crew rotation only — personal overrides
 * and custom shift-time changes on the main calendar are excluded.
 * Distinguishes duty starts from carry-in occupancy. Sharing a civil date
 * does not imply overlapping half-open duty intervals.
 */

import { useMemo } from 'react'
import {
	buildFirefighterCrewMonthMatrix,
	listFirefighterCrewLabels,
	type FirefighterCrewDayKind,
	type FirefighterCrewLabel,
	type FirefighterPresetId,
} from '@/lib/shift-work/firefighter/crew'

type Translate = (
	key: string,
	params?: Record<string, string | number>,
) => string

const CREW_HEADER_CLASS: Record<string, string> = {
	A: 'bg-sky-100 text-sky-950 dark:bg-sky-950/50 dark:text-sky-50',
	B: 'bg-teal-100 text-teal-950 dark:bg-teal-950/50 dark:text-teal-50',
	C: 'bg-indigo-100 text-indigo-950 dark:bg-indigo-950/50 dark:text-indigo-50',
	D: 'bg-amber-100 text-amber-950 dark:bg-amber-950/50 dark:text-amber-50',
}

function cellClass (kind: FirefighterCrewDayKind, active: boolean): string {
	const ring = active
		? 'ring-1 ring-inset ring-slate-500 dark:ring-slate-300'
		: ''
	if (kind === 'start') {
		return `bg-sky-200 text-sky-950 dark:bg-sky-800 dark:text-sky-50 ${ring}`
	}
	if (kind === 'carry') {
		return `bg-sky-50 text-sky-900 dark:bg-sky-950/40 dark:text-sky-100 ${ring}`
	}
	return `bg-emerald-50/70 text-emerald-950 dark:bg-emerald-950/20 dark:text-emerald-100 ${ring}`
}

function kindLabel (kind: FirefighterCrewDayKind, t: Translate): string {
	if (kind === 'start') return t('shift-work/ui.firefighter.startShort')
	if (kind === 'carry') return t('shift-work/ui.firefighter.carryShort')
	return t('shift-work/ui.firefighter.freeShort')
}

export type FirefighterCrewRotationPanelProps = {
	presetId: FirefighterPresetId
	anchorDate: string
	timezone: string
	year: number
	month: number
	activeCrewLabel: FirefighterCrewLabel | null
	t: Translate
}

export function FirefighterCrewRotationPanel ({
	presetId,
	anchorDate,
	timezone,
	year,
	month,
	activeCrewLabel,
	t,
}: FirefighterCrewRotationPanelProps) {
	const crewLabels = useMemo(
		() => listFirefighterCrewLabels(presetId),
		[presetId],
	)

	const matrix = useMemo(() => {
		try {
			return buildFirefighterCrewMonthMatrix({
				presetId,
				anchorDate,
				timezone,
				year,
				month,
			})
		} catch {
			return null
		}
	}, [presetId, anchorDate, timezone, year, month])

	const inMonth = matrix?.filter((cell) => cell.inCurrentMonth) ?? []

	return (
		<details
			className="rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
			data-testid="firefighter-all-crew-overview"
			data-crew-count={crewLabels.length}
		>
			<summary className="cursor-pointer list-none px-3 py-2.5 text-sm font-semibold text-slate-900 marker:content-none dark:text-slate-50 [&::-webkit-details-marker]:hidden">
				<span className="inline-flex items-center gap-2">
					<span aria-hidden className="text-slate-500">
						▸
					</span>
					<span id="firefighter-all-crew-heading">
						{t('shift-work/ui.firefighter.allCrewTitle')}
					</span>
				</span>
				<span className="mt-0.5 block pl-5 text-xs font-normal text-slate-600 dark:text-slate-300">
					{t('shift-work/ui.firefighter.allCrewSummary')}
				</span>
			</summary>

			<div className="space-y-2 border-t border-slate-100 px-3 pb-3 pt-2 dark:border-slate-800">
				<p className="text-xs text-slate-600 dark:text-slate-300">
					{t('shift-work/ui.firefighter.allCrewHelp', {
						month,
						year,
					})}
				</p>
				<p
					className="text-xs text-slate-600 dark:text-slate-300"
					data-testid="firefighter-crew-matrix-reference-note"
				>
					{t('shift-work/ui.firefighter.allCrewReferenceNote')}
				</p>
				<p className="text-xs text-slate-500 dark:text-slate-400">
					{t('shift-work/ui.firefighter.allCrewHandoverNote')}
				</p>
				<ul className="flex flex-wrap gap-3 text-xs text-slate-600 dark:text-slate-300">
					<li>
						<span className="mr-1 inline-block rounded px-1.5 py-0.5 bg-sky-200 dark:bg-sky-800">
							{t('shift-work/ui.firefighter.startShort')}
						</span>
						{t('shift-work/ui.firefighter.legendStart')}
					</li>
					<li>
						<span className="mr-1 inline-block rounded px-1.5 py-0.5 bg-sky-50 dark:bg-sky-950/40">
							{t('shift-work/ui.firefighter.carryShort')}
						</span>
						{t('shift-work/ui.firefighter.legendCarry')}
					</li>
					<li>
						<span className="mr-1 inline-block rounded px-1.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/20">
							{t('shift-work/ui.firefighter.freeShort')}
						</span>
						{t('shift-work/ui.firefighter.legendFree')}
					</li>
				</ul>

				{matrix == null ? (
					<p
						role="alert"
						className="text-sm text-red-800 dark:text-red-200"
					>
						{t('shift-work/ui.firefighter.allCrewError')}
					</p>
				) : (
					<div className="overflow-x-auto">
						<table className="min-w-full border-collapse text-left text-xs sm:text-sm">
							<caption className="sr-only">
								{t('shift-work/ui.firefighter.allCrewCaption', {
									month,
									year,
								})}
							</caption>
							<thead>
								<tr className="border-b border-slate-200 dark:border-slate-700">
									<th scope="col" className="py-1.5 pr-3 font-semibold">
										{t('shift-work/ui.firefighter.dayColumn')}
									</th>
									{crewLabels.map((label) => (
										<th
											key={label}
											scope="col"
											className={[
												'px-2 py-1.5 font-semibold',
												CREW_HEADER_CLASS[label] ??
													'text-slate-800 dark:text-slate-100',
												activeCrewLabel === label
													? 'underline decoration-2'
													: '',
											].join(' ')}
										>
											{t('shift-work/ui.firefighter.crewColumn', {
												label,
											})}
										</th>
									))}
								</tr>
							</thead>
							<tbody>
								{inMonth.map((cell) => (
									<tr
										key={cell.date}
										className="border-b border-slate-100 dark:border-slate-800"
									>
										<th
											scope="row"
											className="whitespace-nowrap py-1 pr-3 font-medium text-slate-700 dark:text-slate-200"
										>
											{cell.date}
										</th>
										{crewLabels.map((label) => {
											const kind =
												cell.crewKinds[label] ?? 'free'
											return (
												<td
													key={label}
													className={[
														'px-2 py-1 tabular-nums',
														cellClass(
															kind,
															activeCrewLabel === label,
														),
													].join(' ')}
												>
													{kindLabel(kind, t)}
												</td>
											)
										})}
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}
			</div>
		</details>
	)
}
