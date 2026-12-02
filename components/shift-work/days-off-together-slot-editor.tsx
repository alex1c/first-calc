'use client'

/**
 * Days Off Together — independently editable Schedule A/B slot chrome.
 *
 * Custom drafts edit the actual draft (not disconnected preset start/duration).
 * Mixed work definitions hide misleading global start/duration controls.
 * Apply validates first; unchanged Apply preserves overrides; destructive
 * Apply confirms before clearing day changes. Session-only — never writes the
 * Phase 5A workspace.
 */

import { useMemo, useState } from 'react'
import {
	applyValidatedOverride,
	cancelAssignmentOverride,
	emptyOverrideMap,
	removeValidatedOverride,
	replaceAssignmentOverride,
	ShiftWorkDomainError,
	type AssignmentOverrideMap,
} from '@/lib/shift-work/domain'
import {
	buildScheduleFromCustomDraft,
	draftFromPreset,
	type CustomCycleDraft,
} from '@/lib/shift-work/ui-custom-cycle'
import { createNightOffDraft } from '@/lib/shift-work/comparison'
import {
	areCycleDraftsEquivalent,
	resolveEffectiveAdvancedScheduleFields,
	summarizeActiveSchedule,
} from '@/lib/shift-work/ui-schedule-summary'
import type { ShiftCalendarConfig } from '@/lib/shift-work/ui-schedule-config'
import { buildScheduleFromUiConfig } from '@/lib/shift-work/ui-schedule-config'
import { CustomCycleEditor } from '@/components/shift-work/custom-cycle-editor'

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

export type DotSlotId = 'a' | 'b'

export type DotScheduleSlot = {
	config: ShiftCalendarConfig
	customDraft: CustomCycleDraft | null
	overrides: AssignmentOverrideMap
	label: string
}

type Translate = (
	key: string,
	params?: Record<string, string | number>,
) => string

function cloneDraft (draft: CustomCycleDraft): CustomCycleDraft {
	return JSON.parse(JSON.stringify(draft)) as CustomCycleDraft
}

function cloneOverrides (overrides: AssignmentOverrideMap): AssignmentOverrideMap {
	return JSON.parse(JSON.stringify(overrides)) as AssignmentOverrideMap
}

function presetDisplayLabel (presetId: string): string {
	return presetId.replace(/-/g, ' ')
}

function domainErrorMessage (err: unknown): string {
	if (err instanceof ShiftWorkDomainError) return err.message
	if (err instanceof Error) return err.message
	return 'Invalid schedule' // Visible fallback; callers prefer dictionary when available.
}

function buildLiveSchedule (slot: DotScheduleSlot) {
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

export function DaysOffTogetherSlotEditor ({
	slotId,
	slot,
	presets,
	onChange,
	onImportSaved,
	importBusy,
	selectedDate,
	t,
}: {
	slotId: DotSlotId
	slot: DotScheduleSlot
	presets: { id: string }[]
	onChange: (next: DotScheduleSlot) => void
	onImportSaved: () => void
	importBusy: boolean
	selectedDate: string | null
	t: Translate
}) {
	const title =
		slotId === 'a'
			? t('shift-work/ui.daysOffTogether.scheduleA')
			: t('shift-work/ui.daysOffTogether.scheduleB')
	const [editorOpen, setEditorOpen] = useState(false)
	const [editorDraft, setEditorDraft] = useState<CustomCycleDraft | null>(null)
	const [editorError, setEditorError] = useState<string | null>(null)
	const [pendingDestructive, setPendingDestructive] =
		useState<CustomCycleDraft | null>(null)
	const [overrideError, setOverrideError] = useState<string | null>(null)

	const advanced = resolveEffectiveAdvancedScheduleFields({
		draft: slot.customDraft,
		startTime: slot.config.startTime,
		durationHours: slot.config.durationHours,
	})
	const summary = summarizeActiveSchedule({
		draft: slot.customDraft,
		startTime: slot.config.startTime,
		durationHours: slot.config.durationHours,
		cycleOffset: slot.config.cycleOffset,
		timezone: slot.config.timezone,
	})

	const liveSchedule = useMemo(() => {
		try {
			return { ok: true as const, value: buildLiveSchedule(slot) }
		} catch (err) {
			return { ok: false as const, message: domainErrorMessage(err) }
		}
	}, [slot])

	function openEditor (seed: CustomCycleDraft) {
		setEditorDraft(cloneDraft(seed))
		setEditorError(null)
		setPendingDestructive(null)
		setEditorOpen(true)
	}

	function handleCustomize () {
		if (slot.customDraft) {
			openEditor(slot.customDraft)
			return
		}
		openEditor(draftFromPreset(slot.config.presetId))
	}

	function handleUseNightOffTemplate () {
		openEditor(createNightOffDraft())
	}

	function commitDraft (draft: CustomCycleDraft, clearOverrides: boolean) {
		onChange({
			...slot,
			customDraft: cloneDraft(draft),
			overrides: clearOverrides ? emptyOverrideMap() : cloneOverrides(slot.overrides),
			label: slot.label.startsWith('Custom')
				? slot.label
				: `Custom (${slotId.toUpperCase()})`,
		})
		setEditorOpen(false)
		setEditorDraft(null)
		setEditorError(null)
		setPendingDestructive(null)
	}

	function handleApplyEditor () {
		if (!editorDraft) return
		try {
			buildScheduleFromCustomDraft({
				draft: editorDraft,
				anchorDate: slot.config.anchorDate,
				timezone: slot.config.timezone,
				cycleOffset: slot.config.cycleOffset,
			})
		} catch (err) {
			setEditorError(domainErrorMessage(err))
			return
		}

		const baseline = slot.customDraft
		if (baseline && areCycleDraftsEquivalent(editorDraft, baseline)) {
			// Unchanged Apply — keep overrides and close without mutation.
			setEditorOpen(false)
			setEditorDraft(null)
			setEditorError(null)
			return
		}

		if (Object.keys(slot.overrides).length > 0) {
			setPendingDestructive(cloneDraft(editorDraft))
			return
		}
		commitDraft(editorDraft, false)
	}

	function handleUniformStartDuration (
		patch: Partial<Pick<ShiftCalendarConfig, 'startTime' | 'durationHours'>>,
	) {
		// Only meaningful when the effective schedule is preset-backed (no draft).
		if (slot.customDraft) {
			const draft = cloneDraft(slot.customDraft)
			const nextSlots = draft.slots.map((item) => {
				if (item.kind === 'off') return item
				return {
					...item,
					startTime: patch.startTime ?? item.startTime,
					durationHours: patch.durationHours ?? item.durationHours,
				}
			})
			onChange({
				...slot,
				customDraft: { ...draft, slots: nextSlots },
			})
			return
		}
		onChange({
			...slot,
			config: { ...slot.config, ...patch },
		})
	}

	function handleCancelAssignment () {
		if (!selectedDate || !liveSchedule.ok) return
		try {
			const next = applyValidatedOverride(
				liveSchedule.value,
				slot.overrides,
				cancelAssignmentOverride(selectedDate),
			)
			onChange({ ...slot, overrides: next })
			setOverrideError(null)
		} catch (err) {
			setOverrideError(domainErrorMessage(err))
		}
	}

	function handleRestoreAssignment () {
		if (!selectedDate || !liveSchedule.ok) return
		try {
			const next = removeValidatedOverride(
				liveSchedule.value,
				slot.overrides,
				selectedDate,
			)
			onChange({ ...slot, overrides: next })
			setOverrideError(null)
		} catch (err) {
			setOverrideError(domainErrorMessage(err))
		}
	}

	function handleReplaceWithShortDay () {
		if (!selectedDate || !liveSchedule.ok) return
		const workDef =
			liveSchedule.value.shiftDefinitions.find((item) => item.countsAsWork) ||
			null
		if (!workDef) {
			setOverrideError(t('shift-work/ui.daysOffTogether.noWorkDefinition'))
			return
		}
		try {
			const next = applyValidatedOverride(
				liveSchedule.value,
				slot.overrides,
				replaceAssignmentOverride({
					assignmentDate: selectedDate,
					shiftDefinitionId: workDef.id,
					startTime: '08:00',
					nominalDurationMinutes: 60,
				}),
			)
			onChange({ ...slot, overrides: next })
			setOverrideError(null)
		} catch (err) {
			setOverrideError(domainErrorMessage(err))
		}
	}

	const showUniformTimingControls = !advanced.isMixed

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
				<div className="flex flex-wrap gap-1.5">
					<button
						type="button"
						className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
						data-testid={`dot-edit-cycle-${slotId}`}
						onClick={handleCustomize}
					>
						Edit cycle
					</button>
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
			</div>

			<div className="grid gap-2 sm:grid-cols-2">
				<label className="text-xs text-slate-600 dark:text-slate-300">
					<span className="mb-0.5 block font-medium">Pattern</span>
					<select
						className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-950"
						data-testid={`dot-preset-${slotId}`}
						value={slot.config.presetId}
						onChange={(event) => {
							const presetId = event.target.value
							if (Object.keys(slot.overrides).length > 0 || slot.customDraft) {
								const confirmed = window.confirm(
									t(
										'shift-work/ui.daysOffTogether.patternChangeConfirm',
									),
								)
								if (!confirmed) return
							}
							onChange({
								...slot,
								customDraft: null,
								overrides: emptyOverrideMap(),
								label: presetDisplayLabel(presetId),
								config: {
									...slot.config,
									presetId,
									durationHours: presetId.startsWith('24-')
										? 24
										: presetId.startsWith('48-')
											? 48
											: 12,
									startTime: '08:00',
								},
							})
						}}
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
						<span className="font-normal text-slate-500">{summary.text}</span>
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
					{showUniformTimingControls ? (
						<>
							<label className="text-xs text-slate-600 dark:text-slate-300">
								<span className="mb-0.5 block font-medium">Start time</span>
								<input
									type="time"
									className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-950"
									data-testid={`dot-start-${slotId}`}
									value={advanced.displayStart}
									onChange={(event) =>
										handleUniformStartDuration({
											startTime: event.target.value,
										})
									}
								/>
							</label>
							<label className="text-xs text-slate-600 dark:text-slate-300">
								<span className="mb-0.5 block font-medium">Duration (hours)</span>
								<input
									type="number"
									min={0.25}
									step={0.25}
									className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-950"
									data-testid={`dot-duration-${slotId}`}
									value={
										advanced.durationHours == null
											? ''
											: advanced.durationHours
									}
									onChange={(event) =>
										handleUniformStartDuration({
											durationHours: Number(event.target.value) || 12,
										})
									}
								/>
							</label>
						</>
					) : (
						<p
							className="sm:col-span-2 text-xs text-slate-600 dark:text-slate-300"
							data-testid={`dot-mixed-timing-${slotId}`}
						>
							Mixed shift times — edit individual duties in the cycle editor
							instead of a single start/duration.
						</p>
					)}
					<button
						type="button"
						className="sm:col-span-2 rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
						data-testid={`dot-night-off-template-${slotId}`}
						onClick={handleUseNightOffTemplate}
					>
						Load night 20:00 × 12h / off template
					</button>
				</div>
			</details>

			{slot.customDraft && (
				<p className="mt-2 text-[11px] text-slate-500" data-testid={`dot-custom-note-${slotId}`}>
					Using a customized cycle. Visible timing controls edit this cycle.
				</p>
			)}
			{Object.keys(slot.overrides).length > 0 && (
				<p className="mt-1 text-[11px] text-slate-500">
					Includes {Object.keys(slot.overrides).length} day change
					{Object.keys(slot.overrides).length === 1 ? '' : 's'}.
				</p>
			)}

			{selectedDate && (
				<div
					className="mt-2 rounded border border-slate-200 p-2 text-xs dark:border-slate-700"
					data-testid={`dot-day-actions-${slotId}`}
				>
					<p className="font-medium text-slate-800 dark:text-slate-100">
						{selectedDate} · {title}
					</p>
					<div className="mt-1.5 flex flex-wrap gap-1.5">
						<button
							type="button"
							className="rounded border border-slate-300 px-2 py-1 dark:border-slate-600"
							data-testid={`dot-cancel-assignment-${slotId}`}
							onClick={handleCancelAssignment}
						>
							Cancel assignment
						</button>
						<button
							type="button"
							className="rounded border border-slate-300 px-2 py-1 dark:border-slate-600"
							data-testid={`dot-restore-assignment-${slotId}`}
							onClick={handleRestoreAssignment}
						>
							Restore assignment
						</button>
						<button
							type="button"
							className="rounded border border-slate-300 px-2 py-1 dark:border-slate-600"
							data-testid={`dot-replace-short-${slotId}`}
							onClick={handleReplaceWithShortDay}
						>
							Replace with 08:00 × 1h
						</button>
					</div>
					{overrideError && (
						<p className="mt-1 text-rose-700" role="alert">
							{overrideError}
						</p>
					)}
				</div>
			)}

			{pendingDestructive && (
				<div
					className="mt-2 rounded border border-amber-300 bg-amber-50 p-2 text-xs text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100"
					role="alertdialog"
					data-testid={`dot-discard-confirm-${slotId}`}
				>
					<p className="font-semibold">Replace this schedule’s cycle?</p>
					<p className="mt-1">
						Day changes on this comparison schedule will be cleared. Your saved
						calendar workspace is not modified.
					</p>
					<div className="mt-2 flex flex-wrap gap-1.5">
						<button
							type="button"
							className="rounded bg-amber-800 px-2 py-1 font-semibold text-white"
							data-testid={`dot-discard-confirm-yes-${slotId}`}
							onClick={() => commitDraft(pendingDestructive, true)}
						>
							Replace and clear day changes
						</button>
						<button
							type="button"
							className="rounded border border-amber-400 bg-white px-2 py-1 dark:bg-slate-900"
							data-testid={`dot-discard-confirm-no-${slotId}`}
							onClick={() => setPendingDestructive(null)}
						>
							Keep editing
						</button>
					</div>
				</div>
			)}

			{editorOpen && editorDraft && (
				<div className="mt-3" data-testid={`dot-editor-wrap-${slotId}`}>
					<CustomCycleEditor
						draft={editorDraft}
						onChange={setEditorDraft}
						onClose={() => {
							setEditorOpen(false)
							setEditorDraft(null)
							setEditorError(null)
						}}
						onApply={handleApplyEditor}
						error={editorError}
						t={t}
					/>
				</div>
			)}
		</section>
	)
}
