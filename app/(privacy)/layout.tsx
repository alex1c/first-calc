/**
 * Privacy-isolated root layout for Shift Work routes.
 *
 * Intentionally omits Yandex Metrika, Webvisor, clickmap, Ads, and
 * Autoplacement. Paired with hard document navigation into/out of this
 * route tree so previously loaded third-party scripts cannot retain access
 * to personal schedule UI (Phase 2A owner privacy decision).
 *
 * Phase 6D/6E: loads pt-BR or de navigation/footer chrome when the routing
 * locale is a Shift Work market locale so privacy pages are not mixed-language.
 */

import type { Metadata } from 'next'
import { headers } from 'next/headers'
import '../globals.css'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { HtmlLangSync } from '@/components/html-lang-sync'
import { SearchProvider } from '@/components/search/search-provider'
import { ConsentProvider } from '@/components/consent/consent-provider'
import { ConsentManager } from '@/components/consent/consent-manager'
import { SiteMetrikaGate } from '@/components/analytics/site-metrika-gate'
import { isSitewideMinimalAnalyticsEnabled } from '@/lib/analytics/policy'
import { isIndexingDisabled, PRODUCTION_ORIGIN } from '@/lib/site-url'
import {
	isSiteLocale,
	type Locale,
	type RoutingLocale,
} from '@/lib/i18n'
import { loadNamespaces } from '@/lib/i18n'
import {
	GOOGLE_SITE_VERIFICATION,
	YANDEX_WEBMASTER_VERIFICATION,
} from '@/lib/analytics/yandex-metrika'
import {
	HEADER_HTML_LANG,
	HEADER_ROUTING_LOCALE,
	HEADER_UI_LOCALE,
	parseLocaleHeader,
	parseRoutingLocaleHeader,
} from '@/lib/request-headers'

const indexingDisabled = isIndexingDisabled()

export const metadata: Metadata = {
	metadataBase: new URL(PRODUCTION_ORIGIN),
	title: 'Shift Work Tools | First Calc',
	description:
		'Plan shift patterns, calendars, and days off with a privacy-isolated tool.',
	verification: {
		google: GOOGLE_SITE_VERIFICATION,
		other: {
			'yandex-verification': YANDEX_WEBMASTER_VERIFICATION,
		},
	},
	/*
	 * Indexability is owned by per-page registry metadata
	 * (`buildShiftWorkPageMetadata`), not by a permanent layout noindex.
	 * Privacy isolation (no Metrika/Ads) is independent of search indexing.
	 * Staging/test still force noindex via the environment kill-switch.
	 * Until pages are release-approved they emit noindex themselves.
	 */
	...(indexingDisabled
		? {
				robots: {
					index: false,
					follow: false,
				},
			}
		: {}),
}

export default async function ShiftWorkPrivacyLayout ({
	children,
}: {
	children: React.ReactNode
}) {
	const headerList = headers()
	const routingLocale = parseRoutingLocaleHeader(
		headerList.get(HEADER_ROUTING_LOCALE),
		'en',
	)
	/*
	 * Chrome dictionaries: site locales use their own files; Shift Work market
	 * locales (pt-BR, de) load dedicated navigation/footer dictionaries.
	 */
	const chromeLocale: RoutingLocale =
		routingLocale === 'pt-BR' || routingLocale === 'de'
			? routingLocale
			: isSiteLocale(routingLocale)
				? parseLocaleHeader(
						headerList.get(HEADER_UI_LOCALE),
						routingLocale,
					)
				: parseLocaleHeader(headerList.get(HEADER_UI_LOCALE), 'en')

	const htmlLangOverride = headerList.get(HEADER_HTML_LANG)
	const htmlLang =
		htmlLangOverride === 'ru' || htmlLangOverride === 'en'
			? htmlLangOverride
			: routingLocale

	const chromeDict = await loadNamespaces(chromeLocale, [
		'navigation',
		'footer',
		'consent',
	])

	// Footer still types initialLocale as site Locale; pass EN when market.
	const footerLocale: Locale = isSiteLocale(chromeLocale)
		? chromeLocale
		: 'en'
	const marketOverride =
		chromeLocale === 'pt-BR' || chromeLocale === 'de'
			? chromeLocale
			: undefined

	const optionB = isSitewideMinimalAnalyticsEnabled()
	const analyticsPolicy = optionB ? 'option-b' : 'prior-opt-in'

	return (
		<html
			lang={htmlLang}
			data-privacy-surface="shift-work"
			data-analytics-policy={analyticsPolicy}
		>
			<head>
				{/*
				 * Phase 9A.1/9A.2: when Option B is inactive, SW tracking stays
				 * disabled. When Option B is enabled, minimal Metrika may mount
				 * client-side subject to opt-out + host allowlist.
				 * Advertising never mounts on this root while SW ads flag is false.
				 */}
				<meta
					name="first-calc-tracking"
					content={optionB ? 'minimal' : 'disabled'}
				/>
			</head>
			<body>
				<ConsentProvider>
					{/*
					 * Metrika only — never advertising on the privacy root.
					 * Residual same-origin script access risk applies if Metrika loads.
					 */}
					<SiteMetrikaGate surface="sensitive-tool" />
					<SearchProvider>
						<HtmlLangSync />
						<Header
							initialLocale={chromeLocale}
							initialNav={
								(chromeDict.navigation as Record<string, unknown>) || {}
							}
							hardNavigateExternal
						/>
						<main className="min-h-screen bg-slate-50 text-slate-900">
							{children}
						</main>
						<Footer
							initialLocale={footerLocale}
							initialDict={chromeDict}
							hardNavigateExternal
							routingLocaleOverride={marketOverride}
						/>
						<ConsentManager
							initialLocale={String(chromeLocale)}
							dict={chromeDict}
						/>
					</SearchProvider>
				</ConsentProvider>
			</body>
		</html>
	)
}
