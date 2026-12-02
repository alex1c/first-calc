/**
 * First-party mobile app registry (Phase 7D).
 *
 * Only verified, release-visible store listings may surface in UI.
 * Google Play stays prepared but hidden until a public listing exists.
 *
 * Activation requirements (owner-gated):
 * - Google Play: set verified=true, releaseVisible=true, and a live public
 *   store URL after the listing is confirmed reachable.
 * - RuStore on Russian-language web pages: keep eligibleLocales including
 *   `ru` once Shift Work ships a Russian locale surface.
 * - International EN / pt-BR / de: RuStore promotion is temporarily disabled
 *   (eligibleLocales excludes those locales). Do not remove infrastructure.
 */

import type { CatalogApp } from '@/lib/apps/types'

/**
 * RuStore listing verified 2026-12-02:
 * https://www.rustore.ru/catalog/app/com.calculatorplatform.shiftcalendar
 * Package identity matches the catalog path segment.
 * Google Play for the same package returned HTTP 404 — promotion stays off.
 */
export const SHIFT_CALENDAR_APP_ID = 'shift-calendar' as const

export const SHIFT_CALENDAR_APP: CatalogApp = {
	id: SHIFT_CALENDAR_APP_ID,
	category: 'shift-work',
	relatedToolIds: [
		'calendar',
		'calendar-2027',
		'firefighter-calendar',
		'nurse-calendar',
		'fifo-calendar',
		'days-off-together',
		'pattern',
	],
	// Listing and in-app copy observed as Russian; do not claim EN/pt-BR/de UI.
	supportedAppLanguages: ['ru'],
	/*
	 * Web locales that may eventually show promotion.
	 * Current EN / pt-BR / de pages keep AppPromoCard mounts, but RuStore
	 * store eligibility excludes them until owner re-enables or Play ships.
	 */
	promoteOnLocales: ['en', 'pt-BR', 'de', 'ru'],
	allowedPlacements: ['hub', 'tool'],
	releaseVisible: true,
	iconPath: null,
	stores: [
		{
			store: 'rustore',
			verified: true,
			url: 'https://www.rustore.ru/catalog/app/com.calculatorplatform.shiftcalendar',
			packageId: 'com.calculatorplatform.shiftcalendar',
			/*
			 * Temporarily disabled on international EN / pt-BR / de.
			 * Prepared for future Russian-language Shift Work pages (`ru`).
			 * Listing remains verified; infrastructure is preserved.
			 */
			eligibleLocales: ['ru'],
			releaseVisible: true,
		},
		{
			store: 'google_play',
			verified: false,
			url: null,
			packageId: 'com.calculatorplatform.shiftcalendar',
			eligibleLocales: ['en', 'pt-BR', 'de'],
			releaseVisible: false,
		},
	],
}

const APP_REGISTRY: readonly CatalogApp[] = [SHIFT_CALENDAR_APP]

export function listCatalogApps (): readonly CatalogApp[] {
	return APP_REGISTRY
}

export function getCatalogApp (appId: string): CatalogApp | null {
	return APP_REGISTRY.find((app) => app.id === appId) ?? null
}

export function requireCatalogApp (appId: string): CatalogApp {
	const app = getCatalogApp(appId)
	if (!app) {
		throw new Error(`Unknown catalog app: ${appId}`)
	}
	return app
}
