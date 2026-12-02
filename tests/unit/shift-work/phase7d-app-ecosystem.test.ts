/**
 * Phase 7D — App ecosystem registry, eligibility, and analytics wiring.
 *
 * International EN / pt-BR / de RuStore promotion is temporarily disabled.
 * Infrastructure, verified listing, and Google Play preparation remain.
 */

import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest'
import {
	SHIFT_CALENDAR_APP,
	SHIFT_CALENDAR_APP_ID,
	getStoreActivationRequirements,
	isGooglePlayPromotionPrepared,
	resolveAppPromotion,
	resolveAppPromoCopy,
} from '@/lib/apps'
import {
	emitProductEvent,
	resetProductEventDedupeForTests,
	setProductEventTransportForTests,
} from '@/lib/analytics/product-events'
import { SHIFT_WORK_ANALYTICS_ENABLED } from '@/lib/analytics/policy'

const RUSTORE_URL =
	'https://www.rustore.ru/catalog/app/com.calculatorplatform.shiftcalendar'
const PACKAGE_ID = 'com.calculatorplatform.shiftcalendar'

describe('Phase 7D app registry', () => {
	it('registers the Shift Calendar app with a stable id', () => {
		expect(SHIFT_CALENDAR_APP.id).toBe(SHIFT_CALENDAR_APP_ID)
		expect(SHIFT_CALENDAR_APP.category).toBe('shift-work')
		expect(SHIFT_CALENDAR_APP.releaseVisible).toBe(true)
		expect(SHIFT_CALENDAR_APP.supportedAppLanguages).toEqual(['ru'])
	})

	it('keeps the verified RuStore listing and package identity', () => {
		const rustore = SHIFT_CALENDAR_APP.stores.find((s) => s.store === 'rustore')
		expect(rustore?.verified).toBe(true)
		expect(rustore?.releaseVisible).toBe(true)
		expect(rustore?.url).toBe(RUSTORE_URL)
		expect(rustore?.packageId).toBe(PACKAGE_ID)
		expect(rustore?.eligibleLocales).toEqual(['ru'])
	})

	it('keeps Google Play prepared but disabled and unverified', () => {
		const play = SHIFT_CALENDAR_APP.stores.find((s) => s.store === 'google_play')
		expect(play?.verified).toBe(false)
		expect(play?.releaseVisible).toBe(false)
		expect(play?.url).toBeNull()
		expect(play?.packageId).toBe(PACKAGE_ID)
		expect(isGooglePlayPromotionPrepared(SHIFT_CALENDAR_APP_ID)).toBe(true)
	})
})

describe('Phase 7D promotion eligibility', () => {
	it('hides RuStore on international EN / pt-BR / de pages', () => {
		for (const locale of ['en', 'pt-BR', 'de'] as const) {
			for (const placement of ['hub', 'tool'] as const) {
				expect(
					resolveAppPromotion(SHIFT_CALENDAR_APP_ID, locale, placement),
				).toBeNull()
			}
		}
	})

	it('allows RuStore resolution for future Russian-language pages', () => {
		const resolved = resolveAppPromotion(SHIFT_CALENDAR_APP_ID, 'ru', 'hub')
		expect(resolved).not.toBeNull()
		expect(resolved!.stores).toHaveLength(1)
		expect(resolved!.stores[0].store).toBe('rustore')
		expect(resolved!.stores[0].url).toBe(RUSTORE_URL)
	})

	it('hides promotion for unsupported placements', () => {
		expect(
			resolveAppPromotion(SHIFT_CALENDAR_APP_ID, 'ru', 'footer'),
		).toBeNull()
		expect(
			resolveAppPromotion(SHIFT_CALENDAR_APP_ID, 'es', 'tool'),
		).toBeNull()
	})

	it('never invents a Google Play URL while unverified', () => {
		const resolved = resolveAppPromotion(SHIFT_CALENDAR_APP_ID, 'en', 'hub')
		expect(resolved).toBeNull()
		const play = SHIFT_CALENDAR_APP.stores.find((s) => s.store === 'google_play')
		expect(play?.url).toBeNull()
	})

	it('keeps verified RuStore URL free of personal schedule markers', () => {
		const rustore = SHIFT_CALENDAR_APP.stores.find((s) => s.store === 'rustore')
		expect(rustore?.url).toBeTruthy()
		expect(rustore!.url!).not.toMatch(/PRIVACY|schedule|override|anchor/i)
		expect(rustore!.url!).not.toContain('?')
		expect(rustore!.url!.startsWith('https://')).toBe(true)
	})

	it('documents Google Play and RuStore activation requirements', () => {
		const requirements = getStoreActivationRequirements(SHIFT_CALENDAR_APP_ID)
		const play = requirements.find((item) => item.store === 'google_play')
		const rustore = requirements.find((item) => item.store === 'rustore')
		expect(play?.ready).toBe(false)
		expect(play?.blockers.join(' ')).toMatch(/not verified|URL|releaseVisible/i)
		expect(rustore?.ready).toBe(true)
		expect(rustore?.blockers.some((b) => /International locales still eligible/i.test(b))).toBe(
			false,
		)
	})
})

describe('Phase 7D localized copy', () => {
	it('provides EN / pt-BR / de copy without claiming unsupported app languages', () => {
		const en = resolveAppPromoCopy('en')
		const pt = resolveAppPromoCopy('pt-BR')
		const de = resolveAppPromoCopy('de')
		expect(en.title.length).toBeGreaterThan(0)
		expect(pt.title.length).toBeGreaterThan(0)
		expect(de.title.length).toBeGreaterThan(0)
		expect(en.availabilityNote.toLowerCase()).toContain('russian')
		expect(pt.availabilityNote.toLowerCase()).toContain('russo')
		expect(de.availabilityNote.toLowerCase()).toContain('russisch')
		expect(en.availabilityNote.toLowerCase()).toContain('google play')
	})
})

describe('Phase 7D analytics wiring', () => {
	beforeEach(() => {
		resetProductEventDedupeForTests()
		setProductEventTransportForTests(null)
	})

	afterEach(() => {
		setProductEventTransportForTests(null)
		resetProductEventDedupeForTests()
	})

	it('keeps Shift Work analytics disabled', () => {
		expect(SHIFT_WORK_ANALYTICS_ENABLED).toBe(false)
	})

	it('validates app_store_link_clicked without calling the vendor when disabled', () => {
		const reachGoal = vi.fn()
		setProductEventTransportForTests({ reachGoal })
		const result = emitProductEvent({
			name: 'app_store_link_clicked',
			params: {
				store: 'rustore',
				locale: 'en',
				placement: 'hub',
			},
		})
		expect(result.ok).toBe(true)
		if (result.ok) {
			expect(result.sent).toBe(false)
		}
		expect(reachGoal).not.toHaveBeenCalled()
	})

	it('rejects invalid store / placement payloads', () => {
		const badStore = emitProductEvent({
			name: 'app_store_link_clicked',
			params: {
				store: 'app_store',
				locale: 'en',
				placement: 'hub',
			},
		})
		expect(badStore.ok).toBe(false)

		const badPlacement = emitProductEvent({
			name: 'app_store_link_clicked',
			params: {
				store: 'rustore',
				locale: 'en',
				placement: 'sidebar',
			},
		})
		expect(badPlacement.ok).toBe(false)
	})
})
