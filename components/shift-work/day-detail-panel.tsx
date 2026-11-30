'use client'

/**
 * Phase 2B day details: Am I Working lookup + assignment-date overrides.
 */

import type { DayLookupResult } from '@/lib/shift-work/ui-date-lookup'
import type { ShiftDefinition } from '@/lib/shift-work/domain'

type Translate = (
	key: string,
	params?: Record<string, string | number>,
) => string

type DayDetailPanelProps = {
	lookup: DayLookupResult | null
	/** Distinct from “no selection” — calculation failure for the selected date. */
	lookupError?: string | null
	workDefinitions: ShiftDefinition[]
	error: string | null
	t: Translate
	onCancelAssignment: () => void
	onRestoreCycle: () => void
	onReplaceWith: (shiftDefinitionId: string) => void
}

function formatReadableDate (iso: string): string {
	const [y, m, d] = iso.split('-').map(Number)
	if (!y || !m || !d) return iso
	return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en', {
		weekday: 'short',
		month: 'short',
		day: 'numeric',
		year: 'numeric',
		timeZone: 'UTC',
	})
}

export function DayDetailPanel ({
	lookup,
	lookupError = null,
	workDefinitions,
	error,
	t,
	onCancelAssignment,
	onRestoreCycle,
	onReplaceWith,
}: DayDetailPanelProps) {
	return (
		<section className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
			<h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
				{t('shift-work/ui.lookup.title')}
			</h2>

			{lookupError ? (
				<p
					role="alert"
					data-testid="shift-work-lookup-error"
					className="mt-2 text-sm text-red-800 dark:text-red-200"
				>
					{t('shift-work/ui.lookup.failed')}: {lookupError}
				</p>
			) : !lookup ? (
				<p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
					{t('shift-work/ui.calendar.noSelection')}
				</p>
			) : (
				<div className="mt-2 space-y-2 text-sm text-slate-700 dark:text-slate-200">
					<p>
						<strong>{formatReadableDate(lookup.date)}</strong>
					</p>
					<p>
						{lookup.projection.isFullyFree
							? t('shift-work/ui.lookup.fullyFree')
							: t('shift-work/ui.lookup.occupied')}
					</p>
					{lookup.projection.hasAssignmentStart && (
						<p>
							{t('shift-work/ui.lookup.startsThisDay')}:{' '}
							{lookup.effective.shiftDefinition.shortName}
							{lookup.startingInterval
								? ` (${lookup.startingInterval.startLocal.time}–${lookup.startingInterval.endLocal.time})`
								: ''}
						</p>
					)}
					{lookup.projection.hasCarryIn && (
						<p className="text-sky-900 dark:text-sky-200">
							{t('shift-work/ui.lookup.carryInNote')}
						</p>
					)}
					{lookup.effective.isOverridden && (
						<p className="text-amber-900 dark:text-amber-200">
							{t('shift-work/ui.override.active')}
						</p>
					)}

					{lookup.occupyingIntervals.length > 0 && (
						<ul className="space-y-1 border-t border-slate-100 pt-2 text-xs dark:border-slate-800">
							{lookup.occupyingIntervals.map((interval) => (
								<li key={interval.assignmentId}>
									{interval.assignmentDate === lookup.date
										? t('shift-work/ui.lookup.intervalStart', {
												time: interval.startLocal.time,
											})
										: t('shift-work/ui.lookup.intervalCarry', {
												from: interval.assignmentDate,
												time: interval.startLocal.time,
											})}
									{' '}
									→ {interval.endLocal.date} {interval.endLocal.time}
								</li>
							))}
						</ul>
					)}

					<div className="border-t border-slate-100 pt-2 dark:border-slate-800">
						<p className="mb-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
							{t('shift-work/ui.override.title')}
						</p>
						<p className="mb-2 text-xs text-slate-500 dark:text-slate-400">
							{t('shift-work/ui.override.semantics')}
						</p>
						<div className="flex flex-wrap gap-1.5">
							<button
								type="button"
								className="rounded border border-slate-300 px-2 py-1 text-xs dark:border-slate-600"
								onClick={onCancelAssignment}
							>
								{t('shift-work/ui.override.cancel')}
							</button>
							<button
								type="button"
								className="rounded border border-slate-300 px-2 py-1 text-xs dark:border-slate-600"
								onClick={onRestoreCycle}
							>
								{t('shift-work/ui.override.restore')}
							</button>
						</div>
						{workDefinitions.length > 0 && (
							<label className="mt-2 block text-xs">
								<span className="mb-1 block text-slate-600 dark:text-slate-300">
									{t('shift-work/ui.override.replaceWith')}
								</span>
								<select
									className="w-full rounded border border-slate-300 px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-950"
									defaultValue=""
									onChange={(e) => {
										if (e.target.value) {
											onReplaceWith(e.target.value)
											e.target.value = ''
										}
									}}
								>
									<option value="">
										{t('shift-work/ui.override.chooseShift')}
									</option>
									{workDefinitions.map((def) => (
										<option key={def.id} value={def.id}>
											{def.shortName}
											{def.startTime ? ` (${def.startTime})` : ''}
										</option>
									))}
								</select>
							</label>
						)}
					</div>
				</div>
			)}

			{error && (
				<p role="alert" className="mt-2 text-sm text-red-800">
					{error}
				</p>
			)}
		</section>
	)
}
