'use client'

/**
 * Phase 5C Days Off Together — interactive two-schedule comparison.
 *
 * Comparison state is session-only. Importing the saved personal schedule
 * clones workspace data into a slot without writing back to the main
 * persistence key (Phase 5A contracts do not define comparison storage).
 */

import {
	emitProductEvent,
	toolIdFromSharePath,
} from '@/lib/analytics/product-events'
import {
	useEffect,
	useMemo,
	useState,
	type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import {
	addCalendarDays,
	emptyOverrideMap,
	listReleasablePresets,
	mondayFirstWeekday,
	ShiftWorkDomainError,
	type WorkSchedule,
} from '@/lib/shift-work/domain'
import { useClientT, type Dictionary } from '@/lib/i18n/useClientT'
import {
	buildScheduleFromUiConfig,
	type ShiftCalendarConfig,
} from '@/lib/shift-work/ui-schedule-config'
import { buildScheduleFromCustomDraft } from '@/lib/shift-work/ui-custom-cycle'
import {
	monthCivilReportingBounds,
	yearCivilReportingBounds,
} from '@/lib/shift-work/ui-reporting-bounds'
import {
	compareSchedules,
	DOT_DEMO,
	type ComparisonDayState,
	type ScheduleComparisonOk,
} from '@/lib/shift-work/comparison'
import {
	cloneWorkspace,
	createLocalStorageAdapter,
	type PersistedWorkspace,
} from '@/lib/shift-work/persistence'
import {
	buildComparisonSharePayload,
	buildPublicToolSourceUrl,
	copyTextToClipboard,
	shareViaWebShare,
} from '@/lib/share'
import {
	DaysOffTogetherSlotEditor,
	type DotScheduleSlot,
	type DotSlotId,
} from '@/components/shift-work/days-off-together-slot-editor'

const SHARE_PATH = '/shift-work/tools/days-off-together'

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

const MONTH_NAMES = [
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

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const

type SlotId = DotSlotId
type ScheduleSlot = DotScheduleSlot

function defaultConfig (presetId: string, offset = 0): ShiftCalendarConfig {
	return {
		presetId,
		anchorDate: DOT_DEMO.anchorDate,
		cycleOffset: offset,
		startTime: DOT_DEMO.startTime,
		durationHours: presetId.startsWith('24-')
			? 24
			: presetId.startsWith('48-')
				? 48
				: DOT_DEMO.durationHours,
		timezone: DOT_DEMO.timezone,
	}
}

function buildSlotSchedule (slot: ScheduleSlot): WorkSchedule {
	if (slot.customDraft) {
		return buildScheduleFromCustomDraft({
			draft: slot.customDraft,
			anchorDate: slot.config.anchorDate,
			timezone: slot.config.timezone,
			cycleOffset: slot.config.cycleOffset,
		})
	}
	return buildScheduleFromUiConfig(slot.config)
}

function workspaceToSlot (workspace: PersistedWorkspace, label: string): ScheduleSlot {
	return {
		config: { ...workspace.config },
		customDraft: workspace.customDraft
			? JSON.parse(JSON.stringify(workspace.customDraft))
			: null,
		overrides: JSON.parse(JSON.stringify(workspace.overrides)),
		label,
	}
}

function stateClass (state: ComparisonDayState | null, inMonth: boolean): string {
	if (!inMonth) {
		return 'bg-slate-50 text-slate-400 dark:bg-slate-900/40 dark:text-slate-500'
	}
	switch (state) {
		case 'common_free':
			return 'bg-emerald-50 text-emerald-950 dark:bg-emerald-950/30 dark:text-emerald-50'
		case 'both_occupied':
			return 'bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-slate-50'
		case 'a_only':
			return 'bg-sky-100 text-sky-950 dark:bg-sky-900/40 dark:text-sky-50'
		case 'b_only':
			return 'bg-amber-100 text-amber-950 dark:bg-amber-900/40 dark:text-amber-50'
		default:
			return 'bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100'
	}
}

function stateMark (state: ComparisonDayState | null): string {
	switch (state) {
		case 'common_free':
			return 'F'
		case 'both_occupied':
			return 'W'
		case 'a_only':
			return 'A'
		case 'b_only':
			return 'B'
		default:
			return ''
	}
}

function monthGridDates (year: number, month: number): string[] {
	const first = `${year}-${String(month).padStart(2, '0')}-01`
	const startOffset = mondayFirstWeekday(first)
	const gridStart = addCalendarDays(first, -startOffset)
	const dates: string[] = []
	for (let i = 0; i < 42; i += 1) {
		dates.push(addCalendarDays(gridStart, i))
	}
	return dates
}

export function DaysOffTogetherApp ({
	initialDict,
	locale = 'en',
}: {
	initialDict?: Dictionary
	locale?: import('@/lib/i18n').RoutingLocale
}) {
	const t = useClientT(locale, ['shift-work/ui'], initialDict || {})
	const presets = useMemo(() => listReleasablePresets(), [])
	const [slotA, setSlotA] = useState<ScheduleSlot>(() => ({
		config: defaultConfig(DOT_DEMO.presetA, DOT_DEMO.cycleOffset),
		customDraft: null,
		overrides: emptyOverrideMap(),
		label: DOT_DEMO.labelA,
	}))
	const [slotB, setSlotB] = useState<ScheduleSlot>(() => ({
		config: defaultConfig(DOT_DEMO.presetB, DOT_DEMO.cycleOffset),
		customDraft: null,
		overrides: emptyOverrideMap(),
		label: DOT_DEMO.labelB,
	}))
	const [reportingTimezone, setReportingTimezone] = useState<string>(
		DOT_DEMO.reportingTimezone,
	)
	const [view, setView] = useState<'month' | 'year'>('month')
	// Widen from DOT_DEMO literal consts so month/year navigation stays mutable.
	const [cursor, setCursor] = useState<{ year: number; month: number }>(() => ({
		year: DOT_DEMO.cursorYear,
		month: DOT_DEMO.cursorMonth,
	}))
	const [selectedDate, setSelectedDate] = useState<string | null>(null)
	const [importMessage, setImportMessage] = useState<string | null>(null)
	const [importBusy, setImportBusy] = useState(false)
	const [sharePreviewOpen, setSharePreviewOpen] = useState(false)
	const [shareText, setShareText] = useState('')
	const [shareStatus, setShareStatus] = useState<string | null>(null)

	const comparison = useMemo(() => {
		try {
			const scheduleA = buildSlotSchedule(slotA)
			const scheduleB = buildSlotSchedule(slotB)
			const bounds =
				view === 'year'
					? yearCivilReportingBounds(cursor.year)
					: monthCivilReportingBounds(cursor.year, cursor.month)
			return compareSchedules({
				scheduleA,
				scheduleB,
				overridesA: slotA.overrides,
				overridesB: slotB.overrides,
				range: {
					from: bounds.from,
					to: bounds.to,
					reportingTimezone,
				},
			})
		} catch (err) {
			return {
				ok: false as const,
				error: {
					code:
						err instanceof ShiftWorkDomainError
							? err.code
							: 'COMPARISON_FAILED',
					message:
						err instanceof Error
							? err.message
							: t('shift-work/ui.daysOffTogether.comparisonFailed'),
				},
			}
		}
	}, [slotA, slotB, reportingTimezone, view, cursor, t])

	useEffect(() => {
		if (comparison.ok && !selectedDate) {
			setSelectedDate(comparison.range.from)
		}
	}, [comparison, selectedDate])

	useEffect(() => {
		emitProductEvent({
			name: 'tool_opened',
			params: { tool_id: 'days-off-together', locale },
			dedupeKey: `open:days-off:${locale}`,
		})
	}, [locale])

	useEffect(() => {
		if (!comparison.ok) return
		emitProductEvent({
			name: 'comparison_completed',
			params: { tool_id: 'days-off-together', ok: 'true' },
			dedupeKey: 'days-off-comparison',
		})
	}, [comparison.ok])

	async function handleImport (slotId: SlotId) {
		setImportBusy(true)
		setImportMessage(null)
		try {
			const adapter = createLocalStorageAdapter()
			const loaded = await adapter.loadWorkspace()
			if (loaded.status !== 'valid') {
				setImportMessage(
					loaded.status === 'missing'
						? t('shift-work/ui.daysOffTogether.noSavedSchedule')
						: t('shift-work/ui.daysOffTogether.loadSavedFailed'),
				)
				return
			}
			const copy = cloneWorkspace(loaded.workspace)
			const next = workspaceToSlot(
				copy,
				`Saved copy (${copy.config.presetId})`,
			)
			if (slotId === 'a') setSlotA(next)
			else setSlotB(next)
			setImportMessage(
				`Loaded a copy into Schedule ${slotId.toUpperCase()}. Your saved schedule was not changed.`,
			)
		} finally {
			setImportBusy(false)
		}
	}

	function openSharePreview (result: ScheduleComparisonOk) {
		const periodLabel =
			view === 'year'
				? String(cursor.year)
				: `${cursor.year}-${String(cursor.month).padStart(2, '0')}`
		const stretch = result.longestCommonFreeStretch
		const payload = buildComparisonSharePayload({
			toolName: t('shift-work/ui.daysOffTogether.title'),
			periodLabel,
			reportingTimezone: result.range.reportingTimezone,
			labelA: slotA.label,
			labelB: slotB.label,
			commonFreeCount: result.commonFree.length,
			completeWeekendCount: result.completeCommonFreeWeekends.length,
			longestStretchLabel: stretch
				? `${stretch.from} to ${stretch.to} (${stretch.lengthDays} days)`
				: 'none',
			commonFreePreview: result.commonFree.slice(0, 12),
			sourceUrl: buildPublicToolSourceUrl(locale, SHARE_PATH),
		})
		setShareText(`${payload.summaryText}\n\n${payload.attributionLine}`)
		setSharePreviewOpen(true)
		setShareStatus(null)
		emitProductEvent({
			name: 'share_clicked',
			params: { tool_id: 'days-off-together', share_kind: 'personal_result' },
		})
	}

	async function confirmShare () {
		const payload = {
			toolName: t('shift-work/ui.daysOffTogether.title'),
			summaryText: shareText,
			sourceUrl: buildPublicToolSourceUrl(locale, SHARE_PATH),
			attributionLine: `Source: ${buildPublicToolSourceUrl(locale, SHARE_PATH)}`,
			containsPersonalData: true as const,
		}
		const outcome = await shareViaWebShare(payload)
		if (outcome.status === 'shared') {
			emitProductEvent({
				name: 'share_completed',
				params: {
					tool_id: 'days-off-together',
					share_kind: 'personal_result',
					channel: 'web_share',
				},
			})
			setShareStatus(t('shift-work/ui.export.statusShared'))
			setSharePreviewOpen(false)
			return
		}
		if (outcome.status === 'cancelled') {
			setShareStatus(t('shift-work/ui.daysOffTogether.shareCancelled'))
			setSharePreviewOpen(false)
			return
		}
		const copied = await copyTextToClipboard(shareText)
		if (copied) {
			emitProductEvent({
				name: 'result_copied',
				params: { tool_id: 'days-off-together' },
			})
		}
		setShareStatus(
			copied
				? t('shift-work/ui.daysOffTogether.shareCopied')
				: t('shift-work/ui.daysOffTogether.shareFailed'),
		)
		setSharePreviewOpen(false)
	}

	async function copyShare () {
		const copied = await copyTextToClipboard(shareText)
		if (copied) {
			emitProductEvent({
				name: 'result_copied',
				params: { tool_id: 'days-off-together' },
			})
		}
		setShareStatus(
			copied
				? t('shift-work/ui.daysOffTogether.shareCopied')
				: t('shift-work/ui.daysOffTogether.copyFailed'),
		)
		setSharePreviewOpen(false)
	}

	function moveSelection (delta: number) {
		if (!selectedDate || !comparison.ok) return
		const next = addCalendarDays(selectedDate, delta)
		if (next < comparison.range.from || next > comparison.range.to) return
		setSelectedDate(next)
	}

	function handleGridKeyDown (event: ReactKeyboardEvent<HTMLDivElement>) {
		if (event.key === 'ArrowLeft') {
			event.preventDefault()
			moveSelection(-1)
		} else if (event.key === 'ArrowRight') {
			event.preventDefault()
			moveSelection(1)
		} else if (event.key === 'ArrowUp') {
			event.preventDefault()
			moveSelection(-7)
		} else if (event.key === 'ArrowDown') {
			event.preventDefault()
			moveSelection(7)
		}
	}

	const selectedState =
		comparison.ok && selectedDate
			? comparison.dayStates[selectedDate] ?? null
			: null

	return (
		<div
			className="mx-auto max-w-6xl space-y-4 px-4"
			data-testid="days-off-together-app"
		>
			<div className="flex flex-wrap items-end justify-between gap-3">
				<div>
					<h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
						{t('shift-work/ui.daysOffTogether.title')}
					</h1>
					<p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
						{t('shift-work/ui.daysOffTogether.intro')}
					</p>
				</div>
				<button
					type="button"
					className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
					data-testid="dot-share-result"
					disabled={!comparison.ok}
					onClick={() => {
						if (comparison.ok) openSharePreview(comparison)
					}}
				>
					{t('shift-work/ui.daysOffTogether.shareResults')}
				</button>
			</div>

			<div className="grid gap-3 lg:grid-cols-2">
				<DaysOffTogetherSlotEditor
					slotId="a"
					slot={slotA}
					presets={presets}
					onChange={setSlotA}
					onImportSaved={() => void handleImport('a')}
					importBusy={importBusy}
					selectedDate={selectedDate}
					t={t}
				/>
				<DaysOffTogetherSlotEditor
					slotId="b"
					slot={slotB}
					presets={presets}
					onChange={setSlotB}
					onImportSaved={() => void handleImport('b')}
					importBusy={importBusy}
					selectedDate={selectedDate}
					t={t}
				/>
			</div>

			{importMessage && (
				<p
					className="text-xs text-slate-600 dark:text-slate-300"
					role="status"
					data-testid="dot-import-message"
				>
					{importMessage}
				</p>
			)}

			<section
				className="flex flex-wrap items-end gap-2 rounded-md border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-700 dark:bg-slate-900/40"
				aria-label={t('shift-work/ui.a11y.comparisonControls')}
			>
				<label className="text-xs text-slate-600 dark:text-slate-300">
					<span className="mb-0.5 block font-medium">
						{t('shift-work/ui.daysOffTogether.reportingTimezone')}
					</span>
					<select
						className="rounded border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-950"
						data-testid="dot-reporting-tz"
						value={reportingTimezone}
						onChange={(event) => setReportingTimezone(event.target.value)}
					>
						{COMMON_TIMEZONES.map((tz) => (
							<option key={tz} value={tz}>
								{tz}
							</option>
						))}
					</select>
				</label>
				<div
					className="inline-flex rounded-md border border-slate-300 dark:border-slate-600"
					role="group"
					aria-label={t('shift-work/ui.a11y.calendarView')}
				>
					<button
						type="button"
						className={[
							'px-2.5 py-1.5 text-sm',
							view === 'month'
								? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
								: 'bg-white text-slate-700 dark:bg-slate-900 dark:text-slate-200',
						].join(' ')}
						data-testid="dot-view-month"
						aria-pressed={view === 'month'}
						onClick={() => setView('month')}
					>
						{t('shift-work/ui.daysOffTogether.viewMonth')}
					</button>
					<button
						type="button"
						className={[
							'px-2.5 py-1.5 text-sm',
							view === 'year'
								? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
								: 'bg-white text-slate-700 dark:bg-slate-900 dark:text-slate-200',
						].join(' ')}
						data-testid="dot-view-year"
						aria-pressed={view === 'year'}
						onClick={() => setView('year')}
					>
						{t('shift-work/ui.daysOffTogether.viewYear')}
					</button>
				</div>
				<button
					type="button"
					className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-900"
					onClick={() =>
						setCursor((prev) =>
							view === 'year'
								? { ...prev, year: prev.year - 1 }
								: prev.month === 1
									? { year: prev.year - 1, month: 12 }
									: { ...prev, month: prev.month - 1 },
						)
					}
				>
					←
				</button>
				{view === 'month' ? (
					<>
						<select
							className="rounded border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-950"
							aria-label={t('shift-work/ui.daysOffTogether.month')}
							value={cursor.month}
							onChange={(event) =>
								setCursor((prev) => ({
									...prev,
									month: Number(event.target.value),
								}))
							}
						>
							{MONTH_NAMES.map((name, index) => (
								<option key={name} value={index + 1}>
									{name}
								</option>
							))}
						</select>
						<input
							type="number"
							className="w-24 rounded border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-950"
							aria-label={t('shift-work/ui.daysOffTogether.year')}
							value={cursor.year}
							onChange={(event) =>
								setCursor((prev) => ({
									...prev,
									year: Number(event.target.value) || prev.year,
								}))
							}
						/>
					</>
				) : (
					<input
						type="number"
						className="w-24 rounded border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-950"
						aria-label={t('shift-work/ui.daysOffTogether.year')}
						value={cursor.year}
						onChange={(event) =>
							setCursor((prev) => ({
								...prev,
								year: Number(event.target.value) || prev.year,
							}))
						}
					/>
				)}
				<button
					type="button"
					className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-900"
					onClick={() =>
						setCursor((prev) =>
							view === 'year'
								? { ...prev, year: prev.year + 1 }
								: prev.month === 12
									? { year: prev.year + 1, month: 1 }
									: { ...prev, month: prev.month + 1 },
						)
					}
				>
					→
				</button>
			</section>

			{!comparison.ok ? (
				<p
					className="rounded-md border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-950"
					role="alert"
					data-testid="dot-error"
				>
					{comparison.error.message}
				</p>
			) : (
				<>
					<section
						className="grid gap-2 rounded-md border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900 sm:grid-cols-2 lg:grid-cols-4"
						data-testid="dot-stats"
						aria-label={t('shift-work/ui.a11y.comparisonSummary')}
					>
						<p>
							<span className="font-medium">
								{t('shift-work/ui.daysOffTogether.commonFreeDays')}:
							</span>{' '}
							{comparison.commonFree.length}
						</p>
						<p>
							<span className="font-medium">
								{t('shift-work/ui.daysOffTogether.bothWorking')}:
							</span>{' '}
							{comparison.bothOccupied.length}
						</p>
						<p>
							<span className="font-medium">
								{t('shift-work/ui.daysOffTogether.fullWeekendsTogether')}:
							</span>{' '}
							{comparison.completeCommonFreeWeekends.length}
						</p>
						<p>
							<span className="font-medium">
								{t('shift-work/ui.daysOffTogether.longestSharedBreak')}:
							</span>{' '}
							{comparison.longestCommonFreeStretch
								? t('shift-work/ui.format.daysCount', {
										count: comparison.longestCommonFreeStretch.lengthDays,
									}) +
									` (${comparison.longestCommonFreeStretch.from}–${comparison.longestCommonFreeStretch.to})`
								: t('shift-work/ui.format.none')}
						</p>
					</section>

					<div
						className="flex flex-wrap gap-3 text-xs text-slate-600 dark:text-slate-300"
						aria-label={t('shift-work/ui.a11y.legend')}
					>
						<span className="inline-flex items-center gap-1">
							<span className="inline-block h-3 w-3 rounded-sm bg-emerald-50 ring-1 ring-emerald-300" />
							{t('shift-work/ui.daysOffTogether.legendCommonFree')}
						</span>
						<span className="inline-flex items-center gap-1">
							<span className="inline-block h-3 w-3 rounded-sm bg-slate-200 ring-1 ring-slate-400" />
							{t('shift-work/ui.daysOffTogether.legendBothWorking')}
						</span>
						<span className="inline-flex items-center gap-1">
							<span className="inline-block h-3 w-3 rounded-sm bg-sky-100 ring-1 ring-sky-300" />
							{t('shift-work/ui.daysOffTogether.legendAOnly')}
						</span>
						<span className="inline-flex items-center gap-1">
							<span className="inline-block h-3 w-3 rounded-sm bg-amber-100 ring-1 ring-amber-300" />
							{t('shift-work/ui.daysOffTogether.legendBOnly')}
						</span>
					</div>

					<section
						className="rounded-md border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900"
						aria-labelledby="dot-free-list-title"
						data-testid="dot-common-free-list"
					>
						<h2
							id="dot-free-list-title"
							className="text-sm font-semibold text-slate-900 dark:text-slate-100"
						>
							{t('shift-work/ui.daysOffTogether.commonFreeDates')}
						</h2>
						{comparison.commonFree.length === 0 ? (
							<p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
								{t('shift-work/ui.daysOffTogether.noSharedFree')}
							</p>
						) : (
							<ul className="mt-2 max-h-40 list-disc space-y-0.5 overflow-auto pl-5 text-sm text-slate-700 dark:text-slate-200">
								{comparison.commonFree.map((date) => (
									<li key={date}>
										<button
											type="button"
											className="text-left underline-offset-2 hover:underline"
											onClick={() => setSelectedDate(date)}
										>
											{date}
										</button>
									</li>
								))}
							</ul>
						)}
					</section>

					{view === 'month' ? (
						<div
							role="grid"
							aria-label={`${MONTH_NAMES[cursor.month - 1]} ${cursor.year} comparison`}
							className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
							data-testid="dot-month-grid"
							onKeyDown={handleGridKeyDown}
						>
							<div
								role="row"
								className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center text-xs font-semibold uppercase tracking-wide text-slate-600 dark:border-slate-700 dark:bg-slate-800"
							>
								{WEEKDAYS.map((day) => (
									<div key={day} role="columnheader" className="px-1 py-2">
										{day}
									</div>
								))}
							</div>
							<div className="grid grid-cols-7">
								{monthGridDates(cursor.year, cursor.month).map((date) => {
									const inMonth = Number(date.slice(5, 7)) === cursor.month
									const state = inMonth
										? comparison.dayStates[date] ?? null
										: null
									const selected = date === selectedDate
									return (
										<button
											key={date}
											type="button"
											role="gridcell"
											tabIndex={selected ? 0 : -1}
											data-testid="dot-day-cell"
											data-date={date}
											data-state={state || 'adjacent'}
											aria-selected={selected}
											aria-label={`${date}${state ? `, ${state}` : ''}`}
											className={[
												'min-h-[3.25rem] border-b border-r border-slate-100 p-1 text-left text-xs dark:border-slate-800',
												stateClass(state, inMonth),
												selected
													? 'outline outline-2 outline-offset-[-2px] outline-slate-900 dark:outline-sky-300'
													: '',
											].join(' ')}
											onClick={() => setSelectedDate(date)}
										>
											<div className="font-semibold">{Number(date.slice(8, 10))}</div>
											{inMonth && state && (
												<div className="mt-0.5 text-[10px] font-medium opacity-80">
													{stateMark(state)}
												</div>
											)}
										</button>
									)
								})}
							</div>
						</div>
					) : (
						<div
							className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
							data-testid="dot-year-grid"
						>
							{Array.from({ length: 12 }, (_, index) => {
								const month = index + 1
								const dates = monthGridDates(cursor.year, month)
								return (
									<section
										key={month}
										className="rounded-md border border-slate-200 p-2 dark:border-slate-700"
									>
										<h3 className="mb-1 text-xs font-semibold text-slate-800 dark:text-slate-100">
											{MONTH_NAMES[index]}
										</h3>
										<div className="grid grid-cols-7 gap-px text-[9px]">
											{WEEKDAYS.map((day) => (
												<div
													key={day}
													className="text-center text-slate-500"
												>
													{day[0]}
												</div>
											))}
											{dates.map((date) => {
												const inMonth = Number(date.slice(5, 7)) === month
												const state = inMonth
													? comparison.dayStates[date] ?? null
													: null
												return (
													<button
														key={date}
														type="button"
														className={[
															'aspect-square rounded-[2px]',
															stateClass(state, inMonth),
														].join(' ')}
														aria-label={date}
														onClick={() => {
															setView('month')
															setCursor({ year: cursor.year, month })
															setSelectedDate(date)
														}}
													>
														{Number(date.slice(8, 10))}
													</button>
												)
											})}
										</div>
									</section>
								)
							})}
						</div>
					)}

					{selectedDate && (
						<section
							className="rounded-md border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900"
							data-testid="dot-day-detail"
							aria-live="polite"
						>
							<p className="font-medium text-slate-900 dark:text-slate-100">
								{selectedDate}
							</p>
							<p className="mt-1 text-slate-600 dark:text-slate-300">
						{selectedState === 'common_free' &&
							t('shift-work/ui.daysOffTogether.detailCommonFree')}
						{selectedState === 'both_occupied' &&
							t('shift-work/ui.daysOffTogether.detailBothWorking')}
								{selectedState === 'a_only' &&
									t('shift-work/ui.daysOffTogether.detailAOnly')}
								{selectedState === 'b_only' &&
									t('shift-work/ui.daysOffTogether.detailBOnly')}
								{!selectedState &&
									t('shift-work/ui.daysOffTogether.detailAdjacent')}
							</p>
						</section>
					)}
				</>
			)}

			{sharePreviewOpen && (
				<div
					className="rounded-md border border-sky-300 bg-sky-50 px-3 py-2 text-xs text-sky-950 dark:border-sky-700 dark:bg-sky-950/40 dark:text-sky-100"
					role="alertdialog"
					data-testid="dot-share-preview"
				>
					<p className="font-semibold">
						{t('shift-work/ui.daysOffTogether.sharePreviewTitle')}
					</p>
					<pre className="mt-1.5 max-h-40 overflow-auto whitespace-pre-wrap rounded bg-white/70 p-2 text-[11px] dark:bg-slate-950/50">
						{shareText}
					</pre>
					<p className="mt-1.5">
						This summary includes your personal comparison statistics. The link
						is only the public tool page.
					</p>
					<div className="mt-2 flex flex-wrap gap-1.5">
						<button
							type="button"
							className="rounded-md bg-sky-800 px-2.5 py-1 text-xs font-semibold text-white"
							data-testid="dot-share-confirm"
							onClick={() => void confirmShare()}
						>
							Share
						</button>
						<button
							type="button"
							className="rounded-md border border-sky-400 bg-white px-2.5 py-1 text-xs font-medium"
							data-testid="dot-share-copy"
							onClick={() => void copyShare()}
						>
							Copy summary
						</button>
						<button
							type="button"
							className="rounded-md border border-sky-400 bg-white px-2.5 py-1 text-xs font-medium"
							data-testid="dot-share-cancel"
							onClick={() => {
								setSharePreviewOpen(false)
								setShareStatus(
									t('shift-work/ui.daysOffTogether.shareCancelled'),
								)
							}}
						>
							Cancel
						</button>
					</div>
				</div>
			)}

			{shareStatus && (
				<p className="text-xs text-slate-600" role="status" data-testid="dot-share-status">
					{shareStatus}
				</p>
			)}
		</div>
	)
}
