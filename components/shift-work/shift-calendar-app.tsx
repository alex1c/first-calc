'use client'

/**
 * Phase 2A.1 Shift Work calendar — polished calendar-first UI.
 * All date/cycle/statistics math delegates to lib/shift-work/domain.
 */

import { useMemo, useRef, useState } from 'react'
import {
	listReleasablePresets,
	projectMonthCalendar,
	projectYearCalendar,
	computeScheduleStatistics,
	ShiftWorkDomainError,
	type CalendarDayProjection,
	type WorkSchedule,
} from '@/lib/shift-work/domain'
import { useClientT } from '@/lib/i18n/useClientT'
import { SHIFT_WORK_REAL_DATA_ENABLED } from '@/lib/shift-work/privacy'
import {
	buildScheduleFromUiConfig,
	isCustomizedPresetConfig,
	presetDefaultDurationHours,
	type ShiftCalendarConfig,
} from '@/lib/shift-work/ui-schedule-config'

const SHIFT_WORK_NS = ['shift-work/ui'] as const

const COMMON_TIMEZONES = [
	'UTC',
	'America/New_York',
	'America/Chicago',
	'America/Denver',
	'America/Los_Angeles',
	'America/Sao_Paulo',
	'Europe/London',
	'Europe/Berlin',
	'Europe/Moscow',
	'Asia/Dubai',
	'Asia/Kolkata',
	'Asia/Kathmandu',
	'Asia/Singapore',
	'Asia/Tokyo',
	'Australia/Sydney',
	'Pacific/Auckland',
	'Pacific/Honolulu',
	'Pacific/Kiritimati',
] as const

const MONTH_OPTIONS = [
	'January',
	'February',
	'March',
	'April',
	'May',
	'June',
	'July',
	'August',
	'September',
	'October',
	'November',
	'December',
] as const

type ViewMode = 'month' | 'year'
type Translate = (
	key: string,
	params?: Record<string, string | number>,
) => string

function suggestedTimezone (): string {
	try {
		return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
	} catch {
		return 'UTC'
	}
}

function todayIso (): string {
	const now = new Date()
	return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function dayNumber (iso: string): number {
	return Number(iso.slice(-2))
}

function formatReadableDate (iso: string): string {
	const [y, m, d] = iso.split('-').map(Number)
	if (!y || !m || !d) return iso
	return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en', {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
		timeZone: 'UTC',
	})
}

function cellStatusLabel (
	cell: CalendarDayProjection,
	t: Translate,
): string {
	if (!cell.isOccupied) return t('shift-work/ui.calendar.fullyFree')
	if (cell.hasCarryIn && !cell.hasAssignmentStart) {
		return t('shift-work/ui.calendar.carryIn')
	}
	return t('shift-work/ui.calendar.occupied')
}

/** Shared work / free / adjacent visual tokens (theme-aware Tailwind). */
function daySurfaceClass (
	cell: CalendarDayProjection,
	options: { compact?: boolean } = {},
): string {
	const compact = options.compact === true
	if (!cell.inCurrentMonth) {
		return compact
			? 'bg-slate-100/80 text-slate-400 dark:bg-slate-800/60 dark:text-slate-500'
			: 'bg-slate-50 text-slate-400 dark:bg-slate-900/40 dark:text-slate-500'
	}
	if (cell.isOccupied) {
		return compact
			? 'bg-sky-100 text-sky-950 dark:bg-sky-900/50 dark:text-sky-100'
			: 'bg-sky-100 text-sky-950 dark:bg-sky-900/40 dark:text-sky-50'
	}
	return compact
		? 'bg-emerald-50 text-emerald-950 dark:bg-emerald-900/40 dark:text-emerald-100'
		: 'bg-emerald-50 text-emerald-950 dark:bg-emerald-950/30 dark:text-emerald-50'
}

export function ShiftCalendarApp () {
	const t = useClientT('en', SHIFT_WORK_NS)
	const releasable = useMemo(() => listReleasablePresets(), [])
	const [config, setConfig] = useState<ShiftCalendarConfig>(() => ({
		presetId: '2-on-2-off',
		anchorDate: '2026-01-01',
		cycleOffset: 0,
		startTime: '08:00',
		durationHours: 12,
		timezone: suggestedTimezone(),
	}))
	const [view, setView] = useState<ViewMode>('month')
	const [cursor, setCursor] = useState(() => {
		const iso = todayIso()
		const [y, m] = iso.split('-').map(Number)
		return { year: y!, month: m! }
	})
	const [selectedDate, setSelectedDate] = useState<string | null>(null)
	const [shareStatus, setShareStatus] = useState<string | null>(null)
	const [advancedOpen, setAdvancedOpen] = useState(false)
	const lastValid = useRef<WorkSchedule | null>(null)
	const today = todayIso()

	// Intentionally omit `t` from deps — useClientT returns a new function each render.
	const schedule = useMemo(() => {
		try {
			const next = buildScheduleFromUiConfig(config)
			lastValid.current = next
			return { ok: true as const, value: next }
		} catch (err) {
			const message =
				err instanceof ShiftWorkDomainError
					? err.message
					: 'INVALID_CONFIGURATION'
			return { ok: false as const, message, value: lastValid.current }
		}
	}, [config])

	const displayError = !schedule.ok
		? `${
			schedule.message === 'INVALID_CONFIGURATION'
				? t('shift-work/ui.calendar.validationError')
				: schedule.message
		}. ${t('shift-work/ui.calendar.keptPrevious')}`
		: null

	const active = schedule.value

	const monthCells = useMemo(() => {
		if (!active || view !== 'month') return [] as CalendarDayProjection[]
		try {
			return projectMonthCalendar(active, cursor.year, cursor.month)
		} catch {
			return []
		}
	}, [active, cursor.year, cursor.month, view])

	// Skip expensive year expansion while the month view is active (~perf).
	const yearMonths = useMemo(() => {
		if (!active || view !== 'year') return [] as CalendarDayProjection[][]
		try {
			return projectYearCalendar(active, cursor.year)
		} catch {
			return []
		}
	}, [active, cursor.year, view])

	const reporting = useMemo(() => {
		if (!active) return null
		const from =
			view === 'month'
				? `${cursor.year}-${String(cursor.month).padStart(2, '0')}-01`
				: `${cursor.year}-01-01`
		const to =
			view === 'month'
				? monthCells.filter((c) => c.inCurrentMonth).at(-1)?.date || from
				: `${cursor.year}-12-31`
		try {
			return computeScheduleStatistics(active, {
				from,
				to,
				reportingTimezone: active.timezone,
			})
		} catch {
			return null
		}
	}, [active, view, cursor.year, cursor.month, monthCells])

	const selectedCell = monthCells.find((cell) => cell.date === selectedDate)
	const isCustom = isCustomizedPresetConfig(config)
	const realData = SHIFT_WORK_REAL_DATA_ENABLED
	const presetLabel = t(`shift-work/ui.presets.${config.presetId}`)

	const weekdays = [
		t('shift-work/ui.weekdays.mon'),
		t('shift-work/ui.weekdays.tue'),
		t('shift-work/ui.weekdays.wed'),
		t('shift-work/ui.weekdays.thu'),
		t('shift-work/ui.weekdays.fri'),
		t('shift-work/ui.weekdays.sat'),
		t('shift-work/ui.weekdays.sun'),
	]

	const weekdaysShort = [
		t('shift-work/ui.weekdaysShort.mon'),
		t('shift-work/ui.weekdaysShort.tue'),
		t('shift-work/ui.weekdaysShort.wed'),
		t('shift-work/ui.weekdaysShort.thu'),
		t('shift-work/ui.weekdaysShort.fri'),
		t('shift-work/ui.weekdaysShort.sat'),
		t('shift-work/ui.weekdaysShort.sun'),
	]

	function updateConfig (patch: Partial<ShiftCalendarConfig>) {
		setConfig((prev) => {
			const next = { ...prev, ...patch }
			if (patch.presetId && patch.presetId !== prev.presetId) {
				next.durationHours = presetDefaultDurationHours(patch.presetId)
				next.startTime = '08:00'
			}
			return next
		})
	}

	async function handleShare () {
		const url = `${window.location.origin}/shift-work/calendar`
		try {
			if (typeof navigator.share === 'function') {
				await navigator.share({
					title: t('shift-work/ui.calendar.title'),
					text: t('shift-work/ui.calendar.intro'),
					url,
				})
				return
			}
			await navigator.clipboard.writeText(url)
			setShareStatus(t('shift-work/ui.calendar.shareCopied'))
			window.setTimeout(() => setShareStatus(null), 2000)
		} catch (err) {
			// User cancellation of native share is not an error state.
			if (err instanceof DOMException && err.name === 'AbortError') return
			try {
				await navigator.clipboard.writeText(url)
				setShareStatus(t('shift-work/ui.calendar.shareCopied'))
				window.setTimeout(() => setShareStatus(null), 2000)
			} catch {
				setShareStatus(t('shift-work/ui.calendar.shareFailed'))
				window.setTimeout(() => setShareStatus(null), 2500)
			}
		}
	}

	function goToday () {
		const iso = todayIso()
		const [y, m] = iso.split('-').map(Number)
		setCursor({ year: y!, month: m! })
		setSelectedDate(iso)
		setView('month')
	}

	function shiftCursor (delta: number) {
		if (view === 'year') {
			setCursor((c) => ({ ...c, year: c.year + delta }))
			return
		}
		setCursor((c) => {
			const absolute = c.year * 12 + (c.month - 1) + delta
			const year = Math.floor(absolute / 12)
			const month = (absolute % 12) + 1
			return { year, month }
		})
	}

	const yearChoices = useMemo(() => {
		const base = cursor.year
		const years: number[] = []
		for (let y = base - 8; y <= base + 8; y += 1) years.push(y)
		return years
	}, [cursor.year])

	return (
		<div className="mx-auto max-w-6xl px-4 py-5 sm:py-6 space-y-4 sm:space-y-5">
			{!realData && (
				<div
					role="status"
					className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100"
				>
					{t('shift-work/ui.calendar.syntheticBanner')}
				</div>
			)}

			<div className="flex flex-wrap items-start justify-between gap-3">
				<div className="min-w-0 max-w-2xl">
					<h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
						{t('shift-work/ui.calendar.title')}
					</h1>
					<p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-300">
						{t('shift-work/ui.calendar.intro')}
					</p>
					{isCustom && (
						<p className="text-sm text-slate-600 mt-1 dark:text-slate-400">
							{t('shift-work/ui.calendar.customConfig')}
						</p>
					)}
				</div>
				<button
					type="button"
					aria-label={t('shift-work/ui.a11y.shareTool')}
					className="shrink-0 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
					onClick={() => void handleShare()}
				>
					{shareStatus || t('shift-work/ui.calendar.share')}
				</button>
			</div>

			{displayError && (
				<div
					role="alert"
					className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-900"
				>
					{displayError}
				</div>
			)}

			<section
				aria-label={t('shift-work/ui.calendar.controls')}
				className="rounded-lg border border-slate-200 bg-white p-3 sm:p-4 dark:border-slate-700 dark:bg-slate-900"
			>
				<div className="grid gap-3 sm:grid-cols-2">
					<label className="text-sm">
						<span className="mb-1 block font-medium text-slate-700 dark:text-slate-200">
							{t('shift-work/ui.calendar.preset')}
						</span>
						<select
							className="w-full rounded-md border border-slate-300 px-2 py-2 dark:border-slate-600 dark:bg-slate-950"
							value={config.presetId}
							onChange={(e) => updateConfig({ presetId: e.target.value })}
						>
							{releasable.map((preset) => (
								<option key={preset.id} value={preset.id}>
									{t(`shift-work/ui.presets.${preset.id}`)}
								</option>
							))}
						</select>
					</label>
					<label className="text-sm">
						<span className="mb-1 block font-medium text-slate-700 dark:text-slate-200">
							{t('shift-work/ui.calendar.anchorDate')}
						</span>
						<input
							type="date"
							className="w-full rounded-md border border-slate-300 px-2 py-2 dark:border-slate-600 dark:bg-slate-950"
							value={config.anchorDate}
							min="1900-01-01"
							max="2100-12-31"
							title={t('shift-work/ui.calendar.anchorHelp')}
							aria-describedby="shift-anchor-help"
							onChange={(e) => updateConfig({ anchorDate: e.target.value })}
						/>
						<p
							id="shift-anchor-help"
							className="mt-1 text-xs text-slate-500 dark:text-slate-400"
						>
							{t('shift-work/ui.calendar.anchorHelp')}
						</p>
					</label>
				</div>

				<details
					className="mt-3 border-t border-slate-100 pt-3 dark:border-slate-800"
					open={advancedOpen}
					onToggle={(e) =>
						setAdvancedOpen((e.target as HTMLDetailsElement).open)
					}
				>
					<summary className="cursor-pointer list-none text-sm font-medium text-slate-800 dark:text-slate-100 [&::-webkit-details-marker]:hidden">
						<span className="inline-flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2">
							<span>{t('shift-work/ui.calendar.advanced')}</span>
							{!advancedOpen && (
								<span className="font-normal text-slate-500 dark:text-slate-400">
									{t('shift-work/ui.calendar.advancedSummary', {
										start: config.startTime,
										hours: config.durationHours,
										offset: config.cycleOffset,
										timezone: config.timezone,
									})}
								</span>
							)}
						</span>
					</summary>
					<div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
						<label className="text-sm">
							<span className="mb-1 block font-medium text-slate-700 dark:text-slate-200">
								{t('shift-work/ui.calendar.cycleOffset')}
							</span>
							<input
								type="number"
								className="w-full rounded-md border border-slate-300 px-2 py-2 dark:border-slate-600 dark:bg-slate-950"
								value={config.cycleOffset}
								title={t('shift-work/ui.calendar.offsetHelp')}
								aria-describedby="shift-offset-help"
								onChange={(e) =>
									updateConfig({ cycleOffset: Number(e.target.value) || 0 })
								}
							/>
							<p
								id="shift-offset-help"
								className="mt-1 text-xs text-slate-500 dark:text-slate-400"
							>
								{t('shift-work/ui.calendar.offsetHelp')}
							</p>
						</label>
						<label className="text-sm">
							<span className="mb-1 block font-medium text-slate-700 dark:text-slate-200">
								{t('shift-work/ui.calendar.startTime')}
							</span>
							<input
								type="time"
								className="w-full rounded-md border border-slate-300 px-2 py-2 dark:border-slate-600 dark:bg-slate-950"
								value={config.startTime}
								onChange={(e) => updateConfig({ startTime: e.target.value })}
							/>
						</label>
						<label className="text-sm">
							<span className="mb-1 block font-medium text-slate-700 dark:text-slate-200">
								{t('shift-work/ui.calendar.durationHours')}
							</span>
							<input
								type="number"
								min={1}
								max={72}
								step={1}
								className="w-full rounded-md border border-slate-300 px-2 py-2 dark:border-slate-600 dark:bg-slate-950"
								value={config.durationHours}
								onChange={(e) =>
									updateConfig({
										durationHours: Number(e.target.value) || 1,
									})
								}
							/>
						</label>
						<label className="text-sm">
							<span className="mb-1 block font-medium text-slate-700 dark:text-slate-200">
								{t('shift-work/ui.calendar.timezone')}
							</span>
							<select
								className="w-full rounded-md border border-slate-300 px-2 py-2 dark:border-slate-600 dark:bg-slate-950"
								value={config.timezone}
								onChange={(e) => updateConfig({ timezone: e.target.value })}
							>
								{COMMON_TIMEZONES.map((tz) => (
									<option key={tz} value={tz}>
										{tz}
									</option>
								))}
							</select>
						</label>
					</div>
				</details>
			</section>

			<div className="flex flex-wrap items-center gap-2">
				<div
					role="group"
					aria-label="Calendar view"
					className="inline-flex rounded-md border border-slate-300 p-0.5 dark:border-slate-600"
				>
					<button
						type="button"
						className={`rounded px-3 py-1.5 text-sm font-medium ${
							view === 'month'
								? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
								: 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800'
						}`}
						aria-pressed={view === 'month'}
						onClick={() => setView('month')}
					>
						{t('shift-work/ui.calendar.viewMonth')}
					</button>
					<button
						type="button"
						className={`rounded px-3 py-1.5 text-sm font-medium ${
							view === 'year'
								? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
								: 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800'
						}`}
						aria-pressed={view === 'year'}
						onClick={() => setView('year')}
					>
						{t('shift-work/ui.calendar.viewYear')}
					</button>
				</div>
				<button
					type="button"
					className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-900"
					onClick={goToday}
				>
					{t('shift-work/ui.calendar.today')}
				</button>

				<div className="ml-auto flex flex-wrap items-center gap-2">
					<button
						type="button"
						aria-label={t('shift-work/ui.calendar.previous')}
						className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-900"
						onClick={() => shiftCursor(-1)}
					>
						←
					</button>
					{view === 'month' ? (
						<label className="inline-flex items-center gap-1 text-sm">
							<span className="sr-only">
								{t('shift-work/ui.calendar.jumpMonth')}
							</span>
							<select
								className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm font-semibold dark:border-slate-600 dark:bg-slate-900"
								value={cursor.month}
								onChange={(e) =>
									setCursor((c) => ({
										...c,
										month: Number(e.target.value),
									}))
								}
							>
								{MONTH_OPTIONS.map((label, index) => (
									<option key={label} value={index + 1}>
										{label}
									</option>
								))}
							</select>
						</label>
					) : null}
					<label className="inline-flex items-center gap-1 text-sm">
						<span className="sr-only">
							{t('shift-work/ui.calendar.jumpYear')}
						</span>
						<select
							className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm font-semibold dark:border-slate-600 dark:bg-slate-900"
							value={cursor.year}
							onChange={(e) =>
								setCursor((c) => ({
									...c,
									year: Number(e.target.value),
								}))
							}
						>
							{yearChoices.map((year) => (
								<option key={year} value={year}>
									{year}
								</option>
							))}
						</select>
					</label>
					<button
						type="button"
						aria-label={t('shift-work/ui.calendar.next')}
						className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-900"
						onClick={() => shiftCursor(1)}
					>
						→
					</button>
				</div>
			</div>

			{view === 'month' ? (
				<div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-start">
					<div className="space-y-2 min-w-0">
						<div
							role="grid"
							aria-label={t('shift-work/ui.a11y.calendarGrid')}
							className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
						>
							<div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center text-xs font-semibold uppercase tracking-wide text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
								{weekdays.map((day) => (
									<div key={day} className="px-1 py-2">
										{day}
									</div>
								))}
							</div>
							<div className="grid grid-cols-7 auto-rows-fr">
								{monthCells.map((cell) => {
									const isToday = cell.date === today
									const isSelected = cell.date === selectedDate
									const work = cell.isOccupied
									const status = cellStatusLabel(cell, t)
									return (
										<button
											key={cell.date}
											type="button"
											role="gridcell"
											aria-label={t('shift-work/ui.a11y.dayCell', {
												date: cell.date,
												status,
											})}
											aria-selected={isSelected}
											onClick={() => setSelectedDate(cell.date)}
											className={[
												'min-h-[3.5rem] sm:min-h-[3.75rem] border-b border-r border-slate-100 p-1.5 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-slate-900 dark:border-slate-800',
												daySurfaceClass(cell),
												isSelected
													? 'ring-2 ring-inset ring-slate-900 dark:ring-sky-300'
													: '',
											].join(' ')}
										>
											<div className="flex items-start justify-between gap-1">
												<span
													className={[
														'inline-flex h-7 min-w-[1.75rem] items-center justify-center rounded-full px-1 text-sm font-bold tabular-nums',
														isToday
															? 'bg-slate-900 text-white dark:bg-sky-300 dark:text-slate-900'
															: '',
													].join(' ')}
												>
													{dayNumber(cell.date)}
												</span>
												{work &&
													cell.hasCarryIn &&
													!cell.hasAssignmentStart && (
														<span
															className="text-xs font-semibold text-sky-800 dark:text-sky-200"
															aria-hidden="true"
															title={t('shift-work/ui.calendar.carryIn')}
														>
															→
														</span>
													)}
												{work && cell.hasAssignmentStart && (
													<span
														className="mt-0.5 h-1.5 w-1.5 rounded-full bg-sky-700 dark:bg-sky-300"
														aria-hidden="true"
														title={t('shift-work/ui.calendar.assignmentStart')}
													/>
												)}
											</div>
										</button>
									)
								})}
							</div>
						</div>
						<Legend t={t} compact />
					</div>

					<aside className="space-y-3 lg:sticky lg:top-4">
						<section className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
							<h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
								{t('shift-work/ui.calendar.details')}
							</h2>
							{selectedCell ? (
								<ul className="mt-2 space-y-1 text-sm text-slate-700 dark:text-slate-200">
									<li>
										{t('shift-work/ui.calendar.selectedDate')}:{' '}
										<strong>{formatReadableDate(selectedCell.date)}</strong>
									</li>
									<li>{cellStatusLabel(selectedCell, t)}</li>
									{selectedCell.hasAssignmentStart && (
										<li>{t('shift-work/ui.calendar.assignmentStart')}</li>
									)}
									{selectedCell.hasCarryIn && (
										<li>{t('shift-work/ui.calendar.carryIn')}</li>
									)}
								</ul>
							) : (
								<p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
									{t('shift-work/ui.calendar.noSelection')}
								</p>
							)}
						</section>
						{reporting && (
							<StatsPanel
								stats={reporting}
								t={t}
								patternLabel={presetLabel}
							/>
						)}
					</aside>
				</div>
			) : (
				<div className="space-y-4">
					{reporting && (
						<StatsPanel
							stats={reporting}
							t={t}
							patternLabel={presetLabel}
							horizontal
						/>
					)}
					<div
						aria-label={t('shift-work/ui.a11y.yearOverview')}
						className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
					>
						{yearMonths.map((monthCellsYear, index) => {
							const month = index + 1
							const label = MONTH_OPTIONS[month - 1]
							return (
								<button
									key={month}
									type="button"
									aria-label={`${t('shift-work/ui.a11y.openMonth')} ${label} ${cursor.year}`}
									className="rounded-lg border border-slate-200 bg-white p-2.5 text-left hover:border-slate-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-500"
									onClick={() => {
										setCursor((c) => ({ ...c, month }))
										setView('month')
									}}
								>
									<p className="mb-1.5 text-sm font-semibold text-slate-900 dark:text-slate-50">
										{label} {cursor.year}
									</p>
									<div className="grid grid-cols-7 gap-px text-center text-[9px] font-medium uppercase text-slate-500 dark:text-slate-400">
										{weekdaysShort.map((day, i) => (
											<span key={`${day}-${i}`}>{day}</span>
										))}
									</div>
									<div className="mt-0.5 grid grid-cols-7 gap-px">
										{monthCellsYear.map((cell) => {
											const isToday = cell.date === today
											return (
												<span
													key={cell.date}
													title={`${cell.date}: ${cellStatusLabel(cell, t)}`}
													className={[
														'flex h-5 items-center justify-center rounded-[2px] text-[10px] font-semibold tabular-nums leading-none',
														daySurfaceClass(cell, { compact: true }),
														isToday
															? 'ring-1 ring-slate-900 dark:ring-sky-300'
															: '',
													].join(' ')}
												>
													{cell.inCurrentMonth ? dayNumber(cell.date) : ''}
												</span>
											)
										})}
									</div>
								</button>
							)
						})}
					</div>
					<Legend t={t} compact />
				</div>
			)}
		</div>
	)
}

function Legend ({
	t,
	compact = false,
}: {
	t: Translate
	compact?: boolean
}) {
	return (
		<section
			aria-label={t('shift-work/ui.legend.title')}
			className={[
				'rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900',
				compact ? 'px-3 py-2' : 'p-3',
			].join(' ')}
		>
			<ul
				className={[
					'flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-700 dark:text-slate-200',
					compact ? '' : 'text-sm',
				].join(' ')}
			>
				<li className="inline-flex items-center gap-1.5">
					<span className="inline-block h-3 w-3 rounded-sm bg-sky-100 ring-1 ring-sky-300 dark:bg-sky-900/50" />
					{t('shift-work/ui.legend.work')}
				</li>
				<li className="inline-flex items-center gap-1.5">
					<span className="inline-block h-3 w-3 rounded-sm bg-emerald-50 ring-1 ring-emerald-300 dark:bg-emerald-900/40" />
					{t('shift-work/ui.legend.off')}
				</li>
				<li className="inline-flex items-center gap-1.5">
					→ {t('shift-work/ui.legend.carry')}
				</li>
				<li className="inline-flex items-center gap-1.5">
					<span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-slate-900 text-[8px] text-white dark:bg-sky-300 dark:text-slate-900">
						•
					</span>
					{t('shift-work/ui.legend.today')}
				</li>
			</ul>
		</section>
	)
}

function StatsPanel ({
	stats,
	t,
	horizontal = false,
}: {
	stats: NonNullable<ReturnType<typeof computeScheduleStatistics>>
	t: Translate
	patternLabel?: string
	horizontal?: boolean
}) {
	const stretch = stats.longestFullyFreeStretch
	const longest =
		stretch == null
			? t('shift-work/ui.stats.none')
			: `${formatReadableDate(stretch.from)} – ${formatReadableDate(stretch.to)} (${t(
					'shift-work/ui.stats.days',
					{ count: stretch.lengthDays },
				)})`

	return (
		<section className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
			<h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
				{t('shift-work/ui.stats.title')}
			</h2>
			<dl
				className={[
					'mt-2 gap-3',
					horizontal
						? 'grid grid-cols-1 sm:grid-cols-3'
						: 'grid grid-cols-1',
				].join(' ')}
			>
				<div className="rounded-md bg-sky-50 px-3 py-2 dark:bg-sky-950/40">
					<dt
						className="text-xs font-medium text-sky-800 dark:text-sky-200"
						title={t('shift-work/ui.stats.occupiedHint')}
					>
						{t('shift-work/ui.stats.occupiedDays')}
					</dt>
					<dd className="text-xl font-semibold tabular-nums text-sky-950 dark:text-sky-50">
						{stats.occupiedCivilDates}
					</dd>
				</div>
				<div className="rounded-md bg-emerald-50 px-3 py-2 dark:bg-emerald-950/40">
					<dt
						className="text-xs font-medium text-emerald-800 dark:text-emerald-200"
						title={t('shift-work/ui.stats.freeHint')}
					>
						{t('shift-work/ui.stats.freeDays')}
					</dt>
					<dd className="text-xl font-semibold tabular-nums text-emerald-950 dark:text-emerald-50">
						{stats.fullyFreeCivilDates}
					</dd>
				</div>
				<div className="rounded-md bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
					<dt
						className="text-xs font-medium text-slate-600 dark:text-slate-300"
						title={t('shift-work/ui.stats.nominalHint')}
					>
						{t('shift-work/ui.stats.nominalHours')}
					</dt>
					<dd className="text-xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
						{(stats.nominalWorkMinutes / 60).toFixed(1)}
					</dd>
				</div>
			</dl>

			<p className="mt-3 text-sm text-slate-700 dark:text-slate-200">
				<span className="font-medium">
					{t('shift-work/ui.stats.longestFree')}:
				</span>{' '}
				{longest}
			</p>

			<details className="mt-2">
				<summary className="cursor-pointer text-sm font-medium text-slate-700 dark:text-slate-200">
					{t('shift-work/ui.stats.advanced')}
				</summary>
				<dl className="mt-2 grid grid-cols-1 gap-2 text-sm sm:grid-cols-3">
					<div>
						<dt
							className="text-slate-500 dark:text-slate-400"
							title={t('shift-work/ui.stats.shiftStartsHint')}
						>
							{t('shift-work/ui.stats.shiftStarts')}
						</dt>
						<dd className="font-semibold tabular-nums text-slate-900 dark:text-slate-50">
							{stats.assignmentsStartingInRange}
						</dd>
					</div>
					<div>
						<dt
							className="text-slate-500 dark:text-slate-400"
							title={t('shift-work/ui.stats.elapsedHint')}
						>
							{t('shift-work/ui.stats.elapsedHours')}
						</dt>
						<dd className="font-semibold tabular-nums text-slate-900 dark:text-slate-50">
							{(stats.elapsedWorkMinutes / 60).toFixed(1)}
						</dd>
					</div>
					<div>
						<dt
							className="text-slate-500 dark:text-slate-400"
							title={t('shift-work/ui.stats.clippedHint')}
						>
							{t('shift-work/ui.stats.clippedHours')}
						</dt>
						<dd className="font-semibold tabular-nums text-slate-900 dark:text-slate-50">
							{(stats.clippedElapsedWorkMinutes / 60).toFixed(1)}
						</dd>
					</div>
				</dl>
			</details>
		</section>
	)
}
