/**
 * Central advertising and analytics policy (Phase 7B + 7C.1 + 7E.2 + 9A.1).
 *
 * Option B (sitewide minimal Metrika): when explicitly enabled, basic
 * pageview analytics may load without prior analytics consent, but must
 * still honor explicit analytics refusals and production host allowlisting.
 * Advertising remains prior opt-in and is independent of Option B.
 *
 * Restricted / minimal init flags do not isolate same-origin storage from
 * third-party JavaScript once a vendor script is loaded.
 */

export type AnalyticsSurface = 'tracked' | 'sensitive-tool' | 'disabled'

export type MetrikaProfileName = 'sitewide-minimal' | 'none'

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

export type AnalyticsConsentStatus = 'unknown' | 'invalid' | 'ready'

export interface CollectionPolicyInput {
	surface: AnalyticsSurface
	/** Explicit consent for analytics vendors (global Consent Manager). */
	analyticsConsentGranted?: boolean
	/** Explicit consent for advertising vendors. */
	advertisingConsentGranted?: boolean
	/**
	 * Consent record status. Required for Option B refusal handling:
	 * only a ready + analytics=false record is an explicit opt-out.
	 */
	analyticsConsentStatus?: AnalyticsConsentStatus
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
	/**
	 * Test / resolver override for Option B. Defaults to
	 * {@link isSitewideMinimalAnalyticsEnabled}.
	 */
	sitewideMinimalAnalyticsEnabled?: boolean
}

export interface CollectionPolicy {
	loadMetrika: boolean
	loadAdvertising: boolean
	/** True when either optional vendor script may load. */
	loadVendorScript: boolean
	profile: MetrikaProfileName
	advertising: AdvertisingMode
	/** True when Option B sitewide minimal analytics is active for this resolve. */
	optionB: boolean
}

/**
 * Legacy Shift Work-only analytics switch (Scenario B era).
 * Remains false. Sitewide Option B is the approved activation path.
 */
export const SHIFT_WORK_ANALYTICS_ENABLED = false

/**
 * Master switch for Shift Work advertising.
 * Remains false. Safe Autoplacement on interactive tools is still a hypothesis.
 * User consent cannot override this flag. Analytics changes must not flip this.
 */
export const SHIFT_WORK_ADVERTISING_ENABLED = false

declare global {
	interface Window {
		/**
		 * Test-only Option B enablement for Playwright. Never set in production.
		 */
		__FIRST_CALC_OPTION_B_TEST__?: boolean
	}
}

/**
 * Option B — sitewide minimal Yandex Metrika.
 *
 * Production activation stays disabled until a separate owner release gate
 * sets NEXT_PUBLIC_SITEWIDE_MINIMAL_ANALYTICS=1 (or flips this default).
 * Missing / unknown env values fail closed (prior opt-in fallback).
 * Playwright may set window.__FIRST_CALC_OPTION_B_TEST__ for local verification.
 */
export function isSitewideMinimalAnalyticsEnabled (): boolean {
	if (
		typeof window !== 'undefined' &&
		window.__FIRST_CALC_OPTION_B_TEST__ === true
	) {
		return true
	}
	return process.env.NEXT_PUBLIC_SITEWIDE_MINIMAL_ANALYTICS === '1'
}

export type BasicAnalyticsConsentInput = Pick<
	CollectionPolicyInput,
	| 'analyticsConsentGranted'
	| 'analyticsConsentStatus'
	| 'consentGranted'
	| 'sitewideMinimalAnalyticsEnabled'
>

function resolveConsentFlags (input: BasicAnalyticsConsentInput & {
	advertisingConsentGranted?: boolean
}): {
	analytics: boolean
	advertising: boolean
	status: AnalyticsConsentStatus
} {
	if (input.consentGranted === true) {
		return { analytics: true, advertising: true, status: 'ready' }
	}
	return {
		analytics: input.analyticsConsentGranted === true,
		advertising: input.advertisingConsentGranted === true,
		status: input.analyticsConsentStatus ?? 'unknown',
	}
}

/**
 * Whether basic Metrika may load under the active analytics policy.
 * Option B: allow unless the visitor has an explicit ready refusal (or invalid).
 * Prior opt-in: allow only after analytics consent grant.
 */
export function isBasicAnalyticsAllowed (
	input: BasicAnalyticsConsentInput,
): boolean {
	const optionB =
		input.sitewideMinimalAnalyticsEnabled ??
		isSitewideMinimalAnalyticsEnabled()
	const flags = resolveConsentFlags(input)

	if (optionB) {
		if (flags.status === 'invalid') return false
		if (flags.status === 'ready' && flags.analytics === false) return false
		return true
	}

	return flags.analytics === true
}

/**
 * Resolve whether a surface may load Metrika or advertising.
 * Advertising is never implied by Option B.
 */
export function resolveCollectionPolicy (
	input: CollectionPolicyInput,
): CollectionPolicy {
	const adFree = input.adFree === true
	const optionB =
		input.sitewideMinimalAnalyticsEnabled ??
		isSitewideMinimalAnalyticsEnabled()
	const consent = resolveConsentFlags(input)

	if (input.surface === 'disabled') {
		return {
			loadMetrika: false,
			loadAdvertising: false,
			loadVendorScript: false,
			profile: 'none',
			advertising: 'none',
			optionB,
		}
	}

	const loadMetrika = isBasicAnalyticsAllowed(input)
	const loadAdvertising =
		input.surface === 'tracked'
			? consent.advertising && !adFree
			: SHIFT_WORK_ADVERTISING_ENABLED && consent.advertising && !adFree

	/*
	 * Sensitive tools: Option B enables minimal Metrika; the legacy
	 * SHIFT_WORK_ANALYTICS_ENABLED switch stays false and is not used when
	 * Option B is on. When Option B is off, SW Metrika stays off.
	 */
	if (input.surface === 'sensitive-tool' && !optionB) {
		const legacyOn =
			SHIFT_WORK_ANALYTICS_ENABLED && consent.analytics && !adFree
		return {
			loadMetrika: legacyOn,
			loadAdvertising,
			loadVendorScript: legacyOn || loadAdvertising,
			profile: legacyOn ? 'sitewide-minimal' : 'none',
			advertising: loadAdvertising ? 'controlled-manual-blocks' : 'none',
			optionB,
		}
	}

	return {
		loadMetrika,
		loadAdvertising,
		loadVendorScript: loadMetrika || loadAdvertising,
		profile: loadMetrika ? 'sitewide-minimal' : 'none',
		advertising:
			input.surface === 'tracked'
				? loadAdvertising
					? 'existing-autoplacement'
					: 'none'
				: loadAdvertising
					? 'controlled-manual-blocks'
					: 'none',
		optionB,
	}
}
