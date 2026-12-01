/**
 * Human-readable restore-preview labels (Checkpoint #13).
 * Keeps machine preset ids out of user-facing restore copy.
 */

export type RestorePreviewLabelInput = {
	presetId: string
	hasCustomDraft: boolean
	/** Resolved catalog label, or null when unknown. */
	presetLabel: string | null
}

/**
 * Build the pattern line for a restore preview.
 * Prefer translated catalog names; never require callers to show raw ids.
 */
export function formatRestorePatternLabel (
	input: RestorePreviewLabelInput,
): string {
	const label = input.presetLabel?.trim() || null
	if (input.hasCustomDraft) {
		if (label) return `Customized from ${label}`
		return 'Customized schedule'
	}
	if (label) return label
	return input.presetId.replace(/-/g, ' ')
}

/**
 * Decide whether a translation result is a real label (not a missing-key echo).
 */
export function isResolvedPresetLabel (
	presetId: string,
	translated: string,
	presetKey: string,
): boolean {
	if (!translated) return false
	if (translated === presetKey) return false
	if (translated === presetId) return false
	if (translated.startsWith('shift-work/')) return false
	return true
}
