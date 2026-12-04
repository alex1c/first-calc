'use client'

/**
 * Tracked-root vendor gate: advertising (consent-gated) + Metrika via
 * shared SiteMetrikaGate (Phase 9A.1 Option B aware).
 *
 * Advertising policy is unchanged: prior opt-in only, independent of Option B.
 * Withdrawal of advertising after init reloads for clean teardown.
 */

import { useEffect, useRef } from 'react'
import Script from 'next/script'
import { SiteMetrikaGate } from '@/components/analytics/site-metrika-gate'
import { useConsent } from '@/components/consent/consent-provider'
import { resolveCollectionPolicy } from '@/lib/analytics/policy'

declare global {
	interface Window {
		__firstCalcAdsInitialized?: boolean
	}
}

export function TrackedVendorGate () {
	const consent = useConsent()
	const policy = resolveCollectionPolicy({
		surface: 'tracked',
		analyticsConsentGranted: consent.choices.analytics,
		advertisingConsentGranted: consent.choices.advertising,
		analyticsConsentStatus: consent.state.status,
	})
	const prevLoadAds = useRef(false)

	useEffect(() => {
		if (policy.loadAdvertising) {
			consent.markVendorsInitialized()
		}
	}, [policy.loadAdvertising, consent])

	useEffect(() => {
		const wasLoaded = prevLoadAds.current
		prevLoadAds.current = policy.loadAdvertising
		if (
			consent.vendorsWereInitialized &&
			wasLoaded &&
			!policy.loadAdvertising
		) {
			window.location.reload()
		}
	}, [policy.loadAdvertising, consent.vendorsWereInitialized])

	return (
		<>
			<SiteMetrikaGate surface="tracked" />

			{policy.loadAdvertising ? (
				<>
					<Script
						id="yandex-ads-context"
						src="https://yandex.ru/ads/system/context.js"
						strategy="afterInteractive"
						onLoad={() => {
							window.__firstCalcAdsInitialized = true
						}}
					/>
					<Script
						id="yandex-ads-autoplacement"
						src="https://yandex.ru/ads/system/ap-loader.js"
						strategy="afterInteractive"
						data-page-id="19853636"
					/>
				</>
			) : null}
		</>
	)
}
