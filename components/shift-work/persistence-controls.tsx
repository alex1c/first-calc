'use client'

/**
 * Phase 5A persistence / backup / restore controls.
 *
 * Keep copy user-facing — no repository jargon in the UI.
 */

import { useRef, useState, type ChangeEvent } from 'react'
import type { BackupPreview } from '@/lib/shift-work/persistence'
import {
	isResolvedPresetLabel,
} from '@/lib/shift-work/persistence/preview-labels'
import type { PersistenceUiStatus } from '@/lib/shift-work/persistence/session'
import { CollapsiblePanel } from '@/components/shift-work/export-controls'

export type PersistenceControlsProps = {
	t: (key: string, vars?: Record<string, string | number>) => string
	status: PersistenceUiStatus
	hydrationComplete: boolean
	conflict: boolean
	restorePreview: BackupPreview | null
	resetConfirmOpen: boolean
	onDownloadBackup: () => void
	onPickRestoreFile: (text: string) => void
	onConfirmRestore: () => void
	onCancelRestore: () => void
	onRequestReset: () => void
	onConfirmReset: () => void
	onCancelReset: () => void
	onLoadConflictSaved: () => void
	onKeepEditingConflict: () => void
}

function statusLabel (
	t: PersistenceControlsProps['t'],
	status: PersistenceUiStatus,
	hydrationComplete: boolean,
): string {
	if (!hydrationComplete || status === 'loading') {
		return t('shift-work/ui.persistence.statusLoading')
	}
	switch (status) {
		case 'saved':
			return t('shift-work/ui.persistence.statusSaved')
		case 'saving':
			return t('shift-work/ui.persistence.statusSaving')
		case 'missing':
			return t('shift-work/ui.persistence.statusReady')
		case 'unavailable':
			return t('shift-work/ui.persistence.statusUnavailable')
		case 'corrupt':
			return t('shift-work/ui.persistence.statusCorrupt')
		case 'unsupported':
			return t('shift-work/ui.persistence.statusUnsupported')
		case 'quota':
			return t('shift-work/ui.persistence.statusQuota')
		case 'conflict':
			return t('shift-work/ui.persistence.statusConflict')
		case 'validation':
			return t('shift-work/ui.persistence.statusValidation')
		case 'write_error':
			return t('shift-work/ui.persistence.statusWriteError')
		default:
			return t('shift-work/ui.persistence.statusReady')
	}
}

function isErrorStatus (status: PersistenceUiStatus): boolean {
	return (
		status === 'unavailable' ||
		status === 'corrupt' ||
		status === 'unsupported' ||
		status === 'quota' ||
		status === 'conflict' ||
		status === 'validation' ||
		status === 'write_error'
	)
}

/**
 * Resolve a human-readable pattern label for restore preview.
 * Prefer catalog translations such as “5 on / 2 off” over raw ids.
 */
function restorePatternLabel (
	t: PersistenceControlsProps['t'],
	preview: BackupPreview,
): string {
	const presetKey = `shift-work/ui.presets.${preview.presetId}`
	const translated = t(presetKey)
	const resolved = isResolvedPresetLabel(
		preview.presetId,
		translated,
		presetKey,
	)
		? translated
		: null

	if (preview.hasCustomDraft) {
		if (resolved) {
			return t('shift-work/ui.persistence.restorePreviewCustomizedFrom', {
				pattern: resolved,
			})
		}
		return t('shift-work/ui.persistence.restorePreviewCustomized')
	}

	if (resolved) return resolved
	// Soften unknown ids rather than showing machine hyphens.
	return preview.presetId.replace(/-/g, ' ')
}

export function PersistenceControls ({
	t,
	status,
	hydrationComplete,
	conflict,
	restorePreview,
	resetConfirmOpen,
	onDownloadBackup,
	onPickRestoreFile,
	onConfirmRestore,
	onCancelRestore,
	onRequestReset,
	onConfirmReset,
	onCancelReset,
	onLoadConflictSaved,
	onKeepEditingConflict,
}: PersistenceControlsProps) {
	const fileInputRef = useRef<HTMLInputElement | null>(null)
	const [fileError, setFileError] = useState<string | null>(null)

	async function handleFileChange (
		event: ChangeEvent<HTMLInputElement>,
	) {
		const file = event.target.files?.[0]
		event.target.value = ''
		if (!file) return
		try {
			const text = await file.text()
			setFileError(null)
			onPickRestoreFile(text)
		} catch {
			setFileError(t('shift-work/ui.persistence.restoreReadFailed'))
		}
	}

	const label = statusLabel(t, status, hydrationComplete)
	// Keep management open when the user is mid-confirm so dialogs stay reachable.
	const forceManageOpen =
		Boolean(restorePreview) ||
		resetConfirmOpen ||
		Boolean(fileError) ||
		conflict ||
		isErrorStatus(status)

	return (
		<section
			className="rounded-md border border-slate-200 bg-slate-50/80 px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900/40"
			data-testid="shift-work-persistence"
			aria-label={t('shift-work/ui.persistence.sectionLabel')}
		>
			{/* Status stays visible even when the backup panel is collapsed. */}
			<p
				className={[
					'text-xs sm:text-sm',
					isErrorStatus(status)
						? 'font-medium text-amber-900 dark:text-amber-100'
						: 'text-slate-600 dark:text-slate-300',
				].join(' ')}
				data-testid="shift-work-persistence-status"
				role="status"
			>
				{label}
			</p>

			<p className="mt-1.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
				{t('shift-work/ui.persistence.localOnlyNote')}
			</p>

			{fileError && (
				<p
					className="mt-1.5 text-xs text-red-700 dark:text-red-300"
					role="alert"
					data-testid="shift-work-persistence-file-error"
				>
					{fileError}
				</p>
			)}

			{conflict && (
				<div
					className="mt-2 rounded-md border border-amber-300 bg-amber-50 px-2.5 py-2 text-xs text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100"
					role="alertdialog"
					aria-labelledby="shift-work-conflict-title"
					data-testid="shift-work-persistence-conflict"
				>
					<p id="shift-work-conflict-title" className="font-semibold">
						{t('shift-work/ui.persistence.conflictTitle')}
					</p>
					<p className="mt-1">
						{t('shift-work/ui.persistence.conflictBody')}
					</p>
					<div className="mt-2 flex flex-wrap gap-1.5">
						<button
							type="button"
							className="rounded-md bg-amber-800 px-2.5 py-1 text-xs font-semibold text-white dark:bg-amber-200 dark:text-amber-950"
							data-testid="shift-work-conflict-load-saved"
							onClick={onLoadConflictSaved}
						>
							{t('shift-work/ui.persistence.conflictLoadSaved')}
						</button>
						<button
							type="button"
							className="rounded-md border border-amber-400 bg-white px-2.5 py-1 text-xs font-medium text-amber-950 dark:border-amber-600 dark:bg-slate-900 dark:text-amber-100"
							data-testid="shift-work-conflict-keep-editing"
							onClick={onKeepEditingConflict}
						>
							{t('shift-work/ui.persistence.conflictKeepEditing')}
						</button>
					</div>
				</div>
			)}

			{/* Backup / restore / reset live in a collapsible panel; alerts stay above. */}
			<div className="mt-2">
				<CollapsiblePanel
					title={t('shift-work/ui.export.savedPanelTitle')}
					testId="shift-work-saved-panel"
					defaultOpen={forceManageOpen}
					forceOpen={forceManageOpen}
				>
					<div className="flex flex-wrap gap-1.5 px-3 py-2">
						<button
							type="button"
							className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
							data-testid="shift-work-backup-download"
							onClick={onDownloadBackup}
							disabled={!hydrationComplete}
						>
							{t('shift-work/ui.persistence.downloadBackup')}
						</button>
						<button
							type="button"
							className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
							data-testid="shift-work-backup-restore"
							onClick={() => fileInputRef.current?.click()}
							disabled={!hydrationComplete}
						>
							{t('shift-work/ui.persistence.restoreBackup')}
						</button>
						<button
							type="button"
							className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
							data-testid="shift-work-persistence-reset"
							onClick={onRequestReset}
							disabled={!hydrationComplete}
						>
							{t('shift-work/ui.persistence.resetSaved')}
						</button>
						<input
							ref={fileInputRef}
							type="file"
							accept="application/json,.json"
							className="hidden"
							data-testid="shift-work-backup-file"
							onChange={(event) => void handleFileChange(event)}
						/>
					</div>

					{restorePreview && (
						<div
							className="border-t border-slate-200 px-3 py-2 dark:border-slate-700"
						>
							<div
								className="rounded-md border border-sky-300 bg-sky-50 px-2.5 py-2 text-xs text-sky-950 dark:border-sky-700 dark:bg-sky-950/40 dark:text-sky-100"
								role="alertdialog"
								aria-labelledby="shift-work-restore-title"
								data-testid="shift-work-restore-preview"
							>
								<p id="shift-work-restore-title" className="font-semibold">
									{t('shift-work/ui.persistence.restorePreviewTitle')}
								</p>
								<ul className="mt-1.5 list-disc space-y-0.5 pl-4">
									<li>
										{t('shift-work/ui.persistence.restorePreviewPattern', {
											pattern: restorePatternLabel(t, restorePreview),
										})}
									</li>
									<li>
										{t('shift-work/ui.persistence.restorePreviewAnchor', {
											date: restorePreview.anchorDate,
											timezone: restorePreview.timezone,
										})}
									</li>
									<li>
										{t('shift-work/ui.persistence.restorePreviewOverrides', {
											count: restorePreview.overrideCount,
										})}
									</li>
									{restorePreview.hasCustomDraft && (
										<li>
											{t('shift-work/ui.persistence.restorePreviewCustom', {
												count: restorePreview.customSlotCount,
											})}
										</li>
									)}
								</ul>
								<p className="mt-1.5">
									{t('shift-work/ui.persistence.restorePreviewConfirm')}
								</p>
								<div className="mt-2 flex flex-wrap gap-1.5">
									<button
										type="button"
										className="rounded-md bg-sky-800 px-2.5 py-1 text-xs font-semibold text-white dark:bg-sky-200 dark:text-sky-950"
										data-testid="shift-work-restore-confirm"
										onClick={onConfirmRestore}
									>
										{t('shift-work/ui.persistence.restoreConfirm')}
									</button>
									<button
										type="button"
										className="rounded-md border border-sky-400 bg-white px-2.5 py-1 text-xs font-medium text-sky-950 dark:border-sky-600 dark:bg-slate-900 dark:text-sky-100"
										data-testid="shift-work-restore-cancel"
										onClick={onCancelRestore}
									>
										{t('shift-work/ui.persistence.restoreCancel')}
									</button>
								</div>
							</div>
						</div>
					)}

					{resetConfirmOpen && (
						<div
							className="border-t border-slate-200 px-3 py-2 dark:border-slate-700"
						>
							<div
								className="rounded-md border border-rose-300 bg-rose-50 px-2.5 py-2 text-xs text-rose-950 dark:border-rose-700 dark:bg-rose-950/40 dark:text-rose-100"
								role="alertdialog"
								aria-labelledby="shift-work-reset-title"
								data-testid="shift-work-reset-confirm"
							>
								<p id="shift-work-reset-title" className="font-semibold">
									{t('shift-work/ui.persistence.resetTitle')}
								</p>
								<p className="mt-1">
									{t('shift-work/ui.persistence.resetBody')}
								</p>
								<div className="mt-2 flex flex-wrap gap-1.5">
									<button
										type="button"
										className="rounded-md bg-rose-800 px-2.5 py-1 text-xs font-semibold text-white dark:bg-rose-200 dark:text-rose-950"
										data-testid="shift-work-reset-confirm-continue"
										onClick={onConfirmReset}
									>
										{t('shift-work/ui.persistence.resetConfirm')}
									</button>
									<button
										type="button"
										className="rounded-md border border-rose-400 bg-white px-2.5 py-1 text-xs font-medium text-rose-950 dark:border-rose-600 dark:bg-slate-900 dark:text-rose-100"
										data-testid="shift-work-reset-confirm-cancel"
										onClick={onCancelReset}
									>
										{t('shift-work/ui.persistence.resetCancel')}
									</button>
								</div>
							</div>
						</div>
					)}
				</CollapsiblePanel>
			</div>
		</section>
	)
}
