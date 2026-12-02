/**
 * Resolve which store CTAs may render for a locale and placement.
 *
 * Unverified, release-hidden, or locale-ineligible stores never appear.
 * Outbound URLs are taken only from the registry — never synthesized.
 */

import { getCatalogApp } from '@/lib/apps/registry'
import type {
	AppPromoPlacement,
	ResolvedAppPromotion,
	VisibleStoreLink,
} from '@/lib/apps/types'

export function resolveAppPromotion (
	appId: string,
	locale: string,
	placement: AppPromoPlacement,
): ResolvedAppPromotion | null {
	const app = getCatalogApp(appId)
	if (!app || !app.releaseVisible) {
		return null
	}
	if (!app.promoteOnLocales.includes(locale)) {
		return null
	}
	if (!app.allowedPlacements.includes(placement)) {
		return null
	}

	const stores: VisibleStoreLink[] = []
	for (const listing of app.stores) {
		if (!listing.verified || !listing.releaseVisible) {
			continue
		}
		if (!listing.url) {
			continue
		}
		if (!listing.eligibleLocales.includes(locale)) {
			continue
		}
		stores.push({
			store: listing.store,
			url: listing.url,
			packageId: listing.packageId,
		})
	}

	if (stores.length === 0) {
		return null
	}

	return {
		appId: app.id,
		locale,
		placement,
		supportedAppLanguages: app.supportedAppLanguages,
		stores,
	}
}

/**
 * True when Google Play is prepared in the registry but must stay hidden.
 * Useful for tests and activation checklists.
 */
export function isGooglePlayPromotionPrepared (appId: string): boolean {
	const app = getCatalogApp(appId)
	if (!app) {
		return false
	}
	return app.stores.some(
		(store) =>
			store.store === 'google_play' &&
			store.packageId !== null &&
			store.verified === false &&
			store.releaseVisible === false,
	)
}
