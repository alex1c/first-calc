'use client'

/**
 * Share the canonical Morse tool URL only.
 * User message text is never placed in the share payload or URL.
 */

import { useState } from 'react'
import { createT } from '@/lib/i18n'
import type { Dictionary } from '@/lib/i18n'
import {
	buildPublicToolSourceUrl,
	canUseWebShare,
	copyTextToClipboard,
	shareViaWebShare,
} from '@/lib/share'
import {
	MORSE_PATHS,
	type MorsePageId,
	type MorseUiLocale,
} from '@/lib/morse-code/paths'

export function MorseShare ({
	locale,
	page,
	dict,
}: {
	locale: MorseUiLocale
	page: MorsePageId
	dict: Dictionary
}) {
	const t = createT(dict)
	const [status, setStatus] = useState<'idle' | 'copied' | 'shared' | 'failed'>(
		'idle',
	)

	function buildPayload () {
		const sourceUrl = buildPublicToolSourceUrl(locale, MORSE_PATHS[page])
		const metaKey =
			page === 'audioGenerator'
				? 'audioTitle'
				: page === 'translator'
					? 'translatorTitle'
					: page === 'alphabet'
						? 'alphabetTitle'
						: page === 'trainer'
							? 'trainerTitle'
							: page === 'practice'
								? 'practiceTitle'
								: page === 'kochTrainer'
									? 'kochTitle'
									: page === 'farnsworthTrainer'
										? 'farnsworthTitle'
										: 'hubTitle'
		const toolName = t(`morse-code.ui.meta.${metaKey}`)
		return {
			toolName,
			summaryText: t('morse-code.ui.share.summary'),
			sourceUrl,
			attributionLine: t('morse-code.ui.share.attribution', {
				url: sourceUrl,
			}),
			containsPersonalData: false,
		}
	}

	async function handleShare () {
		const payload = buildPayload()
		if (canUseWebShare()) {
			const result = await shareViaWebShare(payload)
			if (result.status === 'shared') {
				setStatus('shared')
				return
			}
			if (result.status === 'cancelled') {
				setStatus('idle')
				return
			}
		}
		const copied = await copyTextToClipboard(payload.sourceUrl)
		setStatus(copied ? 'copied' : 'failed')
	}

	async function handleCopyLink () {
		const copied = await copyTextToClipboard(buildPayload().sourceUrl)
		setStatus(copied ? 'copied' : 'failed')
	}

	return (
		<div className="flex flex-wrap items-center gap-2">
			<button
				type="button"
				onClick={handleShare}
				className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
			>
				{t('morse-code.ui.share.share')}
			</button>
			<button
				type="button"
				onClick={handleCopyLink}
				className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
			>
				{status === 'copied'
					? t('morse-code.ui.share.copied')
					: t('morse-code.ui.share.copyLink')}
			</button>
			{status === 'shared' ? (
				<span className="text-sm text-slate-600">
					{t('morse-code.ui.share.shared')}
				</span>
			) : null}
			{status === 'failed' ? (
				<span role="alert" className="text-sm text-red-700">
					{t('morse-code.ui.share.failed')}
				</span>
			) : null}
		</div>
	)
}
