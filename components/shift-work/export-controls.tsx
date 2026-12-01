'use client'

/**
 * Phase 5B compact export / print / result-share controls.
 *
 * Export downloads live in an expandable panel so the calendar stays
 * tool-first on mobile. Public tool-link Share stays in page chrome;
 * personal result sharing is a separate control with preview/confirm.
 */

import { useState, type ReactNode } from 'react'
import type { ExportPeriodKind, PaperSize } from '@/lib/shift-work/export'

export type ExportControlsProps = {
	t: (key: string, vars?: Record<string, string | number>) => string
	periodKind: ExportPeriodKind
	paperSize: PaperSize
	busy: boolean
	statusMessage: string | null
	sharePreviewOpen: boolean
	sharePreviewText: string
	onPeriodKindChange: (kind: ExportPeriodKind) => void
	onPaperSizeChange: (size: PaperSize) => void
	onDownloadPdf: () => void
	onDownloadIcs: () => void
	onDownloadCsv: () => void
	onPrint: () => void
	onRequestShareResult: () => void
	onConfirmShareResult: () => void
	onCancelShareResult: () => void
	onCopyShareResult: () => void
}

export function ExportControls ({
	t,
	periodKind,
	paperSize,
	busy,
	statusMessage,
	sharePreviewOpen,
	sharePreviewText,
	onPeriodKindChange,
	onPaperSizeChange,
	onDownloadPdf,
	onDownloadIcs,
	onDownloadCsv,
	onPrint,
	onRequestShareResult,
	onConfirmShareResult,
	onCancelShareResult,
	onCopyShareResult,
}: ExportControlsProps) {
	return (
		<section
			className="space-y-2"
			data-testid="shift-work-export"
			aria-label={t('shift-work/ui.export.sectionLabel')}
		>
			{/* Collapsible export/print downloads — keeps the calendar tool-first. */}
			<CollapsiblePanel
				title={t('shift-work/ui.export.panelTitle')}
				testId="shift-work-export-panel"
				defaultOpen={false}
				forceOpen={busy}
			>
				<div className="space-y-2 px-3 py-2.5">
					<div className="flex flex-wrap items-end gap-2">
						<label className="text-xs text-slate-600 dark:text-slate-300">
							<span className="mb-0.5 block font-medium">
								{t('shift-work/ui.export.period')}
							</span>
							<select
								className="rounded border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-600 dark:bg-slate-800"
								data-testid="shift-work-export-period"
								value={periodKind}
								onChange={(event) =>
									onPeriodKindChange(event.target.value as ExportPeriodKind)
								}
								disabled={busy}
							>
								<option value="month">
									{t('shift-work/ui.export.periodMonth')}
								</option>
								<option value="year">
									{t('shift-work/ui.export.periodYear')}
								</option>
							</select>
						</label>
						<label className="text-xs text-slate-600 dark:text-slate-300">
							<span className="mb-0.5 block font-medium">
								{t('shift-work/ui.export.paper')}
							</span>
							<select
								className="rounded border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-600 dark:bg-slate-800"
								data-testid="shift-work-export-paper"
								value={paperSize}
								onChange={(event) =>
									onPaperSizeChange(event.target.value as PaperSize)
								}
								disabled={busy}
							>
								<option value="a4">{t('shift-work/ui.export.paperA4')}</option>
								<option value="letter">
									{t('shift-work/ui.export.paperLetter')}
								</option>
							</select>
						</label>
						<div className="flex flex-wrap gap-1.5">
							<button
								type="button"
								className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
								data-testid="shift-work-export-pdf"
								onClick={onDownloadPdf}
								disabled={busy}
							>
								{t('shift-work/ui.export.pdf')}
							</button>
							<button
								type="button"
								className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
								data-testid="shift-work-export-print"
								onClick={onPrint}
								disabled={busy}
							>
								{t('shift-work/ui.export.print')}
							</button>
							<button
								type="button"
								className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
								data-testid="shift-work-export-ics"
								onClick={onDownloadIcs}
								disabled={busy}
							>
								{t('shift-work/ui.export.ics')}
							</button>
							<button
								type="button"
								className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
								data-testid="shift-work-export-csv"
								onClick={onDownloadCsv}
								disabled={busy}
							>
								{t('shift-work/ui.export.csv')}
							</button>
						</div>
					</div>
					<p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400">
						{t('shift-work/ui.export.localNote')}
					</p>
					<p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400">
						{t('shift-work/ui.export.icsNote')}
					</p>
					{statusMessage && (
						<p
							className="text-xs text-slate-700 dark:text-slate-200"
							role="status"
							data-testid="shift-work-export-status"
						>
							{statusMessage}
						</p>
					)}
				</div>
			</CollapsiblePanel>

			{/* Personal result sharing — distinct from the public tool-link Share. */}
			<div className="rounded-md border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400">
						{t('shift-work/ui.export.shareResultHint')}
					</p>
					<button
						type="button"
						className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
						data-testid="shift-work-share-result"
						onClick={onRequestShareResult}
						disabled={busy}
					>
						{t('shift-work/ui.export.shareResult')}
					</button>
				</div>

				{sharePreviewOpen && (
					<div
						className="mt-2 rounded-md border border-sky-300 bg-sky-50 px-2.5 py-2 text-xs text-sky-950 dark:border-sky-700 dark:bg-sky-950/40 dark:text-sky-100"
						role="alertdialog"
						aria-labelledby="shift-work-share-preview-title"
						data-testid="shift-work-share-preview"
					>
						<p id="shift-work-share-preview-title" className="font-semibold">
							{t('shift-work/ui.export.sharePreviewTitle')}
						</p>
						<pre className="mt-1.5 max-h-40 overflow-auto whitespace-pre-wrap rounded bg-white/70 p-2 text-[11px] dark:bg-slate-950/50">
							{sharePreviewText}
						</pre>
						<p className="mt-1.5">
							{t('shift-work/ui.export.sharePreviewConfirm')}
						</p>
						<div className="mt-2 flex flex-wrap gap-1.5">
							<button
								type="button"
								className="rounded-md bg-sky-800 px-2.5 py-1 text-xs font-semibold text-white"
								data-testid="shift-work-share-confirm"
								onClick={onConfirmShareResult}
							>
								{t('shift-work/ui.export.shareConfirm')}
							</button>
							<button
								type="button"
								className="rounded-md border border-sky-400 bg-white px-2.5 py-1 text-xs font-medium"
								data-testid="shift-work-share-copy"
								onClick={onCopyShareResult}
							>
								{t('shift-work/ui.export.shareCopy')}
							</button>
							<button
								type="button"
								className="rounded-md border border-sky-400 bg-white px-2.5 py-1 text-xs font-medium"
								data-testid="shift-work-share-cancel"
								onClick={onCancelShareResult}
							>
								{t('shift-work/ui.export.shareCancel')}
							</button>
						</div>
					</div>
				)}
			</div>
		</section>
	)
}

/** Collapsible wrapper for saved-schedule management and export panels. */
export function CollapsiblePanel ({
	title,
	testId,
	defaultOpen = false,
	forceOpen = false,
	children,
}: {
	title: string
	testId: string
	defaultOpen?: boolean
	/** When true, keep the panel expanded (errors / confirm dialogs / busy). */
	forceOpen?: boolean
	children: ReactNode
}) {
	const [open, setOpen] = useState(defaultOpen || forceOpen)
	const isOpen = forceOpen || open
	return (
		<div
			className="rounded-md border border-slate-200 dark:border-slate-700"
			data-testid={testId}
		>
			<button
				type="button"
				className="flex w-full items-center justify-between px-3 py-2 text-left text-xs font-semibold text-slate-800 dark:text-slate-100"
				aria-expanded={isOpen}
				data-testid={`${testId}-toggle`}
				onClick={() => {
					if (forceOpen) return
					setOpen((value) => !value)
				}}
			>
				<span>{title}</span>
				<span aria-hidden="true">{isOpen ? '−' : '+'}</span>
			</button>
			{isOpen && (
				<div className="border-t border-slate-200 px-0 py-0 dark:border-slate-700">
					{children}
				</div>
			)}
		</div>
	)
}
