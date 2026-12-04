/**
 * Phase 7B — privacy-aware Metrika policy and allowlisted events.
 * Vendor calls are mocked. Nothing here contacts production Metrika.
 * Phase 7E.2: tracked surfaces require explicit consent (fail closed).
 */

import { describe, expect, it } from 'vitest'
import {
	getRestrictedMetrikaBootstrap,
	getYandexMetrikaBootstrap,
	toRestrictedHitUrl,
} from '@/lib/analytics/yandex-metrika'
import {
	SHIFT_WORK_ANALYTICS_ENABLED,
	resolveCollectionPolicy,
} from '@/lib/analytics/policy'
import {
	emitProductEvent,
	emitShareReferralFromSearch,
	normalizePresetIdForAnalytics,
	resetProductEventDedupeForTests,
	sanitizeProductEvent,
	setProductEventTransportForTests,
} from '@/lib/analytics/product-events'
import { PRIVACY_SYNTHETIC_MARKERS } from '@/lib/shift-work/privacy'

describe('Phase 7B collection policy', () => {
	it('keeps Shift Work analytics disabled', () => {
		expect(SHIFT_WORK_ANALYTICS_ENABLED).toBe(false)
	})

	it('does not load a vendor script on sensitive tools by default', () => {
		expect(
			resolveCollectionPolicy({
				surface: 'sensitive-tool',
				consentGranted: true,
				sitewideMinimalAnalyticsEnabled: false,
			}),
		).toEqual({
			loadMetrika: false,
			loadAdvertising: false,
			loadVendorScript: false,
			profile: 'none',
			advertising: 'none',
			optionB: false,
		})
	})

	it('fails closed on tracked pages without consent', () => {
		expect(
			resolveCollectionPolicy({
				surface: 'tracked',
				sitewideMinimalAnalyticsEnabled: false,
			}),
		).toEqual({
			loadMetrika: false,
			loadAdvertising: false,
			loadVendorScript: false,
			profile: 'none',
			advertising: 'none',
			optionB: false,
		})
	})

	it('loads Metrika only after analytics consent on tracked pages', () => {
		expect(
			resolveCollectionPolicy({
				surface: 'tracked',
				analyticsConsentGranted: true,
				analyticsConsentStatus: 'ready',
				sitewideMinimalAnalyticsEnabled: false,
			}),
		).toMatchObject({
			loadMetrika: true,
			loadAdvertising: false,
			loadVendorScript: true,
			profile: 'sitewide-minimal',
			advertising: 'none',
		})
	})

	it('loads advertising only after advertising consent on tracked pages', () => {
		expect(
			resolveCollectionPolicy({
				surface: 'tracked',
				advertisingConsentGranted: true,
			}),
		).toMatchObject({
			loadMetrika: false,
			loadAdvertising: true,
			advertising: 'existing-autoplacement',
		})
	})

	it('can turn ads off for a future subscriber while keeping analytics', () => {
		expect(
			resolveCollectionPolicy({
				surface: 'tracked',
				analyticsConsentGranted: true,
				advertisingConsentGranted: true,
				adFree: true,
			}),
		).toMatchObject({
			loadMetrika: true,
			loadAdvertising: false,
			loadVendorScript: true,
			advertising: 'none',
		})
	})

	it('disabled mode loads nothing', () => {
		expect(
			resolveCollectionPolicy({
				surface: 'disabled',
				sitewideMinimalAnalyticsEnabled: false,
			}),
		).toEqual({
			loadMetrika: false,
			loadAdvertising: false,
			loadVendorScript: false,
			profile: 'none',
			advertising: 'none',
			optionB: false,
		})
	})
})

describe('Phase 7B restricted Metrika profile', () => {
	it('uses the sitewide minimal bootstrap for tracked pages', () => {
		const bootstrap = getYandexMetrikaBootstrap()
		expect(bootstrap).toContain('webvisor: false')
		expect(bootstrap).toContain('clickmap: false')
		expect(bootstrap).toContain('trackLinks: false')
	})

	it('disables replay, click map, link tracking, and titles', () => {
		const bootstrap = getRestrictedMetrikaBootstrap()
		expect(bootstrap).toContain('webvisor: false')
		expect(bootstrap).toContain('clickmap: false')
		expect(bootstrap).toContain('trackLinks: false')
		expect(bootstrap).toContain('accurateTrackBounce: true')
		expect(bootstrap).toContain('sendTitle: false')
		expect(bootstrap).toContain('location.origin + location.pathname')
		expect(bootstrap).not.toContain('webvisor: true')
		expect(bootstrap).toContain('document.referrer')
	})

	it('strips query strings from restricted hit URLs', () => {
		expect(
			toRestrictedHitUrl(
				'https://first-calc.com/shift-work/calendar?cycle=secret',
			),
		).toBe('https://first-calc.com/shift-work/calendar')
	})
})

describe('Phase 7B product events', () => {
	it('rejects sensitive markers and unknown parameters', () => {
		for (const marker of PRIVACY_SYNTHETIC_MARKERS) {
			expect(
				sanitizeProductEvent({
					name: 'tool_opened',
					params: { tool_id: 'calendar', locale: marker },
				}).ok,
			).toBe(false)
		}
		expect(
			sanitizeProductEvent({
				name: 'tool_opened',
				params: {
					tool_id: 'calendar',
					locale: 'en',
					schedule: '{"cycle":["D"]}',
				},
			}).ok,
		).toBe(false)
	})

	it('normalizes 24-on-48-off to catalog preset 24-48', () => {
		expect(normalizePresetIdForAnalytics('24-on-48-off')).toBe('24-48')
		expect(normalizePresetIdForAnalytics('24-48')).toBe('24-48')
		expect(normalizePresetIdForAnalytics('unknown-preset')).toBeNull()
	})

	it('accepts export_handoff for unverified print completion', () => {
		expect(
			sanitizeProductEvent({
				name: 'export_handoff',
				params: { tool_id: 'calendar', export_format: 'print' },
			}).ok,
		).toBe(true)
	})

	it('does not call the vendor transport while collection is disabled', () => {
		resetProductEventDedupeForTests()
		const calls: string[] = []
		setProductEventTransportForTests({
			reachGoal (name) {
				calls.push(name)
			},
		})
		const result = emitProductEvent({
			name: 'export_completed',
			params: { tool_id: 'calendar', export_format: 'pdf', ok: 'true' },
		})
		expect(result.ok).toBe(true)
		if (result.ok) expect(result.sent).toBe(false)
		expect(calls).toEqual([])
		setProductEventTransportForTests(null)
	})

	it('drops duplicate events from rerenders', () => {
		resetProductEventDedupeForTests()
		const first = emitProductEvent({
			name: 'tool_opened',
			params: { tool_id: 'calendar', locale: 'en' },
			dedupeKey: 'open-test',
		})
		const second = emitProductEvent({
			name: 'tool_opened',
			params: { tool_id: 'calendar', locale: 'en' },
			dedupeKey: 'open-test',
		})
		expect(first.ok).toBe(true)
		expect(second).toEqual({ ok: false, reason: 'duplicate' })
	})

	it('does not emit a referral for an unknown query token', () => {
		resetProductEventDedupeForTests()
		expect(
			emitShareReferralFromSearch(
				'?ref=not-a-campaign&cycle=2-2',
				'en',
				'calendar',
			).ok,
		).toBe(false)
	})

	it('survives a throwing transport without escaping the helper', () => {
		resetProductEventDedupeForTests()
		setProductEventTransportForTests({
			reachGoal () {
				throw new Error('vendor down')
			},
		})
		expect(() =>
			emitProductEvent(
				{
					name: 'share_clicked',
					params: { tool_id: 'calendar', share_kind: 'public_tool' },
					dedupeKey: 'throw-test',
				},
				{ forceTransport: true },
			),
		).not.toThrow()
		setProductEventTransportForTests(null)
	})
})
