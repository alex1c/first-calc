/**
 * Phase W5C: Morse reuses sitewide Option B and tracked advertising gates.
 */

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { resolveCollectionPolicy } from '@/lib/analytics/policy'
import { getYandexMetrikaBootstrap } from '@/lib/analytics/yandex-metrika'
import { MORSE_INDEXNOW_REQUIREMENTS } from '@/lib/morse-code/seo'

describe('Morse W5C platform defaults', () => {
	it('mounts the existing tracked vendor gate on the Morse root', () => {
		const layout = readFileSync(
			join(process.cwd(), 'app', '(morse)', 'layout.tsx'),
			'utf8',
		)
		expect(layout).toContain('TrackedVendorGate')
		expect(layout).not.toContain('data-analytics-policy="disabled"')
		expect(layout).not.toContain('first-calc-tracking')
	})

	it('keeps Webvisor and click maps off in the shared Metrika bootstrap', () => {
		const bootstrap = getYandexMetrikaBootstrap()
		expect(bootstrap).toContain('webvisor: false')
		expect(bootstrap).toContain('clickmap: false')
		expect(bootstrap).toContain('sendTitle: false')
	})

	it('loads advertising only after advertising consent on the tracked surface', () => {
		expect(
			resolveCollectionPolicy({
				surface: 'tracked',
				analyticsConsentGranted: false,
				advertisingConsentGranted: false,
				analyticsConsentStatus: 'unknown',
				sitewideMinimalAnalyticsEnabled: true,
			}).loadAdvertising,
		).toBe(false)
		expect(
			resolveCollectionPolicy({
				surface: 'tracked',
				analyticsConsentGranted: true,
				advertisingConsentGranted: true,
				analyticsConsentStatus: 'ready',
				sitewideMinimalAnalyticsEnabled: true,
			}).loadAdvertising,
		).toBe(true)
	})

	it('authorizes IndexNow for the approved Morse URL set', () => {
		expect(MORSE_INDEXNOW_REQUIREMENTS.productionIntegrationAuthorized).toBe(
			true,
		)
	})
})
