/**
 * Phase 7C.1 — advertising readiness policy (not activated).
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
			}),
		).toEqual({
			loadVendorScript: false,
			profile: 'none',
			advertising: 'none',
		})
	})

	it('preserves tracked Autoplacement and honors future adFree', () => {
		expect(
			resolveCollectionPolicy({ surface: 'tracked' }),
		).toMatchObject({
			loadVendorScript: true,
			profile: 'tracked-default',
			advertising: 'existing-autoplacement',
		})
		expect(
			resolveCollectionPolicy({ surface: 'tracked', adFree: true }),
		).toMatchObject({
			loadVendorScript: true,
			advertising: 'none',
		})
	})

	it('keeps disabled surfaces fully quiet', () => {
		expect(resolveCollectionPolicy({ surface: 'disabled' })).toEqual({
			loadVendorScript: false,
			profile: 'none',
			advertising: 'none',
		})
	})
})
