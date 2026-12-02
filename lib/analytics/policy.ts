/**
 * Central advertising and analytics policy (Phase 7B + 7C.1 + 7E.2).
 *
 * Tracked surfaces require first-party consent before optional vendors load.
 * Shift Work master switches stay false — user consent cannot override them.
 *
 * Restricted Metrika flags and consent do not provide complete isolation from
 * same-origin JavaScript access to localStorage.
 */

export type AnalyticsSurface = 'tracked' | 'sensitive-tool' | 'disabled'

export type MetrikaProfileName = 'tracked-default' | 'shift-work-restricted' | 'none'

/**
 * Advertising modes:
 * - existing-autoplacement — tracked-root YAN Autoplacement after ads consent
 * - controlled-manual-blocks — prepared Shift Work fallback (not activated)
 * - none — no advertising tags
 */
export type AdvertisingMode =
	| 'existing-autoplacement'
	| 'controlled-manual-blocks'
	| 'none'

export interface CollectionPolicyInput {
	surface: AnalyticsSurface
	/** Explicit consent for analytics vendors (global Consent Manager). */
	analyticsConsentGranted?: boolean
	/** Explicit consent for advertising vendors. */
	advertisingConsentGranted?: boolean
	/**
	 * @deprecated Prefer analyticsConsentGranted / advertisingConsentGranted.
	 * Treated as granting both optional categories when true.
	 */
	consentGranted?: boolean
	/**
	 * Future freemium hook. No subscription lookup exists yet.
	 * When true, advertising is off. Callers must pass false until billing exists.
	 */
	adFree?: boolean
}

export interface CollectionPolicy {
	loadMetrika: boolean
	loadAdvertising: boolean
	/** True when either optional vendor script may load. */
	loadVendorScript: boolean
	profile: MetrikaProfileName
	advertising: AdvertisingMode
}

/**
 * Master switch for Shift Work vendor analytics.
 * Remains false until owner activation after the Yandex support review.
 * User consent cannot override this flag.
 */
export const SHIFT_WORK_ANALYTICS_ENABLED = false

/**
 * Master switch for Shift Work advertising.
 * Remains false. Safe Autoplacement on interactive tools is still a hypothesis.
 * User consent cannot override this flag.
 */
export const SHIFT_WORK_ADVERTISING_ENABLED = false

function resolveConsentFlags (input: CollectionPolicyInput): {
	analytics: boolean
	advertising: boolean
} {
	if (input.consentGranted === true) {
		return { analytics: true, advertising: true }
	}
	return {
		analytics: input.analyticsConsentGranted === true,
		advertising: input.advertisingConsentGranted === true,
	}
}

/**
 * Resolve whether a surface may load Metrika or advertising.
 * Tracked pages require consent. Sensitive tools stay unloaded while
 * Shift Work activation flags remain false.
 */
export function resolveCollectionPolicy (
	input: CollectionPolicyInput,
): CollectionPolicy {
	const adFree = input.adFree === true
	const consent = resolveConsentFlags(input)

	if (input.surface === 'disabled') {
		return {
			loadMetrika: false,
			loadAdvertising: false,
			loadVendorScript: false,
			profile: 'none',
			advertising: 'none',
		}
	}

	if (input.surface === 'tracked') {
		const loadMetrika = consent.analytics
		const loadAdvertising = consent.advertising && !adFree
		return {
			loadMetrika,
			loadAdvertising,
			loadVendorScript: loadMetrika || loadAdvertising,
			profile: loadMetrika ? 'tracked-default' : 'none',
			advertising: loadAdvertising ? 'existing-autoplacement' : 'none',
		}
	}

	// Sensitive interactive tools (Shift Work privacy root).
	const analyticsOn =
		SHIFT_WORK_ANALYTICS_ENABLED && consent.analytics && !adFree
	const advertisingOn =
		SHIFT_WORK_ADVERTISING_ENABLED && consent.advertising && !adFree

	return {
		loadMetrika: analyticsOn,
		loadAdvertising: advertisingOn,
		loadVendorScript: analyticsOn || advertisingOn,
		profile: analyticsOn ? 'shift-work-restricted' : 'none',
		advertising: advertisingOn ? 'controlled-manual-blocks' : 'none',
	}
}
