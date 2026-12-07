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

/**
 * RuStore listing verified 2026-12-07:
 * https://www.rustore.ru/catalog/app/com.calculatorplatform.morsecodetrainer
 * Google Play for the same package returned HTTP 404 — promotion stays off.
 */
export const MORSE_TRAINER_APP_ID = 'morse-trainer' as const

const MORSE_PROMOTE_LOCALES = [
	'en',
	'ru',
	'de',
	'es',
	'fr',
	'pt-BR',
	'it',
	'pl',
	'tr',
	'id',
] as const

export const MORSE_TRAINER_APP: CatalogApp = {
	id: MORSE_TRAINER_APP_ID,
	category: 'morse-code',
	relatedToolIds: ['hub', 'translator', 'alphabet', 'audio-generator'],
	// Store listing copy is Russian; do not claim other in-app UI languages.
	supportedAppLanguages: ['ru'],
	promoteOnLocales: MORSE_PROMOTE_LOCALES,
	allowedPlacements: ['hub', 'tool'],
	releaseVisible: true,
	iconPath: null,
	stores: [
		{
			store: 'rustore',
			verified: true,
			url: 'https://www.rustore.ru/catalog/app/com.calculatorplatform.morsecodetrainer',
			packageId: 'com.calculatorplatform.morsecodetrainer',
			eligibleLocales: MORSE_PROMOTE_LOCALES,
			releaseVisible: true,
		},
		{
			store: 'google_play',
			verified: false,
			url: null,
			packageId: 'com.calculatorplatform.morsecodetrainer',
			eligibleLocales: MORSE_PROMOTE_LOCALES,
			releaseVisible: false,
		},
	],
}

const APP_REGISTRY: readonly CatalogApp[] = [
	SHIFT_CALENDAR_APP,
	MORSE_TRAINER_APP,
]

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
