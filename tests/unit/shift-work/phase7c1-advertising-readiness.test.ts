/**
 * Phase 7C.1 — advertising readiness policy (not activated).
 * Phase 7E.2: tracked Autoplacement requires advertising consent.
 */

import { describe, expect, it } from 'vitest'
import {
	SHIFT_WORK_ADVERTISING_ENABLED,
	SHIFT_WORK_ANALYTICS_ENABLED,
	resolveCollectionPolicy,
} from '@/lib/analytics/policy'

describe('Phase 7C.1 advertising readiness', () => {
	it('keeps Shift Work advertising and analytics disabled', () => {
		expect(SHIFT_WORK_ADVERTISING_ENABLED).toBe(false)
		expect(SHIFT_WORK_ANALYTICS_ENABLED).toBe(false)
	})

	it('loads no vendor tags on sensitive tools even with consent', () => {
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

	it('preserves tracked Autoplacement only after advertising consent', () => {
		expect(
			resolveCollectionPolicy({
				surface: 'tracked',
				advertisingConsentGranted: true,
			}),
		).toMatchObject({
			loadAdvertising: true,
			loadVendorScript: true,
			advertising: 'existing-autoplacement',
		})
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

	it('keeps disabled surfaces fully quiet', () => {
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
