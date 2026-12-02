/**
 * Central advertising and analytics policy (Phase 7B).
 *
 * Shift Work collection stays off until the restricted Metrika profile,
 * consent, and residual same-origin risks are accepted. A future ad-free
 * subscriber can pass `adFree: true` without any billing integration here.
 *
 * Restricted init flags do not provide complete isolation from same-origin
 * JavaScript. They only describe what this page asks the vendor to collect.
 */

export type AnalyticsSurface = 'tracked' | 'sensitive-tool' | 'disabled'

export type MetrikaProfileName = 'tracked-default' | 'shift-work-restricted' | 'none'

export type AdvertisingMode = 'existing-autoplacement' | 'none'

export interface CollectionPolicyInput {
	surface: AnalyticsSurface
	/** Explicit consent for vendor tags. Ignored while Shift Work collection is off. */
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
 * Resolve whether a surface may load Metrika or advertising.
 * Tracked pages keep today's vendor tags. Sensitive tools stay unloaded.
 */
export function resolveCollectionPolicy (
	input: CollectionPolicyInput,
): CollectionPolicy {
	const adFree = input.adFree === true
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
	const allowed =
		SHIFT_WORK_ANALYTICS_ENABLED &&
		input.consentGranted === true &&
		!adFree
	if (!allowed) {
		return {
			loadVendorScript: false,
			profile: 'none',
			advertising: 'none',
		}
	}
	return {
		loadVendorScript: true,
		profile: 'shift-work-restricted',
		advertising: 'none',
	}
}
