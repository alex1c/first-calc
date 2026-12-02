/**
 * Web Share API wrapper with cancel-safe semantics (Architecture §10.4).
 */

import type { SharePayload, ShareResult } from './types'

export function canUseWebShare (): boolean {
	return (
		typeof navigator !== 'undefined' &&
		typeof navigator.share === 'function'
	)
}

/**
 * Attempt native share. AbortError → cancelled (no clipboard side effects).
 */
export async function shareViaWebShare (
	payload: SharePayload,
): Promise<ShareResult> {
	if (!canUseWebShare()) {
		return { status: 'unsupported' }
	}
	try {
		await navigator.share({
			title: payload.toolName,
			text: `${payload.summaryText}\n\n${payload.attributionLine}`,
			url: payload.sourceUrl,
		})
		return { status: 'shared' }
	} catch (err) {
		const name = err instanceof Error ? err.name : ''
		if (name === 'AbortError') {
			return { status: 'cancelled' }
		}
		return {
			status: 'failed',
			reason: err instanceof Error ? err.message : 'share_failed',
		}
	}
}
