'use client'

/**
 * Phase 2B Shift Work calendar — 2A.1 blue/green visuals plus custom cycles,
 * assignment overrides, and domain-backed day lookup.
 */

import {
	useEffect,
	useMemo,
	useRef,
	useState,
	type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import {
	emitProductEvent,
	emitShareReferralFromSearch,
	normalizePresetIdForAnalytics,
	toolIdFromSharePath,
} from '@/lib/analytics/product-events'
import {
	listReleasablePresets,
	applyValidatedOverride,
	removeValidatedOverride,
	cancelAssignmentOverride,
	replaceAssignmentOverride,
	emptyOverrideMap,
	resolveEffectiveAssignment,
	addCalendarDays,
	isValidPublicCivilDate,
	ShiftWorkDomainError,
	type AssignmentOverrideMap,
	type CalendarDayProjection,
	type ShiftKind,
	type WorkSchedule,
} from '@/lib/shift-work/domain'
import { useClientT, type Dictionary } from '@/lib/i18n/useClientT'
import { SHIFT_WORK_REAL_DATA_ENABLED } from '@/lib/shift-work/privacy'
import {
	buildScheduleFromUiConfig,
	isCustomizedPresetConfig,
	presetDefaultDurationHours,
	type ShiftCalendarConfig,
} from '@/lib/shift-work/ui-schedule-config'
import {
	draftFromPreset,
	buildScheduleFromCustomDraft,
	type CustomCycleDraft,
} from '@/lib/shift-work/ui-custom-cycle'
import {
	computeReportingSafe,
	lookupDateSafe,
	projectMonthSafe,
	projectYearSafe,
	reportingBoundsForView,
	type CalcResult,
} from '@/lib/shift-work/ui-projection-state'
import {
	crewLabelForOffset,
	cycleOffsetForCrew,
	getFirefighterCrewOffsetMap,
	isFirefighterPresetId,
	listFirefighterCrewLabels,
	type FirefighterCrewLabel,
} from '@/lib/shift-work/firefighter/crew'
import {
	buildFifoTemplateDraft,
	getFifoTemplate,
	isFifoTemplateId,
	FIFO_TEMPLATES,
	type FifoTemplateId,
} from '@/lib/shift-work/fifo'
import {
	buildNurseTemplateDraft,
	getNurseTemplate,
	isNurseTemplateId,
	NURSE_TEMPLATES,
	type NurseTemplateId,
} from '@/lib/shift-work/nurse'
import {
	createBackupDocument,
	createLocalStorageAdapter,
	createScheduleId,
	downloadBackupJson,
	parseBackupDocument,
	workspaceFromUiState,
	WORKSPACE_STORAGE_KEY,
	type BackupDocument,
	type BackupPreview,
	type PersistedWorkspace,
	type ShiftWorkStorage,
} from '@/lib/shift-work/persistence'
import {
	fingerprintWorkspace,
	shouldApplyLoadResult,
	statusFromLoadResult,
	type PersistenceUiStatus,
} from '@/lib/shift-work/persistence/session'
import { PersistenceControls } from '@/components/shift-work/persistence-controls'
import { ExportControls } from '@/components/shift-work/export-controls'
import {
	buildExportModel,
	downloadCsvFile,
	downloadIcsFile,
	downloadPdfBytes,
	generateShiftWorkPdf,
	serializeCsv,
	serializeIcsCalendar,
	type ExportPeriodKind,
	type PaperSize,
} from '@/lib/shift-work/export'
import {
	buildPublicToolSourceUrl,
	buildScheduleSharePayload,
	copyTextToClipboard,
	shareViaWebShare,
	type SharePayload,
} from '@/lib/share'
import {
	areCycleDraftsEquivalent,
	isPristineFifoTemplateDraft,
	isPristineNurseTemplateDraft,
	resolveEffectiveAdvancedScheduleFields,
	scheduleHasDiscardableUserChanges,
	summarizeActiveSchedule,
} from '@/lib/shift-work/ui-schedule-summary'
import { CustomCycleEditor } from '@/components/shift-work/custom-cycle-editor'
import { DayDetailPanel } from '@/components/shift-work/day-detail-panel'
import { FirefighterCrewRotationPanel } from '@/components/shift-work/firefighter-crew-rotation-panel'
import {
	defaultWeekStartForLocale,
	explicitWeekStartPreference,
	formatHours,
	type WeekStart,
	type WeekStartPreferenceSource,
} from '@/lib/shift-work/i18n'

type PendingScheduleReplace =
	| { kind: 'nurse-template'; templateId: NurseTemplateId }
	| { kind: 'fifo-template'; templateId: FifoTemplateId }
	| { kind: 'preset'; presetId: string }
	| { kind: 'editor-apply'; draft: CustomCycleDraft }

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

function cloneCustomDraft (draft: CustomCycleDraft): CustomCycleDraft {
	return {
		...draft,
		slots: draft.slots.map((slot) => ({ ...slot })),
	}
}

/** Pad civil month/day for ISO YYYY-MM-DD helpers. */
function pad2 (value: number): string {
	return String(value).padStart(2, '0')
}

/**
 * Shift a civil date by whole months, clamping the day into the destination
 * month (e.g. Jan 31 + 1 month → Feb 28/29). Used for PageUp/PageDown focus.
 */
function shiftCivilDateByMonths (iso: string, deltaMonths: number): string {
	const [yearRaw, monthRaw, dayRaw] = iso.split('-').map(Number)
	const year = yearRaw ?? 1970
	const month = monthRaw ?? 1
	const day = dayRaw ?? 1
	const absolute = year * 12 + (month - 1) + deltaMonths
	const nextYear = Math.floor(absolute / 12)
	const nextMonth = (absolute % 12) + 1
	const lastDay = new Date(Date.UTC(nextYear, nextMonth, 0)).getUTCDate()
	const nextDay = Math.min(day, lastDay)
	return `${nextYear}-${pad2(nextMonth)}-${pad2(nextDay)}`
}

/**
 * Arrow-key navigation target via civil-day arithmetic (±1 / ±7).
 * Returns null when the candidate is outside supported public dates so the
 * focused cell stays put at the boundary instead of clamping a grid index.
 */
function shiftCivilDateByDays (iso: string, deltaDays: number): string | null {
	try {
		const next = addCalendarDays(iso, deltaDays)
		return isValidPublicCivilDate(next) ? next : null
	} catch {
		return null
	}
}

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

function domainErrorMessage (err: unknown, t: Translate): string {
	if (err instanceof ShiftWorkDomainError) return err.message
	return t('shift-work/ui.calendar.validationError')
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
	options: {
		compact?: boolean
		kind?: ShiftKind | null
		/** FIFO home / R&R roster position (no modeled work interval). */
		fifoHome?: boolean
	} = {},
): string {
	const compact = options.compact === true
	if (!cell.inCurrentMonth) {
		return compact
			? 'bg-slate-100/80 text-slate-400 dark:bg-slate-800/60 dark:text-slate-500'
			: 'bg-slate-50 text-slate-400 dark:bg-slate-900/40 dark:text-slate-500'
	}
	if (cell.isOccupied) {
		// Nurse / custom-kind tinting — symbols remain the primary differentiator.
		if (options.kind === 'night') {
			return compact
				? 'bg-indigo-100 text-indigo-950 dark:bg-indigo-900/50 dark:text-indigo-100'
				: 'bg-indigo-100 text-indigo-950 dark:bg-indigo-900/40 dark:text-indigo-50'
		}
		if (options.kind === 'evening') {
			return compact
				? 'bg-amber-100 text-amber-950 dark:bg-amber-900/50 dark:text-amber-100'
				: 'bg-amber-100 text-amber-950 dark:bg-amber-900/40 dark:text-amber-50'
		}
		return compact
			? 'bg-sky-100 text-sky-950 dark:bg-sky-900/50 dark:text-sky-100'
			: 'bg-sky-100 text-sky-950 dark:bg-sky-900/40 dark:text-sky-50'
	}
	// Home roster positions stay free of work intervals but are not unlabeled
	// generic free days — travel reality remains unknown.
	if (options.fifoHome) {
		return compact
			? 'bg-stone-100 text-stone-900 dark:bg-stone-800/70 dark:text-stone-100'
			: 'bg-stone-100 text-stone-950 dark:bg-stone-900/50 dark:text-stone-50'
	}
	return compact
		? 'bg-emerald-50 text-emerald-950 dark:bg-emerald-900/40 dark:text-emerald-100'
		: 'bg-emerald-50 text-emerald-950 dark:bg-emerald-950/30 dark:text-emerald-50'
}

/** Text symbol for shift kind — required alongside color for a11y. */
function kindSymbol (
	kind: ShiftKind | null | undefined,
	options: { fifoSite?: boolean } = {},
): string | null {
	if (options.fifoSite) return 'S'
	if (kind === 'day') return 'D'
	if (kind === 'evening') return 'E'
	if (kind === 'night') return 'N'
	if (kind === 'work' || kind === 'custom') return 'W'
	return null
}

/**
 * Resolve the starting shift kind for a civil date when an assignment begins.
 * Carry-in-only days return null so the carry arrow stays the primary cue.
 */
function startingKindForCell (
	schedule: WorkSchedule | null | undefined,
	cell: CalendarDayProjection,
	overrides: AssignmentOverrideMap,
): ShiftKind | null {
	if (!schedule || !cell.hasAssignmentStart) return null
	try {
		const assignment = resolveEffectiveAssignment(
			schedule,
			cell.date,
			overrides,
		)
		return assignment.createsWorkInterval ? assignment.shiftDefinition.kind : null
	} catch {
		return null
	}
}

/**
 * FIFO roster cue for a civil date: site work start vs home / R&R position.
 * Does not infer travel or claim physical presence at home.
 */
function fifoRosterMarkForCell (
	schedule: WorkSchedule | null | undefined,
	cell: CalendarDayProjection,
	overrides: AssignmentOverrideMap,
): 'site' | 'home' | null {
	if (!schedule || !cell.inCurrentMonth) return null
	try {
		const assignment = resolveEffectiveAssignment(
			schedule,
			cell.date,
			overrides,
		)
		if (assignment.createsWorkInterval) {
			return cell.hasAssignmentStart ? 'site' : null
		}
		const def = assignment.shiftDefinition
		if (def.shortName === 'Home' || def.colorToken === 'home') {
			return 'home'
		}
		return null
	} catch {
		return null
	}
}

function ShareIcon () {
	return (
		<svg
			className="h-4 w-4 shrink-0"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinejoin="round"
			strokeLinecap="round"
			aria-hidden
		>
			<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
			<polyline points="16 6 12 2 8 6" />
			<line x1="12" y1="2" x2="12" y2="15" />
		</svg>
	)
}

/** Split a flat month projection into ARIA grid rows of seven civil dates. */
function chunkCalendarWeeks (
	cells: CalendarDayProjection[],
): CalendarDayProjection[][] {
	const weeks: CalendarDayProjection[][] = []
	for (let i = 0; i < cells.length; i += 7) {
		weeks.push(cells.slice(i, i + 7))
	}
	return weeks
}

export type ShiftCalendarAppProps = {
	/** Verified preset id used for the initial configuration. */
	initialPresetId?: string
	initialAnchorDate?: string
	/** Initial cycle offset (crew A/B/C maps onto this for duty presets). */
	initialCycleOffset?: number
	/** Initial local shift start time (HH:mm). */
	initialStartTime?: string
	initialTimezone?: string
	initialYear?: number
	initialMonth?: number
	initialView?: ViewMode
	/** Canonical public path shared without personal configuration. */
	sharePath?: string
	/** When false, omit the in-app H1 so the SSR page H1 remains unique. */
	showPageHeader?: boolean
	/**
	 * When set, only these releasable presets appear in the pattern selector.
	 * Used by profession tools that must not dump the full catalog.
	 */
	allowedPresetIds?: readonly string[]
	/**
	 * Show the firefighter crew / platoon picker when the active preset
	 * exposes verified crewOffsetByLabel metadata.
	 */
	enableCrewPicker?: boolean
	/**
	 * Optional all-crew month occupancy matrix (firefighter profession UX).
	 */
	enableAllCrewOverview?: boolean
	/**
	 * Nurse profession UX: template picker + day/evening/night cell cues.
	 */
	enableNurseTemplates?: boolean
	/**
	 * FIFO profession UX: roster template picker + site/home cell cues.
	 */
	enableFifoTemplates?: boolean
	/** Optional initial custom draft (nurse or FIFO template pack). */
	initialCustomDraft?: CustomCycleDraft | null
	/** Optional nurse template id matching initialCustomDraft. */
	initialNurseTemplateId?: NurseTemplateId
	/** Optional FIFO template id matching initialCustomDraft. */
	initialFifoTemplateId?: FifoTemplateId
	/**
	 * Server-loaded `shift-work/ui` dictionary from loadNamespaces.
	 * Prevents raw translation keys in SSR HTML and hydration flash.
	 */
	initialDict?: Dictionary
	/**
	 * Active UI / formatting locale (EN or market locales such as pt-BR).
	 * Does not change calculation semantics.
	 */
	locale?: import('@/lib/i18n').RoutingLocale
	/**
	 * Optional storage repository override (unit / browser tests).
	 * Production uses the localStorage adapter created on the client.
	 */
	storage?: ShiftWorkStorage
}

export function ShiftCalendarApp ({
	initialPresetId = '2-on-2-off',
	initialAnchorDate = '2026-01-01',
	initialCycleOffset = 0,
	initialStartTime = '08:00',
	initialTimezone,
	initialYear,
	initialMonth,
	initialView = 'month',
	sharePath = '/shift-work/calendar',
	showPageHeader = true,
	allowedPresetIds,
	enableCrewPicker = false,
	enableAllCrewOverview = false,
	enableNurseTemplates = false,
	enableFifoTemplates = false,
	initialCustomDraft = null,
	initialNurseTemplateId,
	initialFifoTemplateId,
	initialDict = {},
	locale = 'en',
	storage: storageProp,
}: ShiftCalendarAppProps = {}) {
	const t = useClientT(locale, SHIFT_WORK_NS, initialDict)
	const releasable = useMemo(() => {
		const all = listReleasablePresets()
		if (!allowedPresetIds || allowedPresetIds.length === 0) return all
		const allowed = new Set(allowedPresetIds)
		return all.filter((preset) => allowed.has(preset.id))
	}, [allowedPresetIds])
	const [config, setConfig] = useState<ShiftCalendarConfig>(() => ({
		presetId: initialPresetId,
		anchorDate: initialAnchorDate,
		cycleOffset: initialCycleOffset,
		startTime: initialStartTime,
		durationHours: presetDefaultDurationHours(initialPresetId),
		timezone: initialTimezone || suggestedTimezone(),
	}))
	const [view, setView] = useState<ViewMode>(initialView)
	const [cursor, setCursor] = useState(() => {
		const iso = todayIso()
		const [y, m] = iso.split('-').map(Number)
		return {
			year: initialYear ?? y!,
			month: initialMonth ?? m!,
		}
	})
	const [selectedDate, setSelectedDate] = useState<string | null>(null)
	const [shareStatus, setShareStatus] = useState<string | null>(null)
	const [advancedOpen, setAdvancedOpen] = useState(false)
	const [editorOpen, setEditorOpen] = useState(false)
	const [editorDraft, setEditorDraft] = useState<CustomCycleDraft | null>(
		null,
	)
	const [appliedCustomDraft, setAppliedCustomDraft] =
		useState<CustomCycleDraft | null>(() =>
			initialCustomDraft ? cloneCustomDraft(initialCustomDraft) : null,
		)
	const [activeNurseTemplateId, setActiveNurseTemplateId] =
		useState<NurseTemplateId | null>(() => {
			if (
				initialNurseTemplateId &&
				isNurseTemplateId(initialNurseTemplateId)
			) {
				return initialNurseTemplateId
			}
			const fromDraft = initialCustomDraft?.sourceTemplateId
			return fromDraft && isNurseTemplateId(fromDraft) ? fromDraft : null
		})
	const [activeFifoTemplateId, setActiveFifoTemplateId] =
		useState<FifoTemplateId | null>(() => {
			if (initialFifoTemplateId && isFifoTemplateId(initialFifoTemplateId)) {
				return initialFifoTemplateId
			}
			const fromDraft = initialCustomDraft?.sourceTemplateId
			return fromDraft && isFifoTemplateId(fromDraft) ? fromDraft : null
		})
	const [pendingReplace, setPendingReplace] =
		useState<PendingScheduleReplace | null>(null)
	const [overrides, setOverrides] = useState<AssignmentOverrideMap>(() =>
		emptyOverrideMap(),
	)
	const [overrideError, setOverrideError] = useState<string | null>(null)
	const [editorError, setEditorError] = useState<string | null>(null)
	const [scheduleId, setScheduleId] = useState(() => createScheduleId())
	const [persistenceStatus, setPersistenceStatus] =
		useState<PersistenceUiStatus>('loading')
	const [hydrationComplete, setHydrationComplete] = useState(false)
	const [storageRevision, setStorageRevision] = useState<number | null>(null)
	const [persistenceConflict, setPersistenceConflict] = useState(false)
	const [restorePreview, setRestorePreview] = useState<BackupPreview | null>(
		null,
	)
	const [pendingRestoreDocument, setPendingRestoreDocument] =
		useState<BackupDocument | null>(null)
	const [resetConfirmOpen, setResetConfirmOpen] = useState(false)
	const [restoreMessage, setRestoreMessage] = useState<string | null>(null)
	const [exportPeriodKind, setExportPeriodKind] =
		useState<ExportPeriodKind>('month')
	const [exportPaperSize, setExportPaperSize] = useState<PaperSize>('a4')
	const [exportBusy, setExportBusy] = useState(false)
	const [exportStatus, setExportStatus] = useState<string | null>(null)
	const [sharePreviewOpen, setSharePreviewOpen] = useState(false)
	const [pendingSharePayload, setPendingSharePayload] =
		useState<SharePayload | null>(null)
	// New sessions seed from locale default (EN Sunday / pt-BR Monday).
	// Explicit prefs and restored workspaces always win over language.
	const [weekStart, setWeekStart] = useState<WeekStart>(() =>
		defaultWeekStartForLocale(locale),
	)
	const [weekStartSource, setWeekStartSource] =
		useState<WeekStartPreferenceSource>('locale-default')
	const lastValid = useRef<WorkSchedule | null>(null)
	const monthGridRef = useRef<HTMLDivElement | null>(null)
	const discardDialogRef = useRef<HTMLDivElement | null>(null)
	const discardCancelRef = useRef<HTMLButtonElement | null>(null)
	const replaceFocusRestoreRef = useRef<HTMLElement | null>(null)
	const storageRef = useRef<ShiftWorkStorage | null>(storageProp ?? null)
	const loadGenerationRef = useRef(0)
	const sessionDirtyRef = useRef(false)
	const hydrationCompleteRef = useRef(false)
	const storageRevisionRef = useRef<number | null>(null)
	const seedFingerprintRef = useRef<string | null>(null)
	const lastSavedFingerprintRef = useRef<string | null>(null)
	const saveTimerRef = useRef<number | null>(null)
	const skipNextSaveRef = useRef(false)
	const blockedPersistenceRef = useRef(false)
	const today = todayIso()

	function buildCurrentWorkspace (): PersistedWorkspace {
		return workspaceFromUiState({
			scheduleId,
			config,
			customDraft: appliedCustomDraft,
			nurseTemplateId: activeNurseTemplateId,
			fifoTemplateId: activeFifoTemplateId,
			overrides,
			preferences: {
				view,
				year: cursor.year,
				month: cursor.month,
				weekStart,
				weekStartSource,
			},
		})
	}

	function applyWorkspaceToState (workspace: PersistedWorkspace) {
		// Applying a restored workspace must not immediately re-save itself.
		skipNextSaveRef.current = true
		sessionDirtyRef.current = false
		setScheduleId(workspace.scheduleId)
		setConfig({ ...workspace.config })
		setAppliedCustomDraft(
			workspace.customDraft
				? cloneCustomDraft(workspace.customDraft)
				: null,
		)
		setActiveNurseTemplateId(
			workspace.nurseTemplateId &&
				isNurseTemplateId(workspace.nurseTemplateId)
				? workspace.nurseTemplateId
				: null,
		)
		setActiveFifoTemplateId(
			workspace.fifoTemplateId && isFifoTemplateId(workspace.fifoTemplateId)
				? workspace.fifoTemplateId
				: null,
		)
		setOverrides({ ...workspace.overrides })
		if (workspace.preferences.view) {
			setView(workspace.preferences.view)
		}
		if (
			typeof workspace.preferences.year === 'number' &&
			typeof workspace.preferences.month === 'number'
		) {
			setCursor({
				year: workspace.preferences.year,
				month: workspace.preferences.month,
			})
		}
		// Prefer stored preference; historical workspaces without it stay Monday-first.
		const restoredWeekStart =
			workspace.preferences.weekStart === 0 ||
			workspace.preferences.weekStart === 1
				? workspace.preferences.weekStart
				: 1
		setWeekStart(restoredWeekStart)
		setWeekStartSource(
			workspace.preferences.weekStartSource === 'explicit'
				? 'explicit'
				: 'locale-default',
		)
		seedFingerprintRef.current = fingerprintWorkspace(workspace)
	}

	function getStorage (): ShiftWorkStorage {
		if (storageRef.current) return storageRef.current
		const adapter = createLocalStorageAdapter()
		storageRef.current = adapter
		return adapter
	}

	// Intentionally omit `t` from deps — useClientT returns a new function each render.
	const schedule = useMemo(() => {
		try {
			const built = appliedCustomDraft
				? buildScheduleFromCustomDraft({
						draft: appliedCustomDraft,
						anchorDate: config.anchorDate,
						timezone: config.timezone,
						cycleOffset: config.cycleOffset,
						weekStart,
					})
				: buildScheduleFromUiConfig({ ...config, weekStart })
			// Bind the live WorkSchedule to the persisted schedule identity so
			// assignment IDs / ICS UIDs stay stable across rebuilds and reloads.
			const next = { ...built, id: scheduleId }
			lastValid.current = next
			return { ok: true as const, value: next }
		} catch (err) {
			const message =
				err instanceof ShiftWorkDomainError
					? err.message
					: 'INVALID_CONFIGURATION'
			return { ok: false as const, message, value: lastValid.current }
		}
	}, [config, appliedCustomDraft, scheduleId, weekStart])

	const scheduleError = !schedule.ok
		? `${
			schedule.message === 'INVALID_CONFIGURATION'
				? t('shift-work/ui.calendar.validationError')
				: schedule.message
		}. ${t('shift-work/ui.calendar.keptPrevious')}`
		: null

	const active = schedule.value
	const analyticsToolId = toolIdFromSharePath(sharePath)

	useEffect(() => {
		emitProductEvent({
			name: 'tool_opened',
			params: { tool_id: analyticsToolId, locale },
			dedupeKey: `open:${analyticsToolId}:${locale}`,
		})
		if (typeof window !== 'undefined') {
			emitShareReferralFromSearch(
				window.location.search,
				locale,
				analyticsToolId,
			)
		}
	}, [analyticsToolId, locale])

	/*
	 * Emit calculation_completed only after a successful schedule resolution
	 * for the current interactive view — never while buildSchedule fails
	 * (Phase 7E audit remediation).
	 */
	useEffect(() => {
		if (!schedule.ok) return
		const patternKey =
			normalizePresetIdForAnalytics(config.presetId) ||
			config.presetId ||
			'custom'
		emitProductEvent({
			name: 'calculation_completed',
			params: {
				tool_id: analyticsToolId,
				result_kind: view === 'year' ? 'year' : 'month',
				ok: 'true',
			},
			dedupeKey: `calc:${analyticsToolId}:${view}:${patternKey}`,
		})
	}, [schedule.ok, analyticsToolId, view, config.presetId])

	// Keep revision ref aligned for async save / conflict handlers.
	useEffect(() => {
		storageRevisionRef.current = storageRevision
	}, [storageRevision])

	/**
	 * Initial restore — client only. Landing defaults apply only when storage
	 * is missing; never overwrite corrupt / unsupported raw payloads.
	 */
	useEffect(() => {
		if (storageProp) {
			storageRef.current = storageProp
		}
		const generation = loadGenerationRef.current + 1
		loadGenerationRef.current = generation
		let cancelled = false

		async function hydrate () {
			const storage = getStorage()
			const result = await storage.loadWorkspace()
			if (cancelled) return
			if (
				!shouldApplyLoadResult({
					loadGeneration: generation,
					currentGeneration: loadGenerationRef.current,
					sessionDirty: sessionDirtyRef.current,
					result,
				})
			) {
				return
			}

			if (result.status === 'valid') {
				applyWorkspaceToState(result.workspace)
				setStorageRevision(result.revision)
				storageRevisionRef.current = result.revision
				lastSavedFingerprintRef.current = fingerprintWorkspace(
					result.workspace,
				)
				blockedPersistenceRef.current = false
				setPersistenceStatus(statusFromLoadResult(result))
			} else {
				const seed = buildCurrentWorkspace()
				seedFingerprintRef.current = fingerprintWorkspace(seed)
				lastSavedFingerprintRef.current = null
				blockedPersistenceRef.current =
					result.status === 'corrupt' ||
					result.status === 'unsupported_version'
				setPersistenceStatus(statusFromLoadResult(result))
				setStorageRevision(null)
				storageRevisionRef.current = null
			}

			hydrationCompleteRef.current = true
			setHydrationComplete(true)
		}

		void hydrate()
		return () => {
			cancelled = true
		}
		// Mount-only hydrate; intentional empty deps aside from injected storage.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [storageProp])

	/**
	 * Auto-save after hydration. Skips untouched landing defaults, invalid
	 * schedules, and corrupt/unsupported storage that must stay preserved.
	 */
	useEffect(() => {
		if (!hydrationComplete) return
		if (skipNextSaveRef.current) {
			skipNextSaveRef.current = false
			return
		}
		if (!schedule.ok || !active) return
		if (blockedPersistenceRef.current) return

		const workspace = buildCurrentWorkspace()
		const fingerprint = fingerprintWorkspace(workspace)
		if (
			seedFingerprintRef.current &&
			fingerprint === seedFingerprintRef.current &&
			storageRevisionRef.current === null
		) {
			// Untouched landing defaults — do not invent a saved workspace yet.
			return
		}
		if (fingerprint === lastSavedFingerprintRef.current) {
			return
		}

		sessionDirtyRef.current = true
		if (saveTimerRef.current != null) {
			window.clearTimeout(saveTimerRef.current)
		}
		saveTimerRef.current = window.setTimeout(() => {
			void (async () => {
				setPersistenceStatus('saving')
				const storage = getStorage()
				const result = await storage.saveWorkspace(
					workspace,
					storageRevisionRef.current,
				)
				if (result.status === 'success') {
					sessionDirtyRef.current = false
					seedFingerprintRef.current = fingerprint
					lastSavedFingerprintRef.current = fingerprint
					setStorageRevision(result.revision)
					storageRevisionRef.current = result.revision
					setPersistenceConflict(false)
					setPersistenceStatus('saved')
					return
				}
				if (result.status === 'revision_conflict') {
					setPersistenceConflict(true)
					setPersistenceStatus('conflict')
					return
				}
				if (result.status === 'quota_failure') {
					setPersistenceStatus('quota')
					return
				}
				if (result.status === 'validation_failure') {
					setPersistenceStatus('validation')
					return
				}
				if (result.status === 'storage_unavailable') {
					setPersistenceStatus('unavailable')
					return
				}
				setPersistenceStatus('write_error')
			})()
		}, 280)

		return () => {
			if (saveTimerRef.current != null) {
				window.clearTimeout(saveTimerRef.current)
				saveTimerRef.current = null
			}
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [
		hydrationComplete,
		schedule.ok,
		active,
		scheduleId,
		config,
		appliedCustomDraft,
		activeNurseTemplateId,
		activeFifoTemplateId,
		overrides,
		view,
		cursor.year,
		cursor.month,
		// Week-start preference must persist across language switches (Phase 6D).
		weekStart,
		weekStartSource,
	])

	/**
	 * Cross-tab awareness via the storage event. Fail-closed: dirty sessions
	 * get a conflict banner instead of silent clobber (Architecture §9.3.1).
	 */
	useEffect(() => {
		if (typeof window === 'undefined') return

		async function handleStorage (event: StorageEvent) {
			if (event.key !== WORKSPACE_STORAGE_KEY) return
			if (!hydrationCompleteRef.current) return

			if (sessionDirtyRef.current) {
				setPersistenceConflict(true)
				setPersistenceStatus('conflict')
				return
			}

			const storage = getStorage()
			const result = await storage.loadWorkspace()
			if (result.status === 'valid') {
				applyWorkspaceToState(result.workspace)
				setStorageRevision(result.revision)
				storageRevisionRef.current = result.revision
				setPersistenceStatus('saved')
				setPersistenceConflict(false)
			} else if (result.status === 'missing') {
				setStorageRevision(null)
				storageRevisionRef.current = null
				setPersistenceStatus('missing')
			}
		}

		window.addEventListener('storage', handleStorage)
		return () => window.removeEventListener('storage', handleStorage)
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [])

	// Explicit Result — never treat a thrown INVALID_INTERVAL as an empty month.
	const monthProjection = useMemo((): CalcResult<CalendarDayProjection[]> => {
		if (!active || view !== 'month') {
			return { status: 'ok', value: [] }
		}
		return projectMonthSafe(active, cursor.year, cursor.month, overrides)
	}, [active, cursor.year, cursor.month, view, overrides])

	// Skip expensive year expansion while the month view is active (~perf).
	const yearProjection = useMemo((): CalcResult<CalendarDayProjection[][]> => {
		if (!active || view !== 'year') {
			return { status: 'ok', value: [] }
		}
		return projectYearSafe(active, cursor.year, overrides)
	}, [active, cursor.year, view, overrides])

	const monthCells = useMemo(
		() => (monthProjection.status === 'ok' ? monthProjection.value : []),
		[monthProjection],
	)
	const monthWeeks = useMemo(
		() => chunkCalendarWeeks(monthCells),
		[monthCells],
	)
	const yearMonths = useMemo(
		() => (yearProjection.status === 'ok' ? yearProjection.value : []),
		[yearProjection],
	)

	// Keep keyboard focus on the selected day cell after navigation/rerender.
	useEffect(() => {
		if (view !== 'month' || !selectedDate || !monthGridRef.current) return
		if (pendingReplace) return
		const target = monthGridRef.current.querySelector<HTMLElement>(
			`[data-testid="shift-work-day-cell"][data-date="${selectedDate}"]`,
		)
		if (target && document.activeElement !== target) {
			target.focus()
		}
	}, [
		selectedDate,
		view,
		cursor.year,
		cursor.month,
		monthCells.length,
		pendingReplace,
	])

	/**
	 * Accessible alertdialog lifecycle: move focus inside on open (prefer the
	 * non-destructive Cancel control), trap Tab, Escape cancels, restore focus.
	 */
	useEffect(() => {
		if (!pendingReplace) return
		const previouslyFocused =
			replaceFocusRestoreRef.current ||
			(document.activeElement instanceof HTMLElement
				? document.activeElement
				: null)
		replaceFocusRestoreRef.current = previouslyFocused
		const focusCancel = () => {
			discardCancelRef.current?.focus()
		}
		// Defer so the dialog buttons exist in the DOM after paint.
		const timer = window.setTimeout(focusCancel, 0)

		function handleDocumentKeyDown (event: KeyboardEvent) {
			if (event.key === 'Escape') {
				event.preventDefault()
				event.stopPropagation()
				setPendingReplace(null)
				return
			}
			if (event.key !== 'Tab' || !discardDialogRef.current) return
			const focusable = Array.from(
				discardDialogRef.current.querySelectorAll<HTMLElement>(
					'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
				),
			).filter((el) => el.offsetParent !== null || el === document.activeElement)
			if (focusable.length === 0) return
			const first = focusable[0]!
			const last = focusable[focusable.length - 1]!
			const active = document.activeElement
			if (event.shiftKey) {
				if (active === first || !discardDialogRef.current.contains(active)) {
					event.preventDefault()
					last.focus()
				}
			} else if (active === last || !discardDialogRef.current.contains(active)) {
				event.preventDefault()
				first.focus()
			}
		}

		document.addEventListener('keydown', handleDocumentKeyDown, true)
		return () => {
			window.clearTimeout(timer)
			document.removeEventListener('keydown', handleDocumentKeyDown, true)
		}
	}, [pendingReplace])

	// Restore focus to the invoking control after the confirm dialog closes.
	useEffect(() => {
		if (pendingReplace) return
		const restore = replaceFocusRestoreRef.current
		if (!restore) return
		replaceFocusRestoreRef.current = null
		window.setTimeout(() => {
			if (document.contains(restore)) {
				restore.focus()
				return
			}
			// Fallback: edit control or first focusable day cell.
			const edit = document.querySelector<HTMLElement>(
				'[data-testid="shift-work-edit-schedule"]',
			)
			if (edit) {
				edit.focus()
				return
			}
			monthGridRef.current
				?.querySelector<HTMLElement>(
					'[data-testid="shift-work-day-cell"][tabindex="0"]',
				)
				?.focus()
		}, 0)
	}, [pendingReplace])

	function handleMonthGridKeyDown (event: ReactKeyboardEvent<HTMLDivElement>) {
		if (monthCells.length === 0) return
		const currentDate =
			selectedDate && monthCells.some((cell) => cell.date === selectedDate)
				? selectedDate
				: (monthCells.find((cell) => cell.inCurrentMonth)?.date ??
					monthCells[0]?.date)
		if (!currentDate) return
		const index = monthCells.findIndex((cell) => cell.date === currentDate)
		if (index < 0) return

		/**
		 * Commit a keyboard navigation target: update month cursor when the
		 * civil date leaves the visible month, keep one roving tabindex via
		 * selectedDate, and clear stale override errors.
		 */
		function commitNavigatedDate (nextDate: string) {
			if (nextDate === currentDate) return
			event.preventDefault()
			event.stopPropagation()
			const [nextYear, nextMonth] = nextDate.split('-').map(Number)
			if (nextYear !== cursor.year || nextMonth !== cursor.month) {
				setCursor({ year: nextYear!, month: nextMonth! })
			}
			setSelectedDate(nextDate)
			setOverrideError(null)
		}

		switch (event.key) {
			case 'ArrowLeft':
			case 'ArrowRight':
			case 'ArrowUp':
			case 'ArrowDown': {
				// Civil ±1 / ±7 — do not clamp to the rendered grid index, or
				// months that start on Monday (no leading padding) trap focus.
				const dayDelta =
					event.key === 'ArrowLeft'
						? -1
						: event.key === 'ArrowRight'
							? 1
							: event.key === 'ArrowUp'
								? -7
								: 7
				const nextDate = shiftCivilDateByDays(currentDate, dayDelta)
				if (!nextDate) {
					event.preventDefault()
					event.stopPropagation()
					return
				}
				commitNavigatedDate(nextDate)
				return
			}
			case 'Home': {
				const nextIndex = index - (index % 7)
				const next = monthCells[nextIndex]
				if (!next || next.date === currentDate) return
				commitNavigatedDate(next.date)
				return
			}
			case 'End': {
				const nextIndex = Math.min(
					monthCells.length - 1,
					index - (index % 7) + 6,
				)
				const next = monthCells[nextIndex]
				if (!next || next.date === currentDate) return
				commitNavigatedDate(next.date)
				return
			}
			case 'PageUp':
			case 'PageDown': {
				// One key event → one month step. Stop bubbling so the grid and
				// focused cell do not both handle PageUp/PageDown.
				const delta = event.key === 'PageDown' ? 1 : -1
				const candidate = shiftCivilDateByMonths(currentDate, delta)
				const nextDate = isValidPublicCivilDate(candidate)
					? candidate
					: null
				if (!nextDate) {
					event.preventDefault()
					event.stopPropagation()
					return
				}
				commitNavigatedDate(nextDate)
				return
			}
			default:
				return
		}
	}

	const viewProjectionError =
		view === 'month' && monthProjection.status === 'error'
			? monthProjection.message
			: view === 'year' && yearProjection.status === 'error'
				? yearProjection.message
				: null

	/**
	 * Reporting bounds come from civil month/year math only — never from cells.
	 * When the active view projection failed, withhold statistics entirely so
	 * empty/stale/zero values are not shown as valid results.
	 */
	const reporting = useMemo(() => {
		if (!active) return null
		if (viewProjectionError) {
			return {
				status: 'error' as const,
				message: viewProjectionError,
			}
		}
		const bounds = reportingBoundsForView(view, cursor.year, cursor.month)
		return computeReportingSafe(active, bounds, overrides)
	}, [active, view, cursor.year, cursor.month, overrides, viewProjectionError])

	const reportingBounds = reportingBoundsForView(
		view,
		cursor.year,
		cursor.month,
	)

	const dayLookupResult = useMemo(() => {
		if (!active || !selectedDate) return null
		return lookupDateSafe(active, selectedDate, overrides)
	}, [active, selectedDate, overrides])

	const dayLookup =
		dayLookupResult?.status === 'ok' ? dayLookupResult.value : null
	const lookupError =
		dayLookupResult?.status === 'error' ? dayLookupResult.message : null

	const projectionErrorBanner = viewProjectionError
		? `${t('shift-work/ui.calendar.projectionError')}: ${viewProjectionError}. ${t('shift-work/ui.calendar.projectionErrorHint')}`
		: reporting?.status === 'error' && !viewProjectionError
			? `${t('shift-work/ui.calendar.reportingError')}: ${reporting.message}`
			: null

	const displayError = scheduleError || projectionErrorBanner

	const workDefinitions = useMemo(() => {
		if (!active) return []
		return active.shiftDefinitions.filter((def) => def.countsAsWork)
	}, [active])

	const isCustom = isCustomizedPresetConfig(config)
	const realData = SHIFT_WORK_REAL_DATA_ENABLED
	const presetLabel = t(`shift-work/ui.presets.${config.presetId}`)
	const hasCustomPattern = appliedCustomDraft != null
	const crewOffsets = enableCrewPicker
		? getFirefighterCrewOffsetMap(config.presetId)
		: null
	const crewLabels =
		crewOffsets != null ? listFirefighterCrewLabels(config.presetId) : []
	const activeCrewLabel =
		crewOffsets != null
			? crewLabelForOffset(config.presetId, config.cycleOffset)
			: null
	const showCrewPicker = crewOffsets != null && !hasCustomPattern
	const showAllCrewOverview =
		enableAllCrewOverview &&
		isFirefighterPresetId(config.presetId) &&
		!hasCustomPattern
	const showNurseTemplates = enableNurseTemplates
	const showFifoTemplates = enableFifoTemplates
	const showProfessionTemplates = showNurseTemplates || showFifoTemplates
	const showFifoLegend = showFifoTemplates
	const showKindLegend =
		!showFifoLegend &&
		(showNurseTemplates ||
			(hasCustomPattern &&
				Boolean(
					appliedCustomDraft?.slots.some(
						(slot) =>
							slot.kind === 'day' ||
							slot.kind === 'evening' ||
							slot.kind === 'night',
					),
				)))

	/** Site/Home roster-position counts for the active reporting window (FIFO). */
	const fifoRosterDayCounts = useMemo(() => {
		if (!showFifoLegend || !active) return null
		const cells =
			view === 'month'
				? monthCells
				: yearMonths.flatMap((weekRows) => weekRows)
		let site = 0
		let home = 0
		for (const cell of cells) {
			if (!cell.inCurrentMonth) continue
			try {
				const assignment = resolveEffectiveAssignment(
					active,
					cell.date,
					overrides,
				)
				const def = assignment.shiftDefinition
				if (def.shortName === 'Site' || def.colorToken === 'site') {
					site += 1
				} else if (def.shortName === 'Home' || def.colorToken === 'home') {
					home += 1
				}
			} catch {
				// Skip dates that cannot resolve; stats remain occupancy-based.
			}
		}
		return { site, home }
	}, [
		showFifoLegend,
		active,
		view,
		monthCells,
		yearMonths,
		overrides,
	])

	const isUntouchedNurseTemplate = isPristineNurseTemplateDraft(
		appliedCustomDraft,
		activeNurseTemplateId,
	)
	const isUntouchedFifoTemplate = isPristineFifoTemplateDraft(
		appliedCustomDraft,
		activeFifoTemplateId,
	)
	const isUntouchedProfessionTemplate =
		isUntouchedNurseTemplate || isUntouchedFifoTemplate
	const hasDiscardableChanges = scheduleHasDiscardableUserChanges({
		draft: appliedCustomDraft,
		activeNurseTemplateId,
		activeFifoTemplateId,
		overrides,
	})
	const effectiveSummary = summarizeActiveSchedule({
		draft: appliedCustomDraft,
		startTime: config.startTime,
		durationHours: config.durationHours,
		cycleOffset: config.cycleOffset,
		timezone: config.timezone,
	})
	// Advanced start/duration must mirror the active draft, never stale preset fields.
	const effectiveAdvancedFields = resolveEffectiveAdvancedScheduleFields({
		draft: appliedCustomDraft,
		startTime: config.startTime,
		durationHours: config.durationHours,
	})
	const customBadgeLabel = hasCustomPattern
		? isUntouchedNurseTemplate && activeNurseTemplateId
			? t('shift-work/ui.nurse.templateBadge', {
					template: getNurseTemplate(activeNurseTemplateId).label,
				})
			: isUntouchedFifoTemplate && activeFifoTemplateId
				? t('shift-work/ui.fifo.templateBadge', {
						template: getFifoTemplate(activeFifoTemplateId).label,
					})
				: appliedCustomDraft.basedOnPresetId
					? t('shift-work/ui.calendar.customFromPreset', {
							preset: t(
								`shift-work/ui.presets.${appliedCustomDraft.basedOnPresetId}`,
							),
						})
					: activeNurseTemplateId
						? t('shift-work/ui.nurse.templateCustomized')
						: activeFifoTemplateId
							? t('shift-work/ui.fifo.templateCustomized')
							: t('shift-work/ui.calendar.customPatternBadge')
		: null
	const professionStatusLabel = showNurseTemplates
		? isUntouchedNurseTemplate
			? t('shift-work/ui.nurse.statusTemplate')
			: hasCustomPattern
				? t('shift-work/ui.nurse.statusCustomized')
				: null
		: showFifoTemplates
			? isUntouchedFifoTemplate
				? t('shift-work/ui.fifo.statusTemplate')
				: hasCustomPattern
					? t('shift-work/ui.fifo.statusCustomized')
					: null
			: null

	// Monday-first dictionary order; rotate when week starts on Sunday.
	const weekdaysMonFirst = [
		t('shift-work/ui.weekdays.mon'),
		t('shift-work/ui.weekdays.tue'),
		t('shift-work/ui.weekdays.wed'),
		t('shift-work/ui.weekdays.thu'),
		t('shift-work/ui.weekdays.fri'),
		t('shift-work/ui.weekdays.sat'),
		t('shift-work/ui.weekdays.sun'),
	]
	const weekdaysShortMonFirst = [
		t('shift-work/ui.weekdaysShort.mon'),
		t('shift-work/ui.weekdaysShort.tue'),
		t('shift-work/ui.weekdaysShort.wed'),
		t('shift-work/ui.weekdaysShort.thu'),
		t('shift-work/ui.weekdaysShort.fri'),
		t('shift-work/ui.weekdaysShort.sat'),
		t('shift-work/ui.weekdaysShort.sun'),
	]
	const weekdays =
		weekStart === 0
			? [
					weekdaysMonFirst[6]!,
					...weekdaysMonFirst.slice(0, 6),
				]
			: weekdaysMonFirst
	const weekdaysShort =
		weekStart === 0
			? [
					weekdaysShortMonFirst[6]!,
					...weekdaysShortMonFirst.slice(0, 6),
				]
			: weekdaysShortMonFirst

	function handleWeekStartChange (next: WeekStart) {
		if (!hydrationCompleteRef.current) return
		const preference = explicitWeekStartPreference(next)
		setWeekStart(preference.weekStart)
		setWeekStartSource(preference.source)
	}

	function updateConfig (patch: Partial<ShiftCalendarConfig>) {
		// Block schedule mutations until the first repository hydrate settles so a
		// delayed load cannot silently overwrite newer user edits (Phase 5E P2).
		if (!hydrationCompleteRef.current) return
		setConfig((prev) => ({ ...prev, ...patch }))
	}

	function applyPresetChange (presetId: string) {
		if (!hydrationCompleteRef.current) return
		setAppliedCustomDraft(null)
		setActiveNurseTemplateId(null)
		setActiveFifoTemplateId(null)
		setOverrides(emptyOverrideMap())
		setOverrideError(null)
		setPendingReplace(null)
		// Keep crew A (offset 0) when switching firefighter duty presets so
		// platoon selection remains predictable across 24/48, 48/96, 24/72.
		const nextOffset =
			enableCrewPicker && isFirefighterPresetId(presetId)
				? (cycleOffsetForCrew(presetId, 'A') ?? 0)
				: 0
		setConfig((prev) => ({
			...prev,
			presetId,
			cycleOffset: nextOffset,
			durationHours: presetDefaultDurationHours(presetId),
			startTime: initialStartTime,
		}))
		const analyticsPresetId = normalizePresetIdForAnalytics(presetId)
		if (analyticsPresetId) {
			emitProductEvent({
				name: 'preset_selected',
				params: {
					tool_id: analyticsToolId,
					preset_id: analyticsPresetId,
				},
			})
		}
	}

	function rememberReplaceInvoker () {
		if (document.activeElement instanceof HTMLElement) {
			replaceFocusRestoreRef.current = document.activeElement
		}
	}

	function handlePresetChange (presetId: string) {
		if (!hydrationCompleteRef.current) return
		if (presetId === config.presetId && !hasCustomPattern) return
		if (hasDiscardableChanges) {
			rememberReplaceInvoker()
			setPendingReplace({ kind: 'preset', presetId })
			return
		}
		applyPresetChange(presetId)
	}

	function applyNurseTemplate (templateId: NurseTemplateId) {
		try {
			const draft = buildNurseTemplateDraft(templateId)
			buildScheduleFromCustomDraft({
				draft,
				anchorDate: config.anchorDate,
				timezone: config.timezone,
				cycleOffset: config.cycleOffset,
				weekStart,
			})
			setAppliedCustomDraft(cloneCustomDraft(draft))
			setActiveNurseTemplateId(templateId)
			setActiveFifoTemplateId(null)
			setOverrides(emptyOverrideMap())
			setOverrideError(null)
			setEditorError(null)
			setPendingReplace(null)
		} catch (err) {
			setEditorError(domainErrorMessage(err, t))
		}
	}

	function applyFifoTemplate (templateId: FifoTemplateId) {
		try {
			const draft = buildFifoTemplateDraft(templateId)
			buildScheduleFromCustomDraft({
				draft,
				anchorDate: config.anchorDate,
				timezone: config.timezone,
				cycleOffset: config.cycleOffset,
				weekStart,
			})
			setAppliedCustomDraft(cloneCustomDraft(draft))
			setActiveFifoTemplateId(templateId)
			setActiveNurseTemplateId(null)
			setOverrides(emptyOverrideMap())
			setOverrideError(null)
			setEditorError(null)
			setPendingReplace(null)
		} catch (err) {
			setEditorError(domainErrorMessage(err, t))
		}
	}

	function handleNurseTemplateSelect (templateId: NurseTemplateId) {
		if (
			templateId === activeNurseTemplateId &&
			isUntouchedNurseTemplate &&
			Object.keys(overrides).length === 0
		) {
			return
		}
		if (hasDiscardableChanges) {
			rememberReplaceInvoker()
			setPendingReplace({ kind: 'nurse-template', templateId })
			return
		}
		applyNurseTemplate(templateId)
	}

	function handleFifoTemplateSelect (templateId: FifoTemplateId) {
		if (
			templateId === activeFifoTemplateId &&
			isUntouchedFifoTemplate &&
			Object.keys(overrides).length === 0
		) {
			return
		}
		if (hasDiscardableChanges) {
			rememberReplaceInvoker()
			setPendingReplace({ kind: 'fifo-template', templateId })
			return
		}
		applyFifoTemplate(templateId)
	}

	function handleConfirmReplace () {
		if (!pendingReplace) return
		if (pendingReplace.kind === 'nurse-template') {
			applyNurseTemplate(pendingReplace.templateId)
			return
		}
		if (pendingReplace.kind === 'fifo-template') {
			applyFifoTemplate(pendingReplace.templateId)
			return
		}
		if (pendingReplace.kind === 'editor-apply') {
			commitEditorDraft(pendingReplace.draft)
			return
		}
		applyPresetChange(pendingReplace.presetId)
	}

	function handleCancelReplace () {
		// Cancellation must preserve the complete active schedule, overrides,
		// and calculated results — only dismiss the pending replacement.
		setPendingReplace(null)
	}

	function openScheduleEditor () {
		if (hasCustomPattern) {
			openEditCustomEditor()
			return
		}
		openCustomizeEditor()
	}

	function handleCrewSelect (crewLabel: FirefighterCrewLabel) {
		const offset = cycleOffsetForCrew(config.presetId, crewLabel)
		if (offset == null) return
		updateConfig({ cycleOffset: offset })
	}

	function openCustomizeEditor () {
		try {
			setEditorDraft(draftFromPreset(config.presetId))
			setEditorError(null)
			setEditorOpen(true)
		} catch (err) {
			setEditorError(domainErrorMessage(err, t))
		}
	}

	function openEditCustomEditor () {
		try {
			const seed = appliedCustomDraft
				? cloneCustomDraft(appliedCustomDraft)
				: draftFromPreset(config.presetId)
			setEditorDraft(seed)
			setEditorError(null)
			setEditorOpen(true)
		} catch (err) {
			setEditorError(domainErrorMessage(err, t))
		}
	}

	/**
	 * Commit a validated editor draft, clearing overrides and template badges.
	 * Call only after validation and any required destructive confirmation.
	 */
	function commitEditorDraft (draft: CustomCycleDraft) {
		// Changed schedule leaves the named template — avoid implying pristine pack.
		const next = cloneCustomDraft(draft)
		delete next.sourceTemplateId
		setAppliedCustomDraft(next)
		setActiveNurseTemplateId(null)
		setActiveFifoTemplateId(null)
		setOverrides(emptyOverrideMap())
		setOverrideError(null)
		setEditorError(null)
		setEditorOpen(false)
		setPendingReplace(null)
	}

	function handleApplyEditor () {
		if (!editorDraft) return
		let validated: CustomCycleDraft
		try {
			// Validate the candidate before any destructive state mutation.
			buildScheduleFromCustomDraft({
				draft: editorDraft,
				anchorDate: config.anchorDate,
				timezone: config.timezone,
				cycleOffset: config.cycleOffset,
				weekStart,
			})
			validated = cloneCustomDraft(editorDraft)
		} catch (err) {
			// Failed validation must never clear overrides or mutate the schedule.
			setEditorError(domainErrorMessage(err, t))
			return
		}

		const baseline =
			appliedCustomDraft != null
				? appliedCustomDraft
				: draftFromPreset(config.presetId)

		// Unchanged Apply is a non-destructive no-op for schedule data.
		if (areCycleDraftsEquivalent(validated, baseline)) {
			setEditorError(null)
			setEditorOpen(false)
			return
		}

		const hasOverrides = Object.keys(overrides).length > 0
		if (hasOverrides) {
			// Capture the Edit control for focus restore after confirmation.
			replaceFocusRestoreRef.current =
				document.querySelector<HTMLElement>(
					'[data-testid="shift-work-edit-schedule"]',
				) ||
				(document.activeElement instanceof HTMLElement
					? document.activeElement
					: null)
			setEditorOpen(false)
			setEditorError(null)
			setPendingReplace({ kind: 'editor-apply', draft: validated })
			return
		}

		commitEditorDraft(validated)
	}

	function handleCloseEditor () {
		setEditorOpen(false)
		setEditorError(null)
	}

	function handleCancelAssignment () {
		if (!active || !selectedDate) return
		const previous = overrides
		try {
			const next = applyValidatedOverride(
				active,
				overrides,
				cancelAssignmentOverride(selectedDate),
			)
			setOverrides(next)
			setOverrideError(null)
		} catch (err) {
			setOverrides(previous)
			setOverrideError(domainErrorMessage(err, t))
		}
	}

	function handleRestoreCycle () {
		if (!active || !selectedDate) return
		const previous = overrides
		try {
			const next = removeValidatedOverride(active, overrides, selectedDate)
			setOverrides(next)
			setOverrideError(null)
		} catch (err) {
			setOverrides(previous)
			setOverrideError(domainErrorMessage(err, t))
		}
	}

	function handleReplaceWith (shiftDefinitionId: string) {
		if (!active || !selectedDate) return
		const previous = overrides
		try {
			const next = applyValidatedOverride(
				active,
				overrides,
				replaceAssignmentOverride({
					assignmentDate: selectedDate,
					shiftDefinitionId,
				}),
			)
			setOverrides(next)
			setOverrideError(null)
		} catch (err) {
			setOverrides(previous)
			setOverrideError(domainErrorMessage(err, t))
		}
	}

	async function handleShare () {
		// Share only the canonical public tool URL — never personal configuration.
		emitProductEvent({
			name: 'share_clicked',
			params: { tool_id: analyticsToolId, share_kind: 'public_tool' },
		})
		const url = buildPublicToolSourceUrl(locale, sharePath)
		try {
			if (typeof navigator.share === 'function') {
				await navigator.share({
					title: t('shift-work/ui.calendar.title'),
					text: t('shift-work/ui.calendar.intro'),
					url,
				})
				emitProductEvent({
					name: 'share_completed',
					params: {
						tool_id: analyticsToolId,
						share_kind: 'public_tool',
						channel: 'web_share',
					},
				})
				return
			}
			await navigator.clipboard.writeText(url)
			emitProductEvent({
				name: 'share_completed',
				params: {
					tool_id: analyticsToolId,
					share_kind: 'public_tool',
					channel: 'clipboard',
				},
			})
			setShareStatus(t('shift-work/ui.calendar.shareCopied'))
			window.setTimeout(() => setShareStatus(null), 2000)
		} catch (err) {
			if (err instanceof DOMException && err.name === 'AbortError') return
			try {
				await navigator.clipboard.writeText(url)
				emitProductEvent({
					name: 'share_completed',
					params: {
						tool_id: analyticsToolId,
						share_kind: 'public_tool',
						channel: 'clipboard',
					},
				})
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

	function resolveExportPatternLabel (): string {
		const key = `shift-work/ui.presets.${config.presetId}`
		const translated = t(key)
		if (translated !== key && !translated.startsWith('shift-work/')) {
			return appliedCustomDraft
				? `${t('shift-work/ui.calendar.customPatternBadge')} (${translated})`
				: translated
		}
		return appliedCustomDraft
			? t('shift-work/ui.calendar.customPatternBadge')
			: config.presetId.replace(/-/g, ' ')
	}

	function buildCurrentExportModel () {
		if (!active) {
			throw new Error('NO_ACTIVE_SCHEDULE')
		}
		const period =
			exportPeriodKind === 'year'
				? ({ kind: 'year' as const, year: cursor.year })
				: ({
						kind: 'month' as const,
						year: cursor.year,
						month: cursor.month,
					})
		return buildExportModel({
			schedule: active,
			overrides,
			period,
			sharePath,
			locale,
			paperSize: exportPaperSize,
			patternLabel: resolveExportPatternLabel(),
			persistedScheduleId: scheduleId,
		})
	}

	async function handleDownloadPdf () {
		if (!active) return
		setExportBusy(true)
		setExportStatus(t('shift-work/ui.export.statusWorking'))
		try {
			const model = buildCurrentExportModel()
			const pdf = await generateShiftWorkPdf(model)
			await downloadPdfBytes(
				pdf.bytes,
				`first-calc-shift-work-${model.bounds.from}.pdf`,
			)
			emitProductEvent({
				name: 'export_completed',
				params: { tool_id: analyticsToolId, export_format: 'pdf', ok: 'true' },
			})
			setExportStatus(t('shift-work/ui.export.statusPdfDone'))
		} catch {
			emitProductEvent({
				name: 'export_failed',
				params: {
					tool_id: analyticsToolId,
					export_format: 'pdf',
					error_class: 'unknown',
				},
			})
			setExportStatus(t('shift-work/ui.export.statusFailed'))
		} finally {
			setExportBusy(false)
		}
	}

	function handleDownloadIcs () {
		if (!active) return
		try {
			const model = buildCurrentExportModel()
			const ics = serializeIcsCalendar(model)
			downloadIcsFile(
				ics,
				`first-calc-shift-work-${model.bounds.from}.ics`,
			)
			emitProductEvent({
				name: 'export_completed',
				params: { tool_id: analyticsToolId, export_format: 'ics', ok: 'true' },
			})
			setExportStatus(t('shift-work/ui.export.statusIcsDone'))
		} catch {
			emitProductEvent({
				name: 'export_failed',
				params: {
					tool_id: analyticsToolId,
					export_format: 'ics',
					error_class: 'unknown',
				},
			})
			setExportStatus(t('shift-work/ui.export.statusFailed'))
		}
	}

	function handleDownloadCsv () {
		if (!active) return
		try {
			const model = buildCurrentExportModel()
			const nameById: Record<string, { shortName: string; kind: string }> = {}
			for (const def of active.shiftDefinitions) {
				nameById[def.id] = { shortName: def.shortName, kind: def.kind }
			}
			const csv = serializeCsv(model, nameById)
			downloadCsvFile(
				csv,
				`first-calc-shift-work-${model.bounds.from}.csv`,
			)
			emitProductEvent({
				name: 'export_completed',
				params: { tool_id: analyticsToolId, export_format: 'csv', ok: 'true' },
			})
			setExportStatus(t('shift-work/ui.export.statusCsvDone'))
		} catch {
			emitProductEvent({
				name: 'export_failed',
				params: {
					tool_id: analyticsToolId,
					export_format: 'csv',
					error_class: 'unknown',
				},
			})
			setExportStatus(t('shift-work/ui.export.statusFailed'))
		}
	}

	function handlePrint () {
		if (typeof window === 'undefined') return
		/*
		 * Browser print completion cannot be verified (cancel vs print).
		 * Emit an explicit handoff event instead of export_completed.
		 */
		emitProductEvent({
			name: 'export_handoff',
			params: { tool_id: analyticsToolId, export_format: 'print' },
		})
		window.print()
	}

	function handleRequestShareResult () {
		if (!active) return
		try {
			const model = buildCurrentExportModel()
			const periodLabel =
				model.bounds.kind === 'year'
					? String(model.bounds.year)
					: `${model.bounds.year}-${String(model.bounds.month).padStart(2, '0')}`
			const payload = buildScheduleSharePayload({
				toolName: t('shift-work/ui.calendar.title'),
				patternLabel: model.scheduleName,
				periodLabel,
				timezone: model.timezone,
				occupiedDays: model.statistics.occupiedCivilDates,
				freeDays: model.statistics.fullyFreeCivilDates,
				nominalHoursLabel: formatHours(
					model.statistics.nominalWorkMinutes / 60,
					locale,
				),
				elapsedHoursLabel: formatHours(
					model.statistics.elapsedWorkMinutes / 60,
					locale,
				),
				sourceUrl: buildPublicToolSourceUrl(locale, sharePath),
			})
			setPendingSharePayload(payload)
			setSharePreviewOpen(true)
			emitProductEvent({
				name: 'share_clicked',
				params: { tool_id: analyticsToolId, share_kind: 'personal_result' },
			})
		} catch {
			setExportStatus(t('shift-work/ui.export.statusFailed'))
		}
	}

	async function handleConfirmShareResult () {
		if (!pendingSharePayload) return
		const payload = pendingSharePayload
		const result = await shareViaWebShare(payload)
		if (result.status === 'shared') {
			emitProductEvent({
				name: 'share_completed',
				params: {
					tool_id: analyticsToolId,
					share_kind: 'personal_result',
					channel: 'web_share',
				},
			})
			setSharePreviewOpen(false)
			setPendingSharePayload(null)
			setExportStatus(t('shift-work/ui.export.statusShared'))
			return
		}
		if (result.status === 'cancelled') {
			setSharePreviewOpen(false)
			setPendingSharePayload(null)
			setExportStatus(t('shift-work/ui.export.statusCancelled'))
			return
		}
		const copied = await copyTextToClipboard(
			`${payload.summaryText}\n\n${payload.attributionLine}`,
		)
		if (copied) {
			emitProductEvent({
				name: 'share_completed',
				params: {
					tool_id: analyticsToolId,
					share_kind: 'personal_result',
					channel: 'clipboard',
				},
			})
			emitProductEvent({
				name: 'result_copied',
				params: { tool_id: analyticsToolId },
			})
		}
		setSharePreviewOpen(false)
		setPendingSharePayload(null)
		setExportStatus(
			copied
				? t('shift-work/ui.export.statusCopied')
				: t('shift-work/ui.export.statusFailed'),
		)
	}

	async function handleCopyShareResult () {
		if (!pendingSharePayload) return
		const copied = await copyTextToClipboard(
			`${pendingSharePayload.summaryText}\n\n${pendingSharePayload.attributionLine}`,
		)
		if (copied) {
			emitProductEvent({
				name: 'result_copied',
				params: { tool_id: analyticsToolId },
			})
		}
		setSharePreviewOpen(false)
		setPendingSharePayload(null)
		setExportStatus(
			copied
				? t('shift-work/ui.export.statusCopied')
				: t('shift-work/ui.export.statusFailed'),
		)
	}

	function handleCancelShareResult () {
		// Cancellation must not copy, open messengers, or report success.
		setSharePreviewOpen(false)
		setPendingSharePayload(null)
		setExportStatus(t('shift-work/ui.export.statusCancelled'))
	}

	function handleDownloadBackup () {
		const document = createBackupDocument(buildCurrentWorkspace())
		downloadBackupJson(document)
	}

	function handlePickRestoreFile (text: string) {
		const parsed = parseBackupDocument(text)
		if (parsed.status === 'too_large') {
			setRestoreMessage(t('shift-work/ui.persistence.restoreTooLarge'))
			setRestorePreview(null)
			setPendingRestoreDocument(null)
			return
		}
		if (parsed.status === 'unsupported_version') {
			setRestoreMessage(t('shift-work/ui.persistence.restoreUnsupported'))
			setRestorePreview(null)
			setPendingRestoreDocument(null)
			return
		}
		if (parsed.status === 'invalid') {
			setRestoreMessage(t('shift-work/ui.persistence.restoreInvalid'))
			setRestorePreview(null)
			setPendingRestoreDocument(null)
			return
		}
		setRestoreMessage(null)
		setPendingRestoreDocument(parsed.document)
		setRestorePreview(parsed.preview)
	}

	async function handleConfirmRestore () {
		if (!pendingRestoreDocument) return
		if (blockedPersistenceRef.current) {
			setRestoreMessage(t('shift-work/ui.persistence.statusCorrupt'))
			return
		}
		const workspace = pendingRestoreDocument.schedule
		const storage = getStorage()
		const result = await storage.saveWorkspace(
			workspace,
			storageRevisionRef.current,
		)
		if (result.status !== 'success') {
			if (result.status === 'revision_conflict') {
				setPersistenceConflict(true)
				setPersistenceStatus('conflict')
			} else if (result.status === 'quota_failure') {
				setPersistenceStatus('quota')
			} else if (result.status === 'validation_failure') {
				setPersistenceStatus('validation')
			} else if (result.status === 'storage_unavailable') {
				setPersistenceStatus('unavailable')
			} else {
				setPersistenceStatus('write_error')
			}
			// Cancel/failure preserves current React state and prior saved bytes.
			setPendingRestoreDocument(null)
			setRestorePreview(null)
			return
		}
		applyWorkspaceToState(workspace)
		setStorageRevision(result.revision)
		storageRevisionRef.current = result.revision
		lastSavedFingerprintRef.current = fingerprintWorkspace(workspace)
		blockedPersistenceRef.current = false
		setPersistenceStatus('saved')
		setPersistenceConflict(false)
		setPendingRestoreDocument(null)
		setRestorePreview(null)
		setRestoreMessage(null)
	}

	function handleCancelRestore () {
		setPendingRestoreDocument(null)
		setRestorePreview(null)
		setRestoreMessage(null)
	}

	function handleRequestReset () {
		setResetConfirmOpen(true)
	}

	function handleCancelReset () {
		setResetConfirmOpen(false)
	}

	async function handleConfirmReset () {
		const storage = getStorage()
		const clearResult = await storage.clearWorkspace()
		if (
			clearResult.status !== 'success' &&
			clearResult.status !== 'storage_unavailable'
		) {
			setPersistenceStatus('write_error')
			setResetConfirmOpen(false)
			return
		}
		blockedPersistenceRef.current = false
		skipNextSaveRef.current = true
		sessionDirtyRef.current = false
		const nextId = createScheduleId()
		setScheduleId(nextId)
		setConfig({
			presetId: initialPresetId,
			anchorDate: initialAnchorDate,
			cycleOffset: initialCycleOffset,
			startTime: initialStartTime,
			durationHours: presetDefaultDurationHours(initialPresetId),
			timezone: initialTimezone || suggestedTimezone(),
		})
		setAppliedCustomDraft(
			initialCustomDraft ? cloneCustomDraft(initialCustomDraft) : null,
		)
		setActiveNurseTemplateId(
			initialNurseTemplateId && isNurseTemplateId(initialNurseTemplateId)
				? initialNurseTemplateId
				: null,
		)
		setActiveFifoTemplateId(
			initialFifoTemplateId && isFifoTemplateId(initialFifoTemplateId)
				? initialFifoTemplateId
				: null,
		)
		setOverrides(emptyOverrideMap())
		setView(initialView)
		setWeekStart(defaultWeekStartForLocale(locale))
		setWeekStartSource('locale-default')
		setStorageRevision(null)
		storageRevisionRef.current = null
		lastSavedFingerprintRef.current = null
		const seed = workspaceFromUiState({
			scheduleId: nextId,
			config: {
				presetId: initialPresetId,
				anchorDate: initialAnchorDate,
				cycleOffset: initialCycleOffset,
				startTime: initialStartTime,
				durationHours: presetDefaultDurationHours(initialPresetId),
				timezone: initialTimezone || suggestedTimezone(),
			},
			customDraft: initialCustomDraft
				? cloneCustomDraft(initialCustomDraft)
				: null,
			nurseTemplateId:
				initialNurseTemplateId && isNurseTemplateId(initialNurseTemplateId)
					? initialNurseTemplateId
					: null,
			fifoTemplateId:
				initialFifoTemplateId && isFifoTemplateId(initialFifoTemplateId)
					? initialFifoTemplateId
					: null,
			overrides: emptyOverrideMap(),
			preferences: {
				view: initialView,
				weekStart: 1,
				weekStartSource: 'locale-default',
			},
		})
		seedFingerprintRef.current = fingerprintWorkspace(seed)
		setPersistenceStatus('missing')
		setPersistenceConflict(false)
		setResetConfirmOpen(false)
		setRestorePreview(null)
		setPendingRestoreDocument(null)
	}

	async function handleLoadConflictSaved () {
		const storage = getStorage()
		const result = await storage.loadWorkspace()
		if (result.status === 'valid') {
			applyWorkspaceToState(result.workspace)
			setStorageRevision(result.revision)
			storageRevisionRef.current = result.revision
			lastSavedFingerprintRef.current = fingerprintWorkspace(
				result.workspace,
			)
			setPersistenceStatus('saved')
			setPersistenceConflict(false)
			sessionDirtyRef.current = false
			return
		}
		setPersistenceStatus(statusFromLoadResult(result))
		setPersistenceConflict(false)
	}

	function handleKeepEditingConflict () {
		// Fail-closed acknowledge: adopt the remote revision as expected, then
		// deliberately overwrite with this tab's workspace (user confirmed).
		setPersistenceConflict(false)
		void (async () => {
			const storage = getStorage()
			const remote = await storage.loadWorkspace()
			const expected =
				remote.status === 'valid' ? remote.revision : storageRevisionRef.current
			if (remote.status === 'valid') {
				setStorageRevision(remote.revision)
				storageRevisionRef.current = remote.revision
			}
			const workspace = buildCurrentWorkspace()
			setPersistenceStatus('saving')
			const result = await storage.saveWorkspace(workspace, expected)
			if (result.status === 'success') {
				sessionDirtyRef.current = false
				lastSavedFingerprintRef.current = fingerprintWorkspace(workspace)
				setStorageRevision(result.revision)
				storageRevisionRef.current = result.revision
				setPersistenceStatus('saved')
				return
			}
			if (result.status === 'revision_conflict') {
				setPersistenceConflict(true)
				setPersistenceStatus('conflict')
				return
			}
			if (result.status === 'quota_failure') {
				setPersistenceStatus('quota')
				return
			}
			setPersistenceStatus('write_error')
		})()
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
		<div
			className={[
				'mx-auto max-w-6xl space-y-3',
				showPageHeader ? 'px-4 py-4' : 'px-0 py-1',
			].join(' ')}
		>
			{!realData && (
				<div
					role="status"
					className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100"
				>
					{t('shift-work/ui.calendar.syntheticBanner')}
				</div>
			)}

			<div
				className={[
					'flex flex-wrap items-center justify-between gap-2',
					showPageHeader ? 'items-start gap-3' : '',
				].join(' ')}
			>
				{showPageHeader ? (
					<div className="min-w-0 max-w-2xl">
						<div className="flex flex-wrap items-center gap-2">
							<h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
								{t('shift-work/ui.calendar.title')}
							</h1>
							{hasCustomPattern && !isUntouchedProfessionTemplate && (
								<span className="rounded-full bg-violet-100 px-2 py-0.5 text-xs font-semibold text-violet-900 dark:bg-violet-950/60 dark:text-violet-100">
									{t('shift-work/ui.calendar.customPatternBadge')}
								</span>
							)}
						</div>
						<p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-300">
							{t('shift-work/ui.calendar.intro')}
						</p>
						{hasCustomPattern && customBadgeLabel && (
							<p className="text-sm text-violet-800 mt-1 dark:text-violet-200">
								{customBadgeLabel}
							</p>
						)}
						{!hasCustomPattern && isCustom && (
							<p className="text-sm text-slate-600 mt-1 dark:text-slate-400">
								{t('shift-work/ui.calendar.customConfig')}
							</p>
						)}
					</div>
				) : (
					<div className="min-w-0 flex-1">
						{professionStatusLabel && (
							<p
								className="text-xs font-medium text-slate-600 dark:text-slate-300"
								data-testid={
									showFifoTemplates
										? 'fifo-schedule-status'
										: 'nurse-schedule-status'
								}
							>
								{professionStatusLabel}
								{customBadgeLabel ? ` · ${customBadgeLabel}` : ''}
							</p>
						)}
						{!showProfessionTemplates &&
							hasCustomPattern &&
							!isUntouchedProfessionTemplate && (
								<span className="rounded-full bg-violet-100 px-2 py-0.5 text-xs font-semibold text-violet-900 dark:bg-violet-950/60 dark:text-violet-100">
									{t('shift-work/ui.calendar.customPatternBadge')}
								</span>
							)}
					</div>
				)}
				<button
					type="button"
					aria-label={t('shift-work/ui.a11y.shareTool')}
					className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
					onClick={() => void handleShare()}
				>
					<ShareIcon />
					{shareStatus || t('shift-work/ui.calendar.share')}
				</button>
			</div>

			{displayError && (
				<div
					role="alert"
					data-testid="shift-work-projection-error"
					className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-900 dark:border-red-800 dark:bg-red-950/40 dark:text-red-100"
				>
					{displayError}
				</div>
			)}

			{restoreMessage && (
				<div
					role="alert"
					data-testid="shift-work-restore-message"
					className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100"
				>
					{restoreMessage}
				</div>
			)}

			<div data-shift-work-no-print className="space-y-2">
				<ExportControls
					t={t}
					periodKind={exportPeriodKind}
					paperSize={exportPaperSize}
					busy={exportBusy || !active}
					statusMessage={exportStatus}
					sharePreviewOpen={sharePreviewOpen}
					sharePreviewText={
						pendingSharePayload
							? `${pendingSharePayload.summaryText}\n\n${pendingSharePayload.attributionLine}`
							: ''
					}
					onPeriodKindChange={setExportPeriodKind}
					onPaperSizeChange={setExportPaperSize}
					onDownloadPdf={() => void handleDownloadPdf()}
					onDownloadIcs={handleDownloadIcs}
					onDownloadCsv={handleDownloadCsv}
					onPrint={handlePrint}
					onRequestShareResult={handleRequestShareResult}
					onConfirmShareResult={() => void handleConfirmShareResult()}
					onCancelShareResult={handleCancelShareResult}
					onCopyShareResult={() => void handleCopyShareResult()}
				/>

				<PersistenceControls
					t={t}
					status={persistenceStatus}
					hydrationComplete={hydrationComplete}
					conflict={persistenceConflict}
					restorePreview={restorePreview}
					resetConfirmOpen={resetConfirmOpen}
					onDownloadBackup={handleDownloadBackup}
					onPickRestoreFile={handlePickRestoreFile}
					onConfirmRestore={() => void handleConfirmRestore()}
					onCancelRestore={handleCancelRestore}
					onRequestReset={handleRequestReset}
					onConfirmReset={() => void handleConfirmReset()}
					onCancelReset={handleCancelReset}
					onLoadConflictSaved={() => void handleLoadConflictSaved()}
					onKeepEditingConflict={handleKeepEditingConflict}
				/>
			</div>

			{/* Print-only summary surface (visible via @media print).
			    Use a paragraph title — not a second document H1 — so interactive
			    pages keep a single H1 for SEO/a11y (Phase 6B regression). */}
			<section
				data-shift-work-print-root
				className="fixed left-[-9999px] top-0 w-full bg-white text-black"
				aria-hidden="true"
			>
				<p className="text-lg font-semibold">
					First Calc — Shift Work Calendar
				</p>
				<p>
					{resolveExportPatternLabel()} · {config.timezone} ·{' '}
					{exportPeriodKind === 'year'
						? cursor.year
						: `${cursor.year}-${String(cursor.month).padStart(2, '0')}`}
				</p>
				<p>
					Occupied / free stats appear in the on-screen period summary. Source:{' '}
					{buildPublicToolSourceUrl(locale, sharePath)}
				</p>
			</section>

			<section
				aria-label={t('shift-work/ui.calendar.controls')}
				className="rounded-lg border border-slate-200 bg-white p-2.5 sm:p-3 dark:border-slate-700 dark:bg-slate-900"
			>
				{pendingReplace && (
					<>
						{/* Scrim blocks background pointer interaction while modal. */}
						<div
							className="fixed inset-0 z-40 bg-slate-900/40"
							aria-hidden="true"
							data-testid="shift-work-discard-scrim"
							onClick={handleCancelReplace}
						/>
						<div
							ref={discardDialogRef}
							role="alertdialog"
							aria-modal="true"
							aria-labelledby="shift-discard-title"
							aria-describedby="shift-discard-body"
							data-testid="shift-work-discard-confirm"
							className="relative z-50 mb-3 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 shadow-lg dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100"
						>
							<p
								id="shift-discard-title"
								className="font-semibold text-slate-900 dark:text-slate-50"
							>
								{t('shift-work/ui.calendar.discardConfirmTitle')}
							</p>
							<p
								id="shift-discard-body"
								className="mt-1 text-slate-700 dark:text-slate-200"
							>
								{t('shift-work/ui.calendar.discardConfirmBody')}
							</p>
							<div className="mt-3 flex flex-wrap gap-2">
								<button
									type="button"
									data-testid="shift-work-discard-confirm-continue"
									className="rounded-md bg-amber-800 px-3 py-1.5 text-sm font-semibold text-white hover:bg-amber-900"
									onClick={handleConfirmReplace}
								>
									{t('shift-work/ui.calendar.discardConfirmContinue')}
								</button>
								<button
									ref={discardCancelRef}
									type="button"
									data-testid="shift-work-discard-confirm-cancel"
									className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-950 dark:text-slate-100"
									onClick={handleCancelReplace}
								>
									{t('shift-work/ui.calendar.discardConfirmCancel')}
								</button>
							</div>
						</div>
					</>
				)}

				{showNurseTemplates ? (
					<div className="grid gap-2.5 sm:grid-cols-2" data-testid="nurse-template-picker">
						<label className="text-sm">
							<span className="mb-1 block font-medium text-slate-700 dark:text-slate-200">
								{t('shift-work/ui.nurse.templateLegend')}
							</span>
							<select
								data-testid="nurse-template-select"
								className="w-full rounded-md border border-slate-300 px-2 py-2 dark:border-slate-600 dark:bg-slate-950"
								value={
									isUntouchedNurseTemplate && activeNurseTemplateId
										? activeNurseTemplateId
										: ''
								}
								aria-label={t('shift-work/ui.nurse.templateLegend')}
								onChange={(e) => {
									const value = e.target.value
									if (isNurseTemplateId(value)) {
										handleNurseTemplateSelect(value)
									}
								}}
							>
								{!(isUntouchedNurseTemplate && activeNurseTemplateId) && (
									<option value="" disabled>
										{hasCustomPattern
											? t('shift-work/ui.nurse.templateCustomized')
											: t('shift-work/ui.nurse.templateChoose')}
									</option>
								)}
								{NURSE_TEMPLATES.map((template) => (
									<option key={template.id} value={template.id}>
										{template.label}
									</option>
								))}
							</select>
							<p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
								{t('shift-work/ui.nurse.templateHelp')}
							</p>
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
				) : showFifoTemplates ? (
					<div className="grid gap-2.5 sm:grid-cols-2" data-testid="fifo-template-picker">
						<label className="text-sm">
							<span className="mb-1 block font-medium text-slate-700 dark:text-slate-200">
								{t('shift-work/ui.fifo.templateLegend')}
							</span>
							<select
								data-testid="fifo-template-select"
								className="w-full rounded-md border border-slate-300 px-2 py-2 dark:border-slate-600 dark:bg-slate-950"
								value={
									isUntouchedFifoTemplate && activeFifoTemplateId
										? activeFifoTemplateId
										: ''
								}
								aria-label={t('shift-work/ui.fifo.templateLegend')}
								onChange={(e) => {
									const value = e.target.value
									if (isFifoTemplateId(value)) {
										handleFifoTemplateSelect(value)
									}
								}}
							>
								{!(isUntouchedFifoTemplate && activeFifoTemplateId) && (
									<option value="" disabled>
										{hasCustomPattern
											? t('shift-work/ui.fifo.templateCustomized')
											: t('shift-work/ui.fifo.templateChoose')}
									</option>
								)}
								{FIFO_TEMPLATES.map((template) => (
									<option key={template.id} value={template.id}>
										{template.label}
									</option>
								))}
							</select>
							<p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
								{t('shift-work/ui.fifo.templateHelp')}
							</p>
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
				) : (
				<div className="grid gap-3 sm:grid-cols-2">
					<label className="text-sm">
						<span className="mb-1 block font-medium text-slate-700 dark:text-slate-200">
							{t('shift-work/ui.calendar.preset')}
						</span>
						<select
							data-testid="shift-work-preset-select"
							className="w-full rounded-md border border-slate-300 px-2 py-2 dark:border-slate-600 dark:bg-slate-950 disabled:opacity-60"
							value={config.presetId}
							disabled={!hydrationComplete}
							aria-busy={!hydrationComplete}
							onChange={(e) => handlePresetChange(e.target.value)}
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
				)}

				{showCrewPicker && crewOffsets && (
					<fieldset
						className="mt-3 rounded-md border border-sky-200 bg-sky-50/50 p-3 dark:border-sky-900 dark:bg-sky-950/30"
						data-testid="firefighter-crew-picker"
					>
						<legend className="px-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
							{t('shift-work/ui.firefighter.crewLegend')}
						</legend>
						<p className="mb-2 text-xs text-slate-600 dark:text-slate-300">
							{t('shift-work/ui.firefighter.crewHelp')}
						</p>
						<div
							className="flex flex-wrap gap-2"
							role="radiogroup"
							aria-label={t('shift-work/ui.firefighter.crewLegend')}
							data-testid="firefighter-crew-labels"
							data-crew-count={crewLabels.length}
						>
							{crewLabels.map((label) => {
								const selected = activeCrewLabel === label
								return (
									<button
										key={label}
										type="button"
										role="radio"
										aria-checked={selected}
										data-testid={`firefighter-crew-${label}`}
										className={
											selected
												? 'rounded-md border border-sky-800 bg-sky-800 px-3 py-1.5 text-sm font-semibold text-white'
												: 'rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-950 dark:text-slate-100'
										}
										onClick={() => handleCrewSelect(label)}
									>
										{t('shift-work/ui.firefighter.crewOption', {
											label,
										})}
									</button>
								)
							})}
						</div>
						{activeCrewLabel == null && (
							<p
								className="mt-2 text-xs text-amber-800 dark:text-amber-200"
								data-testid="firefighter-custom-offset"
							>
								{t('shift-work/ui.firefighter.customOffset', {
									offset: config.cycleOffset,
								})}
							</p>
						)}
						<p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
							{t('shift-work/ui.firefighter.crewOffsetHint')}
						</p>
					</fieldset>
				)}

				<div className="mt-2.5 flex flex-wrap gap-2">
					<button
						type="button"
						data-testid="shift-work-edit-schedule"
						className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-950 dark:text-slate-100"
						onClick={openScheduleEditor}
					>
						{t('shift-work/ui.calendar.editPattern')}
					</button>
				</div>

				<details
					className="mt-2.5 border-t border-slate-100 pt-2.5 dark:border-slate-800"
					open={advancedOpen}
					onToggle={(e) =>
						setAdvancedOpen((e.target as HTMLDetailsElement).open)
					}
				>
					<summary className="cursor-pointer list-none text-sm font-medium text-slate-800 dark:text-slate-100 [&::-webkit-details-marker]:hidden">
						<span className="inline-flex items-center gap-1.5">
							<span aria-hidden>{advancedOpen ? '▼' : '▶'}</span>
							<span className="inline-flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2">
								<span>{t('shift-work/ui.calendar.advanced')}</span>
								{!advancedOpen && (
									<span
										className="font-normal text-slate-500 dark:text-slate-400"
										data-testid="shift-work-advanced-summary"
										data-summary-mixed={effectiveSummary.isMixed ? 'true' : 'false'}
									>
										{t('shift-work/ui.calendar.advancedSummaryText', {
											text: effectiveSummary.text,
										})}
									</span>
								)}
							</span>
						</span>
					</summary>
					<div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
						{showProfessionTemplates && (
							<label className="text-sm sm:col-span-2">
								<span className="mb-1 block font-medium text-slate-700 dark:text-slate-200">
									{showFifoTemplates
										? t('shift-work/ui.fifo.catalogPreset')
										: t('shift-work/ui.nurse.spacingPreset')}
								</span>
								<select
									data-testid="shift-work-preset-select"
									className="w-full rounded-md border border-slate-300 px-2 py-2 dark:border-slate-600 dark:bg-slate-950"
									value={hasCustomPattern ? '' : config.presetId}
									onChange={(e) => handlePresetChange(e.target.value)}
								>
									{hasCustomPattern && (
										<option value="" disabled>
											{showFifoTemplates
												? t('shift-work/ui.fifo.usingTemplate')
												: t('shift-work/ui.nurse.usingTemplate')}
										</option>
									)}
									{releasable.map((preset) => (
										<option key={preset.id} value={preset.id}>
											{t(`shift-work/ui.presets.${preset.id}`)}
										</option>
									))}
								</select>
								<p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
									{showFifoTemplates
										? t('shift-work/ui.fifo.catalogHelp')
										: t('shift-work/ui.nurse.spacingHelp')}
								</p>
							</label>
						)}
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
							{hasCustomPattern ? (
								<>
									<input
										type="text"
										readOnly
										data-testid="shift-work-advanced-start"
										data-effective-mixed={
											effectiveAdvancedFields.isMixed ? 'true' : 'false'
										}
										className="w-full rounded-md border border-slate-300 bg-slate-50 px-2 py-2 text-slate-800 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
										value={effectiveAdvancedFields.displayStart}
										aria-describedby="shift-advanced-start-help"
									/>
									<p
										id="shift-advanced-start-help"
										className="mt-1 text-xs text-slate-500 dark:text-slate-400"
									>
										{t('shift-work/ui.calendar.draftFieldsHelp')}
									</p>
								</>
							) : (
								<input
									type="time"
									data-testid="shift-work-advanced-start"
									className="w-full rounded-md border border-slate-300 px-2 py-2 dark:border-slate-600 dark:bg-slate-950"
									value={config.startTime}
									onChange={(e) =>
										updateConfig({ startTime: e.target.value })
									}
								/>
							)}
						</label>
						<label className="text-sm">
							<span className="mb-1 block font-medium text-slate-700 dark:text-slate-200">
								{t('shift-work/ui.calendar.durationHours')}
							</span>
							{hasCustomPattern ? (
								<input
									type="text"
									readOnly
									data-testid="shift-work-advanced-duration"
									data-effective-mixed={
										effectiveAdvancedFields.isMixed ? 'true' : 'false'
									}
									className="w-full rounded-md border border-slate-300 bg-slate-50 px-2 py-2 text-slate-800 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
									value={effectiveAdvancedFields.displayDuration}
									aria-describedby="shift-advanced-start-help"
								/>
							) : (
								<input
									type="number"
									min={1}
									max={72}
									step={1}
									data-testid="shift-work-advanced-duration"
									className="w-full rounded-md border border-slate-300 px-2 py-2 dark:border-slate-600 dark:bg-slate-950"
									value={config.durationHours}
									onChange={(e) =>
										updateConfig({
											durationHours: Number(e.target.value) || 1,
										})
									}
								/>
							)}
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
						<label className="text-sm">
							<span className="mb-1 block font-medium text-slate-700 dark:text-slate-200">
								{t('shift-work/ui.calendar.weekStart')}
							</span>
							<select
								data-testid="shift-work-week-start"
								className="w-full rounded-md border border-slate-300 px-2 py-2 dark:border-slate-600 dark:bg-slate-950"
								value={weekStart}
								aria-describedby="shift-week-start-help"
								onChange={(e) =>
									handleWeekStartChange(
										Number(e.target.value) === 0 ? 0 : 1,
									)
								}
							>
								<option value={1}>
									{t('shift-work/ui.calendar.weekStartMonday')}
								</option>
								<option value={0}>
									{t('shift-work/ui.calendar.weekStartSunday')}
								</option>
							</select>
							<p
								id="shift-week-start-help"
								className="mt-1 text-xs text-slate-500 dark:text-slate-400"
							>
								{t('shift-work/ui.calendar.weekStartHelp')}
							</p>
						</label>
					</div>
				</details>
			</section>

			{editorOpen && editorDraft && (
				<CustomCycleEditor
					draft={editorDraft}
					onChange={setEditorDraft}
					onClose={handleCloseEditor}
					onApply={handleApplyEditor}
					error={editorError}
					t={t}
				/>
			)}

			<div className="flex flex-wrap items-center gap-2">
				<div
					role="group"
					aria-label={t('shift-work/ui.a11y.calendarView')}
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
								data-testid="shift-work-jump-month"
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
							data-testid="shift-work-jump-year"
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
						{viewProjectionError ? (
							<p
								className="rounded-md border border-dashed border-red-300 bg-red-50 px-3 py-8 text-center text-sm text-red-900 dark:border-red-800 dark:bg-red-950/30 dark:text-red-100"
								data-testid="shift-work-month-projection-empty"
							>
								{t('shift-work/ui.calendar.projectionUnavailable')}
							</p>
						) : (
						<div
							ref={monthGridRef}
							role="grid"
							aria-label={t('shift-work/ui.a11y.calendarGrid')}
							aria-activedescendant={
								selectedDate
									? `shift-day-${selectedDate}`
									: undefined
							}
							tabIndex={-1}
							onKeyDown={handleMonthGridKeyDown}
							className="overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
						>
							<div
								role="row"
								className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center text-xs font-semibold uppercase tracking-wide text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
							>
								{weekdays.map((day) => (
									<div
										key={day}
										role="columnheader"
										className="px-1 py-2"
									>
										{day}
									</div>
								))}
							</div>
							{monthWeeks.map((week, weekIndex) => (
								<div
									key={`week-${weekIndex}-${week[0]?.date ?? weekIndex}`}
									role="row"
									className="grid grid-cols-7 auto-rows-fr"
								>
									{week.map((cell) => {
										const isToday = cell.date === today
										const isSelected = cell.date === selectedDate
										const work = cell.isOccupied
										const fifoMark = showFifoLegend
											? fifoRosterMarkForCell(active, cell, overrides)
											: null
										const startKind = showKindLegend
											? startingKindForCell(active, cell, overrides)
											: null
										const symbol =
											fifoMark === 'site'
												? 'S'
												: fifoMark === 'home'
													? 'H'
													: kindSymbol(startKind)
										const status = cellStatusLabel(cell, t)
										const occupancy =
											!cell.inCurrentMonth
												? 'adjacent'
												: work
													? cell.hasCarryIn && !cell.hasAssignmentStart
														? 'carry-in'
														: 'work'
													: fifoMark === 'home'
														? 'home'
														: 'fully-free'
										const showSymbol =
											symbol === 'H' ||
											(work && cell.hasAssignmentStart && Boolean(symbol))
										const focusable =
											isSelected ||
											(!selectedDate &&
												cell.inCurrentMonth &&
												cell.date ===
													monthCells.find((item) => item.inCurrentMonth)
														?.date)
										return (
											<button
												key={cell.date}
												id={`shift-day-${cell.date}`}
												type="button"
												role="gridcell"
												tabIndex={focusable ? 0 : -1}
												data-testid="shift-work-day-cell"
												data-date={cell.date}
												data-occupancy={occupancy}
												data-shift-kind={startKind || undefined}
												data-fifo-mark={fifoMark || undefined}
												aria-label={t('shift-work/ui.a11y.dayCell', {
													date: cell.date,
													status: symbol
														? `${status}, ${symbol}`
														: status,
												})}
												aria-selected={isSelected}
												onClick={() => {
													setSelectedDate(cell.date)
													setOverrideError(null)
												}}
												onKeyDown={(event) => {
													// Keep arrows on the grid; Space/Enter activate the button.
													if (
														event.key.startsWith('Arrow') ||
														event.key === 'Home' ||
														event.key === 'End' ||
														event.key === 'PageUp' ||
														event.key === 'PageDown'
													) {
														handleMonthGridKeyDown(
															event as unknown as ReactKeyboardEvent<HTMLDivElement>,
														)
													}
												}}
												className={[
													'min-h-[3.5rem] sm:min-h-[3.75rem] border-b border-r border-slate-100 p-1.5 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-slate-900 dark:border-slate-800',
													daySurfaceClass(cell, {
														kind: startKind,
														fifoHome: fifoMark === 'home',
													}),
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
													{showSymbol && symbol && (
														<span
															className="text-[10px] font-bold uppercase tracking-wide text-slate-800 dark:text-slate-100"
															aria-hidden="true"
															title={
																symbol === 'H'
																	? t('shift-work/ui.legend.home')
																	: t(
																			'shift-work/ui.calendar.assignmentStart',
																		)
															}
															data-testid="shift-work-kind-symbol"
														>
															{symbol}
														</span>
													)}
													{work &&
														cell.hasAssignmentStart &&
														!symbol &&
														!showFifoLegend && (
														<span
															className="mt-0.5 h-1.5 w-1.5 rounded-full bg-sky-700 dark:bg-sky-300"
															aria-hidden="true"
															title={t(
																'shift-work/ui.calendar.assignmentStart',
															)}
														/>
													)}
												</div>
											</button>
										)
									})}
								</div>
							))}
						</div>
						)}
						<Legend
							t={t}
							compact
							showKinds={showKindLegend}
							showFifo={showFifoLegend}
						/>
					</div>

					<aside className="space-y-3 lg:sticky lg:top-4">
						<DayDetailPanel
							lookup={dayLookup}
							lookupError={lookupError}
							workDefinitions={workDefinitions}
							error={overrideError}
							t={t}
							onCancelAssignment={handleCancelAssignment}
							onRestoreCycle={handleRestoreCycle}
							onReplaceWith={handleReplaceWith}
						/>
						{reporting?.status === 'ok' && (
							<StatsPanel
								stats={reporting.value}
								bounds={reportingBounds}
								t={t}
								locale={locale}
								patternLabel={presetLabel}
								fifoRosterDays={fifoRosterDayCounts}
							/>
						)}
					</aside>
				</div>
			) : (
				<div className="space-y-4">
					{reporting?.status === 'ok' && (
						<StatsPanel
							stats={reporting.value}
							bounds={reportingBounds}
							t={t}
							locale={locale}
							patternLabel={presetLabel}
							horizontal
							defaultAdvancedCollapsed
							fifoRosterDays={fifoRosterDayCounts}
						/>
					)}
					{viewProjectionError ? (
						<p
							className="rounded-md border border-dashed border-red-300 bg-red-50 px-3 py-6 text-center text-sm text-red-900 dark:border-red-800 dark:bg-red-950/30 dark:text-red-100"
							data-testid="shift-work-year-projection-empty"
						>
							{t('shift-work/ui.calendar.projectionUnavailable')}
						</p>
					) : null}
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
											const fifoMark = showFifoLegend
												? fifoRosterMarkForCell(active, cell, overrides)
												: null
											const yearMark =
												fifoMark === 'site'
													? 'S'
													: fifoMark === 'home'
														? 'H'
														: null
											return (
												<span
													key={cell.date}
													title={`${cell.date}: ${cellStatusLabel(cell, t)}${
														yearMark ? `, ${yearMark}` : ''
													}`}
													className={[
														'relative flex h-5 items-center justify-center rounded-[2px] text-[10px] font-semibold tabular-nums leading-none',
														daySurfaceClass(cell, {
															compact: true,
															fifoHome: fifoMark === 'home',
														}),
														isToday
															? 'ring-1 ring-slate-900 dark:ring-sky-300'
															: '',
													].join(' ')}
												>
													{cell.inCurrentMonth ? dayNumber(cell.date) : ''}
													{cell.inCurrentMonth && yearMark ? (
														<span
															className="absolute bottom-0 right-0 text-[7px] font-bold leading-none"
															aria-hidden="true"
														>
															{yearMark}
														</span>
													) : null}
												</span>
											)
										})}
									</div>
								</button>
							)
						})}
					</div>
					<Legend
						t={t}
						compact
						showKinds={showKindLegend}
						showFifo={showFifoLegend}
					/>
				</div>
			)}

			{showAllCrewOverview && isFirefighterPresetId(config.presetId) && (
				<FirefighterCrewRotationPanel
					presetId={config.presetId}
					anchorDate={config.anchorDate}
					timezone={config.timezone}
					year={cursor.year}
					month={cursor.month}
					activeCrewLabel={activeCrewLabel}
					t={t}
				/>
			)}
		</div>
	)
}

function Legend ({
	t,
	compact = false,
	showKinds = false,
	showFifo = false,
}: {
	t: Translate
	compact?: boolean
	showKinds?: boolean
	showFifo?: boolean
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
				{showFifo ? (
					<>
						<li className="inline-flex items-center gap-1.5">
							<span className="inline-block h-3 w-3 rounded-sm bg-sky-100 ring-1 ring-sky-300 dark:bg-sky-900/50" />
							<span className="font-semibold">S</span>{' '}
							{t('shift-work/ui.legend.site')}
						</li>
						<li className="inline-flex items-center gap-1.5">
							<span className="inline-block h-3 w-3 rounded-sm bg-stone-100 ring-1 ring-stone-300 dark:bg-stone-800/70" />
							<span className="font-semibold">H</span>{' '}
							{t('shift-work/ui.legend.home')}
						</li>
					</>
				) : showKinds ? (
					<>
						<li className="inline-flex items-center gap-1.5">
							<span className="inline-block h-3 w-3 rounded-sm bg-sky-100 ring-1 ring-sky-300 dark:bg-sky-900/50" />
							<span className="font-semibold">D</span>{' '}
							{t('shift-work/ui.legend.day')}
						</li>
						<li className="inline-flex items-center gap-1.5">
							<span className="inline-block h-3 w-3 rounded-sm bg-amber-100 ring-1 ring-amber-300 dark:bg-amber-900/50" />
							<span className="font-semibold">E</span>{' '}
							{t('shift-work/ui.legend.evening')}
						</li>
						<li className="inline-flex items-center gap-1.5">
							<span className="inline-block h-3 w-3 rounded-sm bg-indigo-100 ring-1 ring-indigo-300 dark:bg-indigo-900/50" />
							<span className="font-semibold">N</span>{' '}
							{t('shift-work/ui.legend.night')}
						</li>
					</>
				) : (
					<li className="inline-flex items-center gap-1.5">
						<span className="inline-block h-3 w-3 rounded-sm bg-sky-100 ring-1 ring-sky-300 dark:bg-sky-900/50" />
						{t('shift-work/ui.legend.work')}
					</li>
				)}
				{!showFifo && (
					<li className="inline-flex items-center gap-1.5">
						<span className="inline-block h-3 w-3 rounded-sm bg-emerald-50 ring-1 ring-emerald-300 dark:bg-emerald-900/40" />
						{t('shift-work/ui.legend.off')}
					</li>
				)}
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
	bounds,
	t,
	locale = 'en',
	horizontal = false,
	defaultAdvancedCollapsed = false,
	fifoRosterDays = null,
}: {
	stats: {
		occupiedCivilDates: number
		fullyFreeCivilDates: number
		nominalWorkMinutes: number
		elapsedWorkMinutes: number
		clippedElapsedWorkMinutes: number
		assignmentsStartingInRange: number
		longestFullyFreeStretch: {
			from: string
			to: string
			lengthDays: number
		} | null
	}
	bounds: { from: string; to: string }
	t: Translate
	/** Display locale for Intl hour formatting (math unchanged). */
	locale?: import('@/lib/i18n').RoutingLocale
	patternLabel?: string
	horizontal?: boolean
	defaultAdvancedCollapsed?: boolean
	/** Optional FIFO roster-position counts (distinct from work occupancy). */
	fifoRosterDays?: { site: number; home: number } | null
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
		<section
			className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900"
			data-testid="shift-work-stats"
			data-reporting-from={bounds.from}
			data-reporting-to={bounds.to}
		>
			<h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
				{t('shift-work/ui.stats.title')}
			</h2>
			<p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
				{bounds.from} → {bounds.to}
			</p>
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
						{formatHours(stats.nominalWorkMinutes / 60, locale)}
					</dd>
				</div>
			</dl>

			{fifoRosterDays ? (
				<p
					className="mt-2 text-xs text-slate-600 dark:text-slate-300"
					data-testid="shift-work-fifo-roster-stats"
				>
					<span className="font-medium">
						{t('shift-work/ui.fifo.rosterStatsLabel')}:
					</span>{' '}
					{t('shift-work/ui.fifo.rosterStatsValues', {
						site: fifoRosterDays.site,
						home: fifoRosterDays.home,
					})}
					. {t('shift-work/ui.fifo.rosterStatsHint')}
				</p>
			) : null}

			<p className="mt-3 text-sm text-slate-700 dark:text-slate-200">
				<span className="font-medium">
					{t('shift-work/ui.stats.longestFree')}:
				</span>{' '}
				{longest}
			</p>

			<details className="mt-2" open={defaultAdvancedCollapsed ? false : undefined}>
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
							{formatHours(stats.elapsedWorkMinutes / 60, locale)}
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
							{formatHours(stats.clippedElapsedWorkMinutes / 60, locale)}
						</dd>
					</div>
				</dl>
			</details>
		</section>
	)
}