'use client'

/**
 * Phase 5C Days Off Together — interactive two-schedule comparison.
 *
 * Comparison state is session-only. Importing the saved personal schedule
 * clones workspace data into a slot without writing back to the main
 * persistence key (Phase 5A contracts do not define comparison storage).
 */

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
	type AssignmentOverrideMap,
	type WorkSchedule,
} from '@/lib/shift-work/domain'
import { useClientT, type Dictionary } from '@/lib/i18n/useClientT'
import {
	buildScheduleFromUiConfig,
	type ShiftCalendarConfig,
} from '@/lib/shift-work/ui-schedule-config'
import {
	buildScheduleFromCustomDraft,
	type CustomCycleDraft,
} from '@/lib/shift-work/ui-custom-cycle'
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

type SlotId = 'a' | 'b'

type ScheduleSlot = {
	config: ShiftCalendarConfig
	customDraft: CustomCycleDraft | null
	overrides: AssignmentOverrideMap
	label: string
}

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

function presetDisplayLabel (presetId: string): string {
	return presetId.replace(/-/g, ' ')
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
			? (JSON.parse(JSON.stringify(workspace.customDraft)) as CustomCycleDraft)
			: null,
		overrides: JSON.parse(
			JSON.stringify(workspace.overrides),
		) as AssignmentOverrideMap,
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

function ScheduleSlotEditor ({
	slotId,
	slot,
	presets,
	onChange,
	onImportSaved,
	importBusy,
}: {
	slotId: SlotId
	slot: ScheduleSlot
	presets: ReturnType<typeof listReleasablePresets>
	onChange: (next: ScheduleSlot) => void
	onImportSaved: () => void
	importBusy: boolean
}) {
	const title = slotId === 'a' ? 'Schedule A' : 'Schedule B'
	const advancedSummary = `${slot.config.startTime} · ${slot.config.durationHours}h · offset ${slot.config.cycleOffset} · ${slot.config.timezone}`
	return (
		<section
			className="rounded-md border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900"
			data-testid={`dot-slot-${slotId}`}
			aria-label={title}
		>
			<div className="mb-2 flex flex-wrap items-center justify-between gap-2">
				<h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
					{title}
				</h2>
				<button
					type="button"
					className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
					data-testid={`dot-import-${slotId}`}
					onClick={onImportSaved}
					disabled={importBusy}
				>
					Use saved schedule copy
				</button>
			</div>
			{/* Pattern + first cycle day stay immediately accessible on mobile. */}
			<div className="grid gap-2 sm:grid-cols-2">
				<label className="text-xs text-slate-600 dark:text-slate-300">
					<span className="mb-0.5 block font-medium">Pattern</span>
					<select
						className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-950"
						data-testid={`dot-preset-${slotId}`}
						value={slot.config.presetId}
						onChange={(event) =>
							onChange({
								...slot,
								customDraft: null,
								label: presetDisplayLabel(event.target.value),
								config: {
									...slot.config,
									presetId: event.target.value,
									durationHours: event.target.value.startsWith('24-')
										? 24
										: event.target.value.startsWith('48-')
											? 48
											: 12,
								},
							})
						}
					>
						{presets.map((preset) => (
							<option key={preset.id} value={preset.id}>
								{presetDisplayLabel(preset.id)}
							</option>
						))}
					</select>
				</label>
				<label className="text-xs text-slate-600 dark:text-slate-300">
					<span className="mb-0.5 block font-medium">First day of cycle</span>
					<input
						type="date"
						className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-950"
						data-testid={`dot-anchor-${slotId}`}
						value={slot.config.anchorDate}
						onChange={(event) =>
							onChange({
								...slot,
								config: { ...slot.config, anchorDate: event.target.value },
							})
						}
					/>
				</label>
			</div>
			<details className="mt-2 rounded-md border border-slate-200 dark:border-slate-700">
				<summary
					className="cursor-pointer list-none px-2 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
					data-testid={`dot-advanced-${slotId}`}
				>
					<span className="inline-flex flex-wrap items-baseline gap-x-2">
						<span>More settings</span>
						<span className="font-normal text-slate-500">{advancedSummary}</span>
					</span>
				</summary>
				<div className="grid gap-2 border-t border-slate-200 p-2 sm:grid-cols-2 dark:border-slate-700">
					<label className="text-xs text-slate-600 dark:text-slate-300">
						<span className="mb-0.5 block font-medium">Cycle offset</span>
						<input
							type="number"
							min={0}
							className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-950"
							data-testid={`dot-offset-${slotId}`}
							value={slot.config.cycleOffset}
							onChange={(event) =>
								onChange({
									...slot,
									config: {
										...slot.config,
										cycleOffset: Number(event.target.value) || 0,
									},
								})
							}
						/>
					</label>
					<label className="text-xs text-slate-600 dark:text-slate-300">
						<span className="mb-0.5 block font-medium">Schedule timezone</span>
						<select
							className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-950"
							data-testid={`dot-tz-${slotId}`}
							value={slot.config.timezone}
							onChange={(event) =>
								onChange({
									...slot,
									config: { ...slot.config, timezone: event.target.value },
								})
							}
						>
							{COMMON_TIMEZONES.map((tz) => (
								<option key={tz} value={tz}>
									{tz}
								</option>
							))}
						</select>
					</label>
					<label className="text-xs text-slate-600 dark:text-slate-300">
						<span className="mb-0.5 block font-medium">Start time</span>
						<input
							type="time"
							className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-950"
							data-testid={`dot-start-${slotId}`}
							value={slot.config.startTime}
							onChange={(event) =>
								onChange({
									...slot,
									config: { ...slot.config, startTime: event.target.value },
								})
							}
						/>
					</label>
					<label className="text-xs text-slate-600 dark:text-slate-300">
						<span className="mb-0.5 block font-medium">Duration (hours)</span>
						<input
							type="number"
							min={1}
							step={1}
							className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-950"
							data-testid={`dot-duration-${slotId}`}
							value={slot.config.durationHours}
							onChange={(event) =>
								onChange({
									...slot,
									config: {
										...slot.config,
										durationHours: Number(event.target.value) || 12,
									},
								})
							}
						/>
					</label>
				</div>
			</details>
			{slot.customDraft && (
				<p className="mt-2 text-[11px] text-slate-500">
					Using a customized cycle copied from your saved schedule.
				</p>
			)}
			{Object.keys(slot.overrides).length > 0 && (
				<p className="mt-1 text-[11px] text-slate-500">
					Includes {Object.keys(slot.overrides).length} day change
					{Object.keys(slot.overrides).length === 1 ? '' : 's'} from the saved
					copy.
				</p>
			)}
		</section>
	)
}

export function DaysOffTogetherApp ({
	initialDict,
}: {
	initialDict?: Dictionary
}) {
	const t = useClientT('en', ['shift-work/ui'], initialDict || {})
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
						err instanceof Error ? err.message : 'Comparison failed',
				},
			}
		}
	}, [slotA, slotB, reportingTimezone, view, cursor])

	useEffect(() => {
		if (comparison.ok && !selectedDate) {
			setSelectedDate(comparison.range.from)
		}
	}, [comparison, selectedDate])

	async function handleImport (slotId: SlotId) {
		setImportBusy(true)
		setImportMessage(null)
		try {
			const adapter = createLocalStorageAdapter()
			const loaded = await adapter.loadWorkspace()
			if (loaded.status !== 'valid') {
				setImportMessage(
					loaded.status === 'missing'
						? 'No saved schedule found on this device.'
						: 'Could not load the saved schedule.',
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
			toolName: 'Days Off Together',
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
			sourceUrl: buildPublicToolSourceUrl('en', SHARE_PATH),
		})
		setShareText(`${payload.summaryText}\n\n${payload.attributionLine}`)
		setSharePreviewOpen(true)
		setShareStatus(null)
	}

	async function confirmShare () {
		const payload = {
			toolName: 'Days Off Together',
			summaryText: shareText,
			sourceUrl: buildPublicToolSourceUrl('en', SHARE_PATH),
			attributionLine: `Source: ${buildPublicToolSourceUrl('en', SHARE_PATH)}`,
			containsPersonalData: true as const,
		}
		const outcome = await shareViaWebShare(payload)
		if (outcome.status === 'shared') {
			setShareStatus('Shared')
			setSharePreviewOpen(false)
			return
		}
		if (outcome.status === 'cancelled') {
			setShareStatus('Sharing cancelled')
			setSharePreviewOpen(false)
			return
		}
		const copied = await copyTextToClipboard(shareText)
		setShareStatus(copied ? 'Summary copied' : 'Could not share')
		setSharePreviewOpen(false)
	}

	async function copyShare () {
		const copied = await copyTextToClipboard(shareText)
		setShareStatus(copied ? 'Summary copied' : 'Could not copy')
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
					Share results
				</button>
			</div>

			<div className="grid gap-3 lg:grid-cols-2">
				<ScheduleSlotEditor
					slotId="a"
					slot={slotA}
					presets={presets}
					onChange={setSlotA}
					onImportSaved={() => void handleImport('a')}
					importBusy={importBusy}
				/>
				<ScheduleSlotEditor
					slotId="b"
					slot={slotB}
					presets={presets}
					onChange={setSlotB}
					onImportSaved={() => void handleImport('b')}
					importBusy={importBusy}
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
				aria-label="Comparison controls"
			>
				<label className="text-xs text-slate-600 dark:text-slate-300">
					<span className="mb-0.5 block font-medium">
						Common reporting timezone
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
					aria-label="Calendar view"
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
						Month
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
						Year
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
							aria-label="Month"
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
							aria-label="Year"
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
						aria-label="Year"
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
						aria-label="Comparison summary"
					>
						<p>
							<span className="font-medium">Common free days:</span>{' '}
							{comparison.commonFree.length}
						</p>
						<p>
							<span className="font-medium">Both working:</span>{' '}
							{comparison.bothOccupied.length}
						</p>
						<p>
							<span className="font-medium">Full weekends together:</span>{' '}
							{comparison.completeCommonFreeWeekends.length}
						</p>
						<p>
							<span className="font-medium">Longest shared break:</span>{' '}
							{comparison.longestCommonFreeStretch
								? `${comparison.longestCommonFreeStretch.lengthDays} days (${comparison.longestCommonFreeStretch.from}–${comparison.longestCommonFreeStretch.to})`
								: 'none'}
						</p>
					</section>

					<div
						className="flex flex-wrap gap-3 text-xs text-slate-600 dark:text-slate-300"
						aria-label="Legend"
					>
						<span className="inline-flex items-center gap-1">
							<span className="inline-block h-3 w-3 rounded-sm bg-emerald-50 ring-1 ring-emerald-300" />
							Common free days (F)
						</span>
						<span className="inline-flex items-center gap-1">
							<span className="inline-block h-3 w-3 rounded-sm bg-slate-200 ring-1 ring-slate-400" />
							Both working (W)
						</span>
						<span className="inline-flex items-center gap-1">
							<span className="inline-block h-3 w-3 rounded-sm bg-sky-100 ring-1 ring-sky-300" />
							A working only (A)
						</span>
						<span className="inline-flex items-center gap-1">
							<span className="inline-block h-3 w-3 rounded-sm bg-amber-100 ring-1 ring-amber-300" />
							B working only (B)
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
							Common free dates
						</h2>
						{comparison.commonFree.length === 0 ? (
							<p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
								No shared free days in this period.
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
									'Common free day — neither schedule has work on this date.'}
								{selectedState === 'both_occupied' &&
									'Both working — each schedule has work on this date.'}
								{selectedState === 'a_only' &&
									'Only Schedule A is working on this date.'}
								{selectedState === 'b_only' &&
									'Only Schedule B is working on this date.'}
								{!selectedState &&
									'Outside the selected month (adjacent padding).'}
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
					<p className="font-semibold">Share this comparison summary?</p>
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
								setShareStatus('Sharing cancelled')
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
