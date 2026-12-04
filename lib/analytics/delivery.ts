/**
 * Production-only analytics delivery guards (Phase 9A.1).
 *
 * Counter 48325316 must not receive hits from localhost, CI, previews, or
 * unauthorized hosts. Hostname allowlisting is the primary control; do not
 * rely on User-Agent filtering alone.
 *
 * Automated tests may set window.__FIRST_CALC_ALLOW_ANALYTICS_TEST__ = true
 * and must still mock/abort mc.yandex.ru so the production counter is never
 * contacted from loopback.
 */

/** Explicit production hostnames allowed to initialize Metrika. */
export const ANALYTICS_ALLOWED_HOSTNAMES = [
	'first-calc.com',
	'www.first-calc.com',
] as const

export type AnalyticsAllowedHostname =
	(typeof ANALYTICS_ALLOWED_HOSTNAMES)[number]

declare global {
	interface Window {
		/**
		 * Test-only escape hatch for localhost e2e. Never set in production.
		 * Real network calls to Metrika must still be mocked when this is true.
		 */
		__FIRST_CALC_ALLOW_ANALYTICS_TEST__?: boolean
	}
}

function isLoopbackHostname (hostname: string): boolean {
	return hostname === 'localhost' || hostname === '127.0.0.1'
}

/**
 * True when the given hostname is on the production allowlist.
 * Loopback, LAN, preview, and arbitrary hosts are refused by default.
 */
export function isAnalyticsHostnameAllowed (
	hostname: string | null | undefined,
): boolean {
	if (!hostname) return false
	const normalized = hostname.trim().toLowerCase()
	return (ANALYTICS_ALLOWED_HOSTNAMES as readonly string[]).includes(
		normalized,
	)
}

/**
 * Client-side delivery gate. Safe to call during SSR (returns false).
 * Loopback is allowed only when the test harness flag is set.
 */
export function isAnalyticsDeliveryAllowed (
	hostname?: string | null,
): boolean {
	if (typeof window === 'undefined' && hostname == null) {
		return false
	}
	const host =
		hostname ??
		(typeof window !== 'undefined' ? window.location.hostname : null)
	if (!host) return false
	if (isAnalyticsHostnameAllowed(host)) return true
	if (
		typeof window !== 'undefined' &&
		window.__FIRST_CALC_ALLOW_ANALYTICS_TEST__ === true &&
		isLoopbackHostname(host.toLowerCase())
	) {
		return true
	}
	return false
}
