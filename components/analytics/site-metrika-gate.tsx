'use client'

/**
 * Sitewide minimal Yandex Metrika gate (Phase 9A.1).
 *
 * Mounts counter 48325316 only when collection policy allows Metrika and the
 * page is on the production hostname allowlist. Used by tracked and privacy
 * roots. Does not load advertising.
 *
 * Residual risk: once tag.js runs on a first-party origin, the vendor script
 * can access same-origin storage. Disabling Webvisor is not isolation.
 */

import { Suspense, useEffect, useRef, useState } from 'react'
import Script from 'next/script'
import { usePathname, useSearchParams } from 'next/navigation'
import { useConsent } from '@/components/consent/consent-provider'
import { isAnalyticsDeliveryAllowed } from '@/lib/analytics/delivery'
import { resolveCollectionPolicy } from '@/lib/analytics/policy'
import {
	getMetrikaDisableFlagName,
	getYandexMetrikaBootstrap,
	toAnalyticsHitUrl,
	YANDEX_METRIKA_COUNTER_ID,
} from '@/lib/analytics/yandex-metrika'

declare global {
	interface Window {
		ym?: (...args: unknown[]) => void
		__firstCalcMetrikaInitialized?: boolean
	}
}

function NavigationTracker ({ enabled }: { enabled: boolean }) {
	const pathname = usePathname()
	const searchParams = useSearchParams()
	const previousUrl = useRef<string | null>(null)
	const search = searchParams.toString()

	useEffect(() => {
		if (!enabled) return
		if (!isAnalyticsDeliveryAllowed()) return
		const currentUrl = toAnalyticsHitUrl(window.location.href)
		if (!currentUrl) return
		if (previousUrl.current === null) {
			previousUrl.current = currentUrl
			return
		}
		if (currentUrl === previousUrl.current || !window.ym) return
		window.ym(YANDEX_METRIKA_COUNTER_ID, 'hit', currentUrl, {
			title: false,
			referer: previousUrl.current,
		})
		previousUrl.current = currentUrl
	}, [pathname, search, enabled])

	return null
}

export interface SiteMetrikaGateProps {
	/** Policy surface: tracked calculators vs Shift Work privacy root. */
	surface: 'tracked' | 'sensitive-tool'
}

export function SiteMetrikaGate ({ surface }: SiteMetrikaGateProps) {
	const consent = useConsent()
	const policy = resolveCollectionPolicy({
		surface,
		analyticsConsentGranted: consent.choices.analytics,
		advertisingConsentGranted: consent.choices.advertising,
		analyticsConsentStatus: consent.state.status,
	})
	/*
	 * Host allowlist is evaluated after mount so SSR/hydration stay aligned
	 * (bootstrap also no-ops on non-allowlisted hosts).
	 */
	const [deliveryOk, setDeliveryOk] = useState(false)
	useEffect(() => {
		setDeliveryOk(isAnalyticsDeliveryAllowed())
	}, [])
	const loadMetrika = policy.loadMetrika && deliveryOk
	const prevLoadMetrika = useRef(false)

	useEffect(() => {
		if (loadMetrika) {
			consent.markVendorsInitialized()
		}
	}, [loadMetrika, consent])

	/*
	 * When Metrika was loaded and policy later denies it (explicit refusal /
	 * withdrawal), persist is already done — reload for clean teardown and
	 * set the documented disableYaCounter flag before navigation.
	 */
	useEffect(() => {
		const wasLoaded = prevLoadMetrika.current
		prevLoadMetrika.current = loadMetrika
		if (consent.vendorsWereInitialized && wasLoaded && !loadMetrika) {
			try {
				;(window as unknown as Record<string, unknown>)[
					getMetrikaDisableFlagName()
				] = true
			} catch {
				/* ignore storage-less environments */
			}
			window.location.reload()
		}
	}, [loadMetrika, consent.vendorsWereInitialized])

	if (!loadMetrika) return null

	return (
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
	)
}
