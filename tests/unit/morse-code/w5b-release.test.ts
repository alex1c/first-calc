/**
 * Phase W5B Morse release gates: RuStore promotion, sitemap set, IndexNow prep.
 * IndexNow submission stays unauthorized until a separate owner GO.
 */

import { describe, expect, it } from 'vitest'
import {
	MORSE_TRAINER_APP,
	MORSE_TRAINER_APP_ID,
	isGooglePlayPromotionPrepared,
	resolveAppPromotion,
} from '@/lib/apps'
import {
	assertApprovedMorseIndexNowSet,
	buildMorseIndexNowPayload,
	listApprovedMorseCanonicalUrls,
	MORSE_INDEXNOW_REQUIREMENTS,
} from '@/lib/morse-code/seo'
import { MORSE_UI_LOCALES } from '@/lib/morse-code/paths'
import enUi from '@/locales/en/morse-code/ui.json'
import ruUi from '@/locales/ru/morse-code/ui.json'

const RUSTORE_URL =
	'https://www.rustore.ru/catalog/app/com.calculatorplatform.morsecodetrainer'

describe('Morse W5B release', () => {
	it('promotes only the verified RuStore listing on shipped Morse locales', () => {
		expect(MORSE_TRAINER_APP.id).toBe(MORSE_TRAINER_APP_ID)
		expect(isGooglePlayPromotionPrepared(MORSE_TRAINER_APP_ID)).toBe(true)

		const rustore = MORSE_TRAINER_APP.stores.find(
			(store) => store.store === 'rustore',
		)
		expect(rustore?.verified).toBe(true)
		expect(rustore?.url).toBe(RUSTORE_URL)
		expect(rustore?.url).not.toContain('?')

		for (const locale of MORSE_UI_LOCALES) {
			const resolved = resolveAppPromotion(
				MORSE_TRAINER_APP_ID,
				locale,
				'hub',
			)
			expect(resolved?.stores).toHaveLength(1)
			expect(resolved?.stores[0]?.store).toBe('rustore')
			expect(resolved?.stores[0]?.url).toBe(RUSTORE_URL)
		}

		expect(
			resolveAppPromotion(MORSE_TRAINER_APP_ID, 'hi', 'hub'),
		).toBeNull()
	})

	it('keeps genuine localized promo copy without English fallback', () => {
		expect(enUi.promo.title).not.toBe(ruUi.promo.title)
		expect(ruUi.promo.openRustore).toMatch(/RuStore/)
		expect(enUi.promo.availabilityNote).toMatch(/Google Play/)
	})

	it('prepares exactly 80 IndexNow URLs for the released Morse set', () => {
		const urls = listApprovedMorseCanonicalUrls()
		assertApprovedMorseIndexNowSet(urls)
		expect(urls).toHaveLength(80)
		expect(urls.some((url) => url.includes('/trainer'))).toBe(true)
		expect(urls.some((url) => url.includes('/practice'))).toBe(true)
		expect(urls.some((url) => url.includes('/koch-trainer'))).toBe(true)
		expect(urls.some((url) => url.includes('/farnsworth-trainer'))).toBe(
			true,
		)
		expect(urls[0]).toMatch(/^https:\/\/first-calc\.com\//)
		expect(urls.some((url) => url.includes('/hi/'))).toBe(false)
		expect(urls.some((url) => url.includes('?') || url.includes('#'))).toBe(
			false,
		)

		const payload = buildMorseIndexNowPayload()
		expect(payload.urlList).toEqual(urls)
		expect(payload.host).toBe('first-calc.com')
		expect(MORSE_INDEXNOW_REQUIREMENTS.productionIntegrationAuthorized).toBe(
			true,
		)
	})
})
