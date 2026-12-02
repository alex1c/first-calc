'use client'

/**
 * Consent-gated Yandex Metrika + Autoplacement for tracked surfaces.
 *
 * Scripts mount only after the matching optional category is granted.
 * Withdrawal after initialization persists denial and reloads the document
 * because removing script tags does not reliably stop vendor runtimes.
 */

import { Suspense, useEffect, useRef } from 'react'
import Script from 'next/script'
import { usePathname, useSearchParams } from 'next/navigation'
import { useConsent } from '@/components/consent/consent-provider'
import { resolveCollectionPolicy } from '@/lib/analytics/policy'
import {
	getYandexMetrikaBootstrap,
	YANDEX_METRIKA_COUNTER_ID,
} from '@/lib/analytics/yandex-metrika'

declare global {
	interface Window {
		ym?: (...args: unknown[]) => void
		__firstCalcMetrikaInitialized?: boolean
		__firstCalcAdsInitialized?: boolean
	}
}

function NavigationTracker ({ enabled }: { enabled: boolean }) {
	const pathname = usePathname()
	const searchParams = useSearchParams()
	const previousUrl = useRef<string | null>(null)
	const search = searchParams.toString()

	useEffect(() => {
		if (!enabled) return
		const currentUrl = window.location.href
		if (previousUrl.current === null) {
			previousUrl.current = currentUrl
			return
		}
		if (currentUrl === previousUrl.current || !window.ym) return
		window.ym(YANDEX_METRIKA_COUNTER_ID, 'hit', currentUrl, {
			title: document.title,
			referer: previousUrl.current,
		})
		previousUrl.current = currentUrl
	}, [pathname, search, enabled])

	return null
}

export function TrackedVendorGate () {
	const consent = useConsent()
	const policy = resolveCollectionPolicy({
		surface: 'tracked',
		analyticsConsentGranted: consent.choices.analytics,
		advertisingConsentGranted: consent.choices.advertising,
	})
	const prevGrants = useRef(consent.choices)

	useEffect(() => {
		if (policy.loadMetrika || policy.loadAdvertising) {
			consent.markVendorsInitialized()
		}
	}, [policy.loadMetrika, policy.loadAdvertising, consent])

	/*
	 * If optional vendors were already initialized and the visitor withdraws
	 * a granted category, persist is already done by ConsentProvider — reload
	 * for a clean vendor teardown.
	 */
	useEffect(() => {
		const prev = prevGrants.current
		const next = consent.choices
		const withdrewAnalytics = prev.analytics && !next.analytics
		const withdrewAdvertising = prev.advertising && !next.advertising
		prevGrants.current = next
		if (
			consent.vendorsWereInitialized &&
			(withdrewAnalytics || withdrewAdvertising)
		) {
			window.location.reload()
		}
	}, [consent.choices, consent.vendorsWereInitialized])

	return (
		<>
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

			{policy.loadMetrika ? (
				<>
					<Script
						id="yandex-metrika"
						strategy="afterInteractive"
						dangerouslySetInnerHTML={{
							__html: getYandexMetrikaBootstrap(),
						}}
						onLoad={() => {
							window.__firstCalcMetrikaInitialized = true
						}}
					/>
					<Suspense fallback={null}>
						<NavigationTracker enabled />
					</Suspense>
				</>
			) : null}
		</>
	)
}
