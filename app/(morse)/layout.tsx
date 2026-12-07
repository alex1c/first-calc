/**
 * Morse Code Tools root layout (Phase W2).
 *
 * Vendor-free: no Metrika, Webvisor, clickmap, Ads, or Autoplacement.
 * Privacy requirements for third-party scripts on these interactive pages
 * are not verified yet, so this root must not mount vendor gates.
 * Global analytics and advertising policy on other surfaces is unchanged.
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
import { isIndexingDisabled, PRODUCTION_ORIGIN } from '@/lib/site-url'
import {
	isMorseMarketLocale,
	isShiftWorkMarketLocale,
	isSiteLocale,
	type Locale,
	type RoutingLocale,
} from '@/lib/i18n'
import { loadNamespaces } from '@/lib/i18n'
import { isMorseUiLocale } from '@/lib/morse-code/paths'
import {
	GOOGLE_SITE_VERIFICATION,
	YANDEX_WEBMASTER_VERIFICATION,
} from '@/lib/analytics/yandex-metrika'
import {
	HEADER_ROUTING_LOCALE,
	HEADER_UI_LOCALE,
	parseLocaleHeader,
	parseRoutingLocaleHeader,
} from '@/lib/request-headers'

const indexingDisabled = isIndexingDisabled()

export const metadata: Metadata = {
	metadataBase: new URL(PRODUCTION_ORIGIN),
	title: 'Morse Code Tools | First Calc',
	description:
		'Translate Morse code and browse alphabets in the browser.',
	verification: {
		google: GOOGLE_SITE_VERIFICATION,
		other: {
			'yandex-verification': YANDEX_WEBMASTER_VERIFICATION,
		},
	},
	/*
	 * Indexability is owned by per-page registry metadata.
	 * Staging/test still force noindex via the environment kill-switch.
	 * Vendor isolation remains independent of search indexing.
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

export default async function MorsePrivacyLayout ({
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
	 * Chrome dictionaries: site locales keep their own files. Shift Work
	 * markets (de, pt-BR) and Morse markets (fr, it, pl, id) load dedicated
	 * navigation/footer/consent so Morse pages are not mixed-language.
	 */
	const chromeLocale: RoutingLocale =
		isMorseUiLocale(routingLocale) &&
		(isSiteLocale(routingLocale) ||
			isShiftWorkMarketLocale(routingLocale) ||
			isMorseMarketLocale(routingLocale))
			? routingLocale
			: isSiteLocale(routingLocale)
				? parseLocaleHeader(
						headerList.get(HEADER_UI_LOCALE),
						routingLocale,
					)
				: 'en'
	const htmlLang = isMorseUiLocale(routingLocale)
		? routingLocale
		: chromeLocale === 'ru'
			? 'ru'
			: routingLocale

	const chromeDict = await loadNamespaces(chromeLocale, [
		'navigation',
		'footer',
		'consent',
	])

	const footerLocale: Locale = isSiteLocale(chromeLocale)
		? chromeLocale
		: 'en'
	const marketOverride =
		!isSiteLocale(chromeLocale) ? chromeLocale : undefined

	return (
		<html
			lang={htmlLang}
			data-privacy-surface="morse-code"
			data-analytics-policy="disabled"
		>
			<head>
				<meta name="first-calc-tracking" content="disabled" />
			</head>
			<body>
				<ConsentProvider>
					<SearchProvider>
						<HtmlLangSync />
						<Header
							initialLocale={chromeLocale}
							initialNav={
								(chromeDict.navigation as Record<string, unknown>) ||
								{}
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
