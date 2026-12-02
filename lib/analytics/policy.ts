/**
 * Central advertising and analytics policy (Phase 7B + 7C.1).
 *
 * Shift Work collection and advertising stay off until owner activation after
 * the Yandex support review, consent, and matching privacy disclosures.
 * A future ad-free subscriber can pass `adFree: true` without billing code.
 *
 * Restricted Metrika flags and disableGrab-style vendor options do not provide
 * complete isolation from same-origin JavaScript access to localStorage.
 */

export type AnalyticsSurface = 'tracked' | 'sensitive-tool' | 'disabled'

export type MetrikaProfileName = 'tracked-default' | 'shift-work-restricted' | 'none'

/**
 * Advertising modes:
 * - existing-autoplacement — current tracked-root YAN Autoplacement page tag
 * - controlled-manual-blocks — prepared Shift Work fallback (not activated)
 * - none — no advertising tags
 */
export type AdvertisingMode =
	| 'existing-autoplacement'
	| 'controlled-manual-blocks'
	| 'none'

export interface CollectionPolicyInput {
	surface: AnalyticsSurface
	/** Explicit consent for vendor tags. Ignored while Shift Work switches are off. */
	consentGranted?: boolean
	/**
	 * Future freemium hook. No subscription lookup exists yet.
	 * When true, advertising is off. Callers must pass false until billing exists.
	 */
	adFree?: boolean
}

export interface CollectionPolicy {
	loadVendorScript: boolean
	profile: MetrikaProfileName
	advertising: AdvertisingMode
}

/**
 * Master switch for Shift Work vendor analytics.
 * Remains false until owner activation after the Yandex support review.
 */
export const SHIFT_WORK_ANALYTICS_ENABLED = false

/**
 * Master switch for Shift Work advertising.
 * Remains false. Safe Autoplacement on interactive tools is still a hypothesis.
 * Controlled manual blocks are the documented fallback — not mounted yet.
 */
export const SHIFT_WORK_ADVERTISING_ENABLED = false

/**
 * Resolve whether a surface may load Metrika or advertising.
 * Tracked pages keep today's vendor tags. Sensitive tools stay unloaded.
 */
export function resolveCollectionPolicy (
	input: CollectionPolicyInput,
): CollectionPolicy {
	const adFree = input.adFree === true
	const consentGranted = input.consentGranted === true

	if (input.surface === 'disabled') {
		return {
			loadVendorScript: false,
			profile: 'none',
			advertising: 'none',
		}
	}

	if (input.surface === 'tracked') {
		return {
			loadVendorScript: true,
			profile: 'tracked-default',
			advertising: adFree ? 'none' : 'existing-autoplacement',
		}
	}

	// Sensitive interactive tools (Shift Work privacy root).
	const analyticsOn =
		SHIFT_WORK_ANALYTICS_ENABLED && consentGranted && !adFree
	const advertisingOn =
		SHIFT_WORK_ADVERTISING_ENABLED && consentGranted && !adFree

	return {
		loadVendorScript: analyticsOn || advertisingOn,
		profile: analyticsOn ? 'shift-work-restricted' : 'none',
		/*
		 * Prefer controlled manual blocks if advertising is ever enabled on
		 * sensitive tools before Autoplacement safety is verified. Do not
		 * select existing-autoplacement here while the hypothesis is open.
		 */
		advertising: advertisingOn ? 'controlled-manual-blocks' : 'none',
	}
}
