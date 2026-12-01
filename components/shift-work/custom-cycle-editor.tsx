'use client'

/**
 * Phase 2B custom cycle editor — paged slots for long cycles (≤366).
 */

import { useEffect, useState } from 'react'
import {
	CUSTOM_CYCLE_PAGE_SIZE,
	defaultOffSlot,
	defaultWorkSlot,
	moveSlot,
	type CycleSlotDraft,
	type CycleSlotKind,
	type CustomCycleDraft,
} from '@/lib/shift-work/ui-custom-cycle'
import { MAX_CYCLE_LENGTH } from '@/lib/shift-work/domain'

type Translate = (
	key: string,
	params?: Record<string, string | number>,
) => string

type CustomCycleEditorProps = {
	draft: CustomCycleDraft
	onChange: (draft: CustomCycleDraft) => void
	onClose: () => void
	onApply: () => void
	error: string | null
	t: Translate
}

const KIND_OPTIONS: CycleSlotKind[] = [
	'off',
	'day',
	'evening',
	'night',
	'work',
	'custom',
]

function kindChipClass (kind: CycleSlotKind): string {
	switch (kind) {
		case 'off':
			return 'bg-emerald-100 text-emerald-900'
		case 'night':
			return 'bg-indigo-100 text-indigo-950'
		case 'evening':
			return 'bg-amber-100 text-amber-950'
		case 'day':
		case 'work':
			return 'bg-sky-100 text-sky-950'
		default:
			return 'bg-violet-100 text-violet-950'
	}
}

export function CustomCycleEditor ({
	draft,
	onChange,
	onClose,
	onApply,
	error,
	t,
}: CustomCycleEditorProps) {
	const pageSize = CUSTOM_CYCLE_PAGE_SIZE
	const pageCount = Math.max(1, Math.ceil(draft.slots.length / pageSize))
	const [page, setPage] = useState(0)

	useEffect(() => {
		setPage((current) => Math.min(current, Math.max(0, pageCount - 1)))
	}, [pageCount])

	const start = page * pageSize
	const visible = draft.slots.slice(start, start + pageSize)

	function updateSlots (slots: CycleSlotDraft[]) {
		onChange({ ...draft, slots })
	}

	function updateSlot (index: number, patch: Partial<CycleSlotDraft>) {
		const absolute = start + index
		const next = draft.slots.map((slot, i) => {
			if (i !== absolute) return slot
			if (patch.kind === 'off') {
				return { ...defaultOffSlot(), uiId: slot.uiId }
			}
			if (patch.kind && slot.kind === 'off') {
				return { ...defaultWorkSlot(patch.kind), uiId: slot.uiId }
			}
			return { ...slot, ...patch }
		})
		updateSlots(next)
	}

	return (
		<section
			aria-label={t('shift-work/ui.customEditor.title')}
			data-testid="shift-work-custom-editor"
			className="rounded-lg border border-slate-300 bg-white p-3 sm:p-4 shadow-sm dark:border-slate-600 dark:bg-slate-900"
		>
			<div className="flex flex-wrap items-start justify-between gap-2">
				<div>
					<h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
						{t('shift-work/ui.customEditor.title')}
					</h2>
					<p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
						{t('shift-work/ui.customEditor.subtitle', {
							count: draft.slots.length,
							max: MAX_CYCLE_LENGTH,
						})}
					</p>
				</div>
				<button
					type="button"
					className="rounded-md border border-slate-300 px-2.5 py-1.5 text-sm dark:border-slate-600"
					onClick={onClose}
				>
					{t('shift-work/ui.customEditor.close')}
				</button>
			</div>

			{/* Compact whole-cycle preview (chips — not full editors). */}
			<div
				aria-label={t('shift-work/ui.customEditor.preview')}
				className="mt-3 flex max-h-24 flex-wrap gap-1 overflow-y-auto rounded-md border border-slate-100 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-950"
			>
				{draft.slots.map((slot, index) => (
					<span
						key={slot.uiId}
						title={`${index + 1}: ${slot.shortName}`}
						className={`inline-flex h-6 min-w-[1.5rem] items-center justify-center rounded px-1 text-[10px] font-semibold ${kindChipClass(slot.kind)}`}
					>
						{slot.kind === 'off' ? 'O' : slot.shortName.slice(0, 2)}
					</span>
				))}
			</div>

			<div className="mt-3 flex flex-wrap items-center gap-2">
				<button
					type="button"
					className="rounded-md border border-slate-300 px-2.5 py-1.5 text-sm dark:border-slate-600"
					disabled={draft.slots.length >= MAX_CYCLE_LENGTH}
					onClick={() =>
						updateSlots([...draft.slots, defaultWorkSlot('day')])
					}
				>
					{t('shift-work/ui.customEditor.addWork')}
				</button>
				<button
					type="button"
					className="rounded-md border border-slate-300 px-2.5 py-1.5 text-sm dark:border-slate-600"
					disabled={draft.slots.length >= MAX_CYCLE_LENGTH}
					onClick={() => updateSlots([...draft.slots, defaultOffSlot()])}
				>
					{t('shift-work/ui.customEditor.addOff')}
				</button>
				<span className="ml-auto text-xs text-slate-500">
					{t('shift-work/ui.customEditor.page', {
						page: page + 1,
						pages: pageCount,
					})}
				</span>
				<button
					type="button"
					className="rounded-md border border-slate-300 px-2 py-1 text-sm disabled:opacity-40 dark:border-slate-600"
					disabled={page <= 0}
					onClick={() => setPage((p) => Math.max(0, p - 1))}
				>
					←
				</button>
				<button
					type="button"
					className="rounded-md border border-slate-300 px-2 py-1 text-sm disabled:opacity-40 dark:border-slate-600"
					disabled={page >= pageCount - 1}
					onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
				>
					→
				</button>
			</div>

			<ul className="mt-3 space-y-2">
				{visible.map((slot, index) => {
					const absolute = start + index
					return (
						<li
							key={slot.uiId}
							className="rounded-md border border-slate-200 p-2 dark:border-slate-700"
						>
							<div className="flex flex-wrap items-center gap-2">
								<span className="w-8 text-xs font-semibold tabular-nums text-slate-500">
									#{absolute + 1}
								</span>
								<label className="text-xs">
									<span className="sr-only">
										{t('shift-work/ui.customEditor.kind')}
									</span>
									<select
										className="rounded border border-slate-300 px-1.5 py-1 text-sm dark:border-slate-600 dark:bg-slate-950"
										value={slot.kind}
										onChange={(e) =>
											updateSlot(index, {
												kind: e.target.value as CycleSlotKind,
											})
										}
									>
										{KIND_OPTIONS.map((kind) => (
											<option key={kind} value={kind}>
												{t(`shift-work/ui.customEditor.kinds.${kind}`)}
											</option>
										))}
									</select>
								</label>
								{slot.kind !== 'off' && (
									<>
										<label className="text-xs">
											<span className="sr-only">
												{t('shift-work/ui.customEditor.shortName')}
											</span>
											<input
												className="w-20 rounded border border-slate-300 px-1.5 py-1 text-sm dark:border-slate-600 dark:bg-slate-950"
												value={slot.shortName}
												maxLength={12}
												onChange={(e) =>
													updateSlot(index, { shortName: e.target.value })
												}
											/>
										</label>
										<label className="text-xs">
											<span className="sr-only">
												{t('shift-work/ui.customEditor.startTime')}
											</span>
											<input
												type="time"
												className="rounded border border-slate-300 px-1.5 py-1 text-sm dark:border-slate-600 dark:bg-slate-950"
												value={slot.startTime}
												onChange={(e) =>
													updateSlot(index, { startTime: e.target.value })
												}
											/>
										</label>
										<label className="text-xs inline-flex items-center gap-1">
											<span>{t('shift-work/ui.customEditor.hours')}</span>
											<input
												type="number"
												min={1}
												max={72}
												step={0.5}
												className="w-16 rounded border border-slate-300 px-1.5 py-1 text-sm dark:border-slate-600 dark:bg-slate-950"
												value={slot.durationHours}
												onChange={(e) =>
													updateSlot(index, {
														durationHours: Number(e.target.value) || 1,
													})
												}
											/>
										</label>
										<label className="text-xs inline-flex items-center gap-1">
											<span>{t('shift-work/ui.customEditor.break')}</span>
											<input
												type="number"
												min={0}
												max={600}
												step={5}
												className="w-16 rounded border border-slate-300 px-1.5 py-1 text-sm dark:border-slate-600 dark:bg-slate-950"
												value={slot.breakMinutes}
												onChange={(e) =>
													updateSlot(index, {
														breakMinutes: Number(e.target.value) || 0,
													})
												}
											/>
										</label>
									</>
								)}
								<div className="ml-auto flex gap-1">
									<button
										type="button"
										aria-label={t('shift-work/ui.customEditor.moveUp')}
										className="rounded border border-slate-300 px-1.5 py-0.5 text-xs disabled:opacity-40 dark:border-slate-600"
										disabled={absolute === 0}
										onClick={() =>
											updateSlots(moveSlot(draft.slots, absolute, absolute - 1))
										}
									>
										↑
									</button>
									<button
										type="button"
										aria-label={t('shift-work/ui.customEditor.moveDown')}
										className="rounded border border-slate-300 px-1.5 py-0.5 text-xs disabled:opacity-40 dark:border-slate-600"
										disabled={absolute >= draft.slots.length - 1}
										onClick={() =>
											updateSlots(moveSlot(draft.slots, absolute, absolute + 1))
										}
									>
										↓
									</button>
									<button
										type="button"
										aria-label={t('shift-work/ui.customEditor.remove')}
										className="rounded border border-red-300 px-1.5 py-0.5 text-xs text-red-800 disabled:opacity-40"
										disabled={draft.slots.length <= 1}
										onClick={() =>
											updateSlots(draft.slots.filter((_, i) => i !== absolute))
										}
									>
										×
									</button>
								</div>
							</div>
						</li>
					)
				})}
			</ul>

			{error && (
				<p role="alert" className="mt-2 text-sm text-red-800">
					{error}
				</p>
			)}

			<div className="mt-3 flex flex-wrap gap-2">
				<button
					type="button"
					data-testid="shift-work-editor-apply"
					className="rounded-md bg-slate-900 px-3 py-2 text-sm font-semibold text-white dark:bg-slate-100 dark:text-slate-900"
					onClick={onApply}
				>
					{t('shift-work/ui.customEditor.apply')}
				</button>
				<button
					type="button"
					data-testid="shift-work-editor-cancel"
					className="rounded-md border border-slate-300 px-3 py-2 text-sm dark:border-slate-600"
					onClick={onClose}
				>
					{t('shift-work/ui.customEditor.cancel')}
				</button>
			</div>
		</section>
	)
}
