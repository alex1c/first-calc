/**
 * Reusable first-party app promotion types (Phase 7D).
 *
 * Registry-driven store links — no hardcoded URLs in page trees.
 * Visibility is release-controlled and locale-eligible, not geolocated.
 */

export type AppStoreId = 'google_play' | 'rustore' | 'other'

/** Analytics placement enum — keep in sync with product-events PLACEMENTS. */
export type AppPromoPlacement = 'footer' | 'hub' | 'tool' | 'unknown'

export type AppCategoryId = 'shift-work' | 'morse-code' | 'other'

export interface AppStoreListing {
	store: AppStoreId
	/** Public listing confirmed reachable; false keeps the CTA hidden. */
	verified: boolean
	/** Absolute HTTPS store URL. Null when unverified. */
	url: string | null
	/** Package / application id when the store publishes one. */
	packageId: string | null
	/**
	 * Web page locales allowed to show this store CTA.
	 * Explicit registry eligibility — not IP/geolocation.
	 */
	eligibleLocales: readonly string[]
	/** Release gate independent of verification (owner can hide a verified store). */
	releaseVisible: boolean
}

export interface CatalogApp {
	/** Stable application id used across web and future mobile deep links. */
	id: string
	category: AppCategoryId
	/** Related Shift Work / calculator tool ids (analytics + placement filters). */
	relatedToolIds: readonly string[]
	/**
	 * Languages the mobile application UI actually supports.
	 * Do not claim web-locale support unless listed here.
	 */
	supportedAppLanguages: readonly string[]
	/** Web locales that may render any promotion for this app. */
	promoteOnLocales: readonly string[]
	/** Placements allowed for this app. */
	allowedPlacements: readonly AppPromoPlacement[]
	/** Master release gate for the whole app entry. */
	releaseVisible: boolean
	/** Optional public icon path under /public. Null = text-only card. */
	iconPath: string | null
	stores: readonly AppStoreListing[]
}

export interface VisibleStoreLink {
	store: AppStoreId
	url: string
	packageId: string | null
}

export interface ResolvedAppPromotion {
	appId: string
	locale: string
	placement: AppPromoPlacement
	supportedAppLanguages: readonly string[]
	stores: readonly VisibleStoreLink[]
}
