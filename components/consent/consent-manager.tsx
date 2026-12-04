'use client'

/**
 * Compact accessible consent banner + preferences dialog (Phase 7E.2).
 *
 * Accept / Reject are equally prominent. Optional toggles start unchecked.
 * No cookie wall — calculators remain usable without a choice.
 */

import { useEffect, useId, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useConsent } from '@/components/consent/consent-provider'
import { isSitewideMinimalAnalyticsEnabled } from '@/lib/analytics/policy'
import { resolveConsentCopy } from '@/lib/consent/copy'
import { resolveUiLocaleFromPathname } from '@/lib/i18n/resolve-ui-locale'
import type { Dictionary } from '@/lib/i18n'

export interface ConsentManagerProps {
	initialLocale?: string
	dict?: Dictionary
}

export function ConsentManager ({
	initialLocale = 'en',
	dict,
}: ConsentManagerProps) {
	const pathname = usePathname()
	const locale =
		resolveUiLocaleFromPathname(pathname) || initialLocale || 'en'
	const copy = resolveConsentCopy(locale, dict)
	const consent = useConsent()
	const titleId = useId()
	const dialogRef = useRef<HTMLDivElement | null>(null)
	const previouslyFocused = useRef<HTMLElement | null>(null)
	const [draftAnalytics, setDraftAnalytics] = useState(false)
	const [draftAdvertising, setDraftAdvertising] = useState(false)

	/*
	 * Sync drafts only when the dialog opens. Depending on the whole
	 * `consent` object (or unstable closePreferences identity) re-ran this
	 * effect when markVendorsInitialized flipped, resetting unchecked drafts
	 * back to granted values and causing intermittent withdraw e2e failures.
	 */
	useEffect(() => {
		if (!consent.preferencesOpen) return

		/*
		 * Under Option B, unknown visitors already receive basic analytics.
		 * Prefill the analytics toggle as on so the dialog matches reality
		 * until they explicitly opt out (ready + analytics false).
		 */
		const optionB = isSitewideMinimalAnalyticsEnabled()
		const analyticsDraft =
			optionB && consent.state.status === 'unknown'
				? true
				: consent.choices.analytics
		const advertisingGranted = consent.choices.advertising
		const closePreferences = consent.closePreferences

		setDraftAnalytics(analyticsDraft)
		setDraftAdvertising(advertisingGranted)
		previouslyFocused.current =
			document.activeElement instanceof HTMLElement
				? document.activeElement
				: null
		const node = dialogRef.current
		node?.focus()

		function onKeyDown (event: KeyboardEvent) {
			if (event.key === 'Escape') {
				closePreferences()
			}
		}
		document.addEventListener('keydown', onKeyDown)
		return () => {
			document.removeEventListener('keydown', onKeyDown)
			previouslyFocused.current?.focus()
		}
		// Only re-sync when the open flag changes — not on consent identity.
		// eslint-disable-next-line react-hooks/exhaustive-deps -- see comment
	}, [consent.preferencesOpen])

	return (
		<>
			{consent.showBanner && !consent.preferencesOpen ? (
				<div
					data-testid="consent-banner"
					role="region"
					aria-labelledby={titleId}
					className={
						'fixed inset-x-0 bottom-0 z-[60] border-t border-slate-300 ' +
						'bg-white/95 p-4 shadow-[0_-8px_24px_rgba(15,23,42,0.12)] ' +
						'backdrop-blur sm:p-5'
					}
				>
					<div className="mx-auto flex max-w-5xl flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
						<div className="max-w-2xl space-y-1">
							<p
								id={titleId}
								className="text-base font-semibold text-slate-900"
							>
								{copy.bannerTitle}
							</p>
							<p className="text-sm text-slate-700">{copy.bannerBody}</p>
						</div>
						<div className="flex flex-col gap-2 sm:flex-row sm:items-center">
							<button
								type="button"
								data-testid="consent-reject-all"
								onClick={consent.rejectAll}
								className={
									'inline-flex min-h-[44px] items-center justify-center ' +
									'rounded-md border border-slate-400 bg-white px-4 ' +
									'text-sm font-semibold text-slate-900 hover:bg-slate-50 ' +
									'focus-visible:outline focus-visible:outline-2 ' +
									'focus-visible:outline-offset-2 focus-visible:outline-sky-700'
								}
							>
								{copy.rejectAll}
							</button>
							<button
								type="button"
								data-testid="consent-customize"
								onClick={consent.openPreferences}
								className={
									'inline-flex min-h-[44px] items-center justify-center ' +
									'rounded-md border border-slate-400 bg-white px-4 ' +
									'text-sm font-semibold text-slate-900 hover:bg-slate-50 ' +
									'focus-visible:outline focus-visible:outline-2 ' +
									'focus-visible:outline-offset-2 focus-visible:outline-sky-700'
								}
							>
								{copy.customize}
							</button>
							<button
								type="button"
								data-testid="consent-accept-all"
								onClick={consent.acceptAll}
								className={
									'inline-flex min-h-[44px] items-center justify-center ' +
									'rounded-md bg-sky-800 px-4 text-sm font-semibold ' +
									'text-white hover:bg-sky-900 focus-visible:outline ' +
									'focus-visible:outline-2 focus-visible:outline-offset-2 ' +
									'focus-visible:outline-sky-700'
								}
							>
								{copy.acceptAll}
							</button>
						</div>
					</div>
				</div>
			) : null}

			{consent.preferencesOpen ? (
				<div
					className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-900/40 p-3 sm:items-center"
					role="presentation"
				>
					<div
						ref={dialogRef}
						role="dialog"
						aria-modal="true"
						aria-label={copy.dialogLabel}
						tabIndex={-1}
						data-testid="consent-preferences-dialog"
						className={
							'max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg ' +
							'border border-slate-200 bg-white p-5 shadow-xl outline-none'
						}
					>
						<div className="space-y-4">
							<div className="space-y-1">
								<h2 className="text-lg font-semibold text-slate-900">
									{copy.preferencesTitle}
								</h2>
								<p className="text-sm text-slate-700">
									{copy.preferencesBody}
								</p>
							</div>

							<section className="rounded-md border border-slate-200 p-3">
								<p className="text-sm font-semibold text-slate-900">
									{copy.essentialTitle}
								</p>
								<p className="mt-1 text-sm text-slate-600">
									{copy.essentialBody}
								</p>
								<p className="mt-2 text-xs font-medium uppercase tracking-wide text-slate-500">
									{copy.essentialAlwaysOn}
								</p>
							</section>

							<label className="flex cursor-pointer gap-3 rounded-md border border-slate-200 p-3">
								<input
									type="checkbox"
									data-testid="consent-toggle-analytics"
									checked={draftAnalytics}
									onChange={(event) =>
										setDraftAnalytics(event.target.checked)
									}
									className="mt-1 h-4 w-4"
								/>
								<span>
									<span className="block text-sm font-semibold text-slate-900">
										{copy.analyticsTitle}
									</span>
									<span className="mt-1 block text-sm text-slate-600">
										{copy.analyticsBody}
									</span>
								</span>
							</label>

							<label className="flex cursor-pointer gap-3 rounded-md border border-slate-200 p-3">
								<input
									type="checkbox"
									data-testid="consent-toggle-advertising"
									checked={draftAdvertising}
									onChange={(event) =>
										setDraftAdvertising(event.target.checked)
									}
									className="mt-1 h-4 w-4"
								/>
								<span>
									<span className="block text-sm font-semibold text-slate-900">
										{copy.advertisingTitle}
									</span>
									<span className="mt-1 block text-sm text-slate-600">
										{copy.advertisingBody}
									</span>
								</span>
							</label>

							<div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
								<button
									type="button"
									onClick={consent.closePreferences}
									className={
										'inline-flex min-h-[44px] items-center justify-center ' +
										'rounded-md border border-slate-400 px-4 text-sm ' +
										'font-semibold text-slate-900'
									}
								>
									{copy.close}
								</button>
								<button
									type="button"
									data-testid="consent-save-preferences"
									onClick={() => {
										consent.saveChoices({
											analytics: draftAnalytics,
											advertising: draftAdvertising,
										})
										/* TrackedVendorGate reloads when withdrawing after init. */
									}}
									className={
										'inline-flex min-h-[44px] items-center justify-center ' +
										'rounded-md bg-sky-800 px-4 text-sm font-semibold text-white'
									}
								>
									{copy.save}
								</button>
							</div>
						</div>
					</div>
				</div>
			) : null}
		</>
	)
}
