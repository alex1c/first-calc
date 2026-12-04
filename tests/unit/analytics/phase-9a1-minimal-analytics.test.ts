/**
 * Phase 9A.1 — sitewide minimal analytics (Option B) unit coverage.
 * No live calls to counter 48325316.
 */

import { describe, expect, it } from 'vitest'
import {
	ANALYTICS_ALLOWED_HOSTNAMES,
	isAnalyticsDeliveryAllowed,
	isAnalyticsHostnameAllowed,
} from '@/lib/analytics/delivery'
import {
	isBasicAnalyticsAllowed,
	isSitewideMinimalAnalyticsEnabled,
	resolveCollectionPolicy,
	SHIFT_WORK_ADVERTISING_ENABLED,
	SHIFT_WORK_ANALYTICS_ENABLED,
} from '@/lib/analytics/policy'
import {
	getMetrikaDisableFlagName,
	getRestrictedMetrikaBootstrap,
	getYandexMetrikaBootstrap,
	toAnalyticsHitUrl,
	YANDEX_METRIKA_COUNTER_ID,
} from '@/lib/analytics/yandex-metrika'
import { PRIVACY_SYNTHETIC_MARKERS } from '@/lib/shift-work/privacy'

describe('Phase 9A.1 delivery allowlist', () => {
	it('allows only production hostnames', () => {
		expect(ANALYTICS_ALLOWED_HOSTNAMES).toEqual([
			'first-calc.com',
			'www.first-calc.com',
		])
		expect(isAnalyticsHostnameAllowed('first-calc.com')).toBe(true)
		expect(isAnalyticsHostnameAllowed('www.first-calc.com')).toBe(true)
		expect(isAnalyticsHostnameAllowed('localhost')).toBe(false)
		expect(isAnalyticsHostnameAllowed('127.0.0.1')).toBe(false)
		expect(isAnalyticsHostnameAllowed('test.first-calc.com')).toBe(false)
		expect(isAnalyticsHostnameAllowed('')).toBe(false)
	})

	it('SSR delivery helper fails closed without an explicit hostname', () => {
		expect(isAnalyticsDeliveryAllowed()).toBe(false)
	})
})

describe('Phase 9A.1 Option B policy', () => {
	it('keeps production Option B and SW advertising disabled by default', () => {
		expect(isSitewideMinimalAnalyticsEnabled()).toBe(false)
		expect(SHIFT_WORK_ANALYTICS_ENABLED).toBe(false)
		expect(SHIFT_WORK_ADVERTISING_ENABLED).toBe(false)
	})

	it('prior opt-in fallback still fails closed without analytics consent', () => {
		expect(
			resolveCollectionPolicy({
				surface: 'tracked',
				sitewideMinimalAnalyticsEnabled: false,
			}),
		).toMatchObject({
			loadMetrika: false,
			loadAdvertising: false,
			profile: 'none',
			optionB: false,
		})
	})

	it('Option B loads Metrika without prior consent on tracked + SW', () => {
		for (const surface of ['tracked', 'sensitive-tool'] as const) {
			expect(
				resolveCollectionPolicy({
					surface,
					sitewideMinimalAnalyticsEnabled: true,
					analyticsConsentStatus: 'unknown',
				}),
			).toMatchObject({
				loadMetrika: true,
				loadAdvertising: false,
				profile: 'sitewide-minimal',
				optionB: true,
			})
		}
	})

	it('Option B respects explicit analytics refusal', () => {
		expect(
			isBasicAnalyticsAllowed({
				sitewideMinimalAnalyticsEnabled: true,
				analyticsConsentStatus: 'ready',
				analyticsConsentGranted: false,
			}),
		).toBe(false)
		expect(
			resolveCollectionPolicy({
				surface: 'sensitive-tool',
				sitewideMinimalAnalyticsEnabled: true,
				analyticsConsentStatus: 'ready',
				analyticsConsentGranted: false,
			}).loadMetrika,
		).toBe(false)
	})

	it('Option B never implies advertising', () => {
		expect(
			resolveCollectionPolicy({
				surface: 'tracked',
				sitewideMinimalAnalyticsEnabled: true,
				analyticsConsentStatus: 'unknown',
				advertisingConsentGranted: false,
			}).loadAdvertising,
		).toBe(false)
		expect(
			resolveCollectionPolicy({
				surface: 'sensitive-tool',
				sitewideMinimalAnalyticsEnabled: true,
				advertisingConsentGranted: true,
			}).loadAdvertising,
		).toBe(false)
	})

	it('invalid consent fails closed for Option B analytics', () => {
		expect(
			resolveCollectionPolicy({
				surface: 'tracked',
				sitewideMinimalAnalyticsEnabled: true,
				analyticsConsentStatus: 'invalid',
			}).loadMetrika,
		).toBe(false)
	})
})

describe('Phase 9A.1 minimal Metrika bootstrap', () => {
	it('disables webvisor, clickmap, trackLinks, and ecommerce', () => {
		const bootstrap = getYandexMetrikaBootstrap()
		expect(bootstrap).toContain('webvisor: false')
		expect(bootstrap).toContain('clickmap: false')
		expect(bootstrap).toContain('trackLinks: false')
		expect(bootstrap).toContain('ecommerce: false')
		expect(bootstrap).toContain('sendTitle: false')
		expect(bootstrap).toContain('accurateTrackBounce: true')
		expect(bootstrap).toContain('defer: true')
		expect(bootstrap).not.toContain('webvisor: true')
		expect(bootstrap).toContain('first-calc.com')
		expect(bootstrap).toContain(getMetrikaDisableFlagName())
		expect(bootstrap).toContain(String(YANDEX_METRIKA_COUNTER_ID))
		expect(getRestrictedMetrikaBootstrap()).toBe(bootstrap)
	})

	it('strips query and hash from analytics hit URLs', () => {
		expect(
			toAnalyticsHitUrl(
				'https://first-calc.com/shift-work/calendar?cycle=secret#x',
			),
		).toBe('https://first-calc.com/shift-work/calendar')
	})

	it('synthetic privacy markers are not embeddable as hit paths via helper alone', () => {
		for (const marker of PRIVACY_SYNTHETIC_MARKERS) {
			expect(toAnalyticsHitUrl(`https://first-calc.com/${marker}`)).toBe(
				`https://first-calc.com/${marker}`,
			)
		}
	})
})
