/**
 * Documented activation gates for store promotion (Phase 7D finalize).
 *
 * These helpers describe readiness — they do not flip release flags.
 */

import { getCatalogApp } from '@/lib/apps/registry'
import type { AppStoreId } from '@/lib/apps/types'

export interface StoreActivationRequirement {
	store: AppStoreId
	ready: boolean
	blockers: readonly string[]
}

/**
 * Checklist before enabling Google Play or RuStore promotion in UI.
 */
export function getStoreActivationRequirements (
	appId: string,
): readonly StoreActivationRequirement[] {
	const app = getCatalogApp(appId)
	if (!app) {
		return []
	}

	return app.stores.map((listing) => {
		const blockers: string[] = []
		if (!listing.verified) {
			blockers.push('Public store listing is not verified')
		}
		if (!listing.url) {
			blockers.push('Verified absolute store URL is missing')
		}
		if (!listing.releaseVisible) {
			blockers.push('releaseVisible is false')
		}
		if (listing.eligibleLocales.length === 0) {
			blockers.push('No eligibleLocales configured')
		}
		if (listing.store === 'rustore') {
			if (!listing.eligibleLocales.includes('ru')) {
				blockers.push(
					'RuStore is not eligible for Russian-language pages',
				)
			}
			const international = ['en', 'pt-BR', 'de'].filter((locale) =>
				listing.eligibleLocales.includes(locale),
			)
			if (international.length > 0) {
				blockers.push(
					`International locales still eligible for RuStore: ${international.join(', ')} — confirm owner intent`,
				)
			} else {
				// Not a blocker — documents current temporary disable.
			}
		}
		if (listing.store === 'google_play' && listing.verified && listing.url) {
			// Ready path once flags flip.
		}

		const ready =
			listing.verified &&
			Boolean(listing.url) &&
			listing.releaseVisible &&
			listing.eligibleLocales.length > 0

		return {
			store: listing.store,
			ready,
			blockers,
		}
	})
}
