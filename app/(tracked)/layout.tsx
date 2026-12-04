import type { Metadata } from 'next'
import { headers } from 'next/headers'
import '../globals.css'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { HtmlLangSync } from '@/components/html-lang-sync'
import { SearchProvider } from '@/components/search/search-provider'
import { ConsentProvider } from '@/components/consent/consent-provider'
import { ConsentManager } from '@/components/consent/consent-manager'
import { TrackedVendorGate } from '@/components/consent/tracked-vendor-gate'
import { isSitewideMinimalAnalyticsEnabled } from '@/lib/analytics/policy'
import { isIndexingDisabled, PRODUCTION_ORIGIN } from '@/lib/site-url'
import type { Locale } from '@/lib/i18n'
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
} from '@/lib/request-headers'

const indexingDisabled = isIndexingDisabled()

export const metadata: Metadata = {
	metadataBase: new URL(PRODUCTION_ORIGIN),
	title: 'First Calc',
	description: 'Portal for various calculators and tools',
	verification: {
		google: GOOGLE_SITE_VERIFICATION,
		other: {
			'yandex-verification': YANDEX_WEBMASTER_VERIFICATION,
		},
	},
	...(indexingDisabled && {
		robots: {
			index: false,
			follow: false,
		},
	}),
}

export default async function RootLayout({
	children,
}: {
	children: React.ReactNode
}) {
	const headerList = headers()
	// Trusted middleware values for SSR first paint only. Soft navigations
	// re-resolve UI locale from the pathname in Header/Footer/Search/HtmlLangSync.
	const routingLocale = parseLocaleHeader(
		headerList.get(HEADER_ROUTING_LOCALE),
		'en',
	)
	const uiLocale = parseLocaleHeader(
		headerList.get(HEADER_UI_LOCALE),
		routingLocale,
	)
	const htmlLangOverride = headerList.get(HEADER_HTML_LANG)
	const htmlLang: Locale =
		htmlLangOverride === 'ru' || htmlLangOverride === 'en'
			? htmlLangOverride
			: routingLocale
	const chromeDict = await loadNamespaces(uiLocale, [
		'navigation',
		'footer',
		'consent',
	])

	const analyticsPolicy = isSitewideMinimalAnalyticsEnabled()
		? 'option-b'
		: 'prior-opt-in'

	return (
		<html lang={htmlLang} data-analytics-policy={analyticsPolicy}>
			<head>
				{/*
				 * Phase 7E.2 / 9A.1: Autoplacement remains consent-gated.
				 * Metrika follows analytics policy (prior opt-in vs Option B).
				 * No vendor tags in SSR head — client gates mount scripts.
				 */}
			</head>
			<body>
				{/*
				 * Noscript Metrika pixel removed: without JS the visitor cannot
				 * grant consent, so optional vendors must not fire.
				 */}
				<ConsentProvider>
					<TrackedVendorGate />
					<SearchProvider>
						<HtmlLangSync />
						<Header
							initialLocale={uiLocale}
							initialNav={
								(chromeDict.navigation as Record<string, unknown>) || {}
							}
						/>
						<main className="min-h-screen">{children}</main>
						<Footer
							initialLocale={uiLocale}
							initialDict={chromeDict}
						/>
						<ConsentManager
							initialLocale={uiLocale}
							dict={chromeDict}
						/>
					</SearchProvider>
				</ConsentProvider>
			</body>
		</html>
	)
}
