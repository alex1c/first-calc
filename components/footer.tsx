'use client'

/**
 * Site footer chrome. Locale follows pathname (same resolver as Header/Search)
 * so soft navigations onto historical Russian propisyu pages update labels.
 */

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ShareButtons } from './footer/share-buttons'
import { HardNavLink } from '@/components/hard-nav-link'
import { useConsentOptional } from '@/components/consent/consent-provider'
import { resolveConsentCopy } from '@/lib/consent/copy'
import { getTelegramContactLink, hasTelegramBot } from '@/lib/contact'
import {
	isMorseMarketLocale,
	isShiftWorkMarketLocale,
	isSiteLocale,
	type Locale,
	type RoutingLocale,
} from '@/lib/i18n'
import { localePath } from '@/lib/site-url'
import { resolveUiLocaleFromPathname } from '@/lib/i18n/resolve-ui-locale'
import { useClientT, type Dictionary } from '@/lib/i18n/useClientT'

function FooterLink ({
	href,
	hard,
	className,
	children,
}: {
	href: string
	hard: boolean
	className?: string
	children: React.ReactNode
}) {
	if (hard) {
		return (
			<HardNavLink href={href} className={className}>
				{children}
			</HardNavLink>
		)
	}
	return (
		<Link href={href} className={className}>
			{children}
		</Link>
	)
}

const calculatorHrefs = [
	{ key: 'math', href: '/calculators/math' },
	{ key: 'finance', href: '/calculators/finance' },
	{ key: 'construction', href: '/calculators/construction' },
	{ key: 'health', href: '/calculators/health' },
	{ key: 'everyday', href: '/calculators/everyday' },
	{ key: 'compatibility', href: '/calculators/compatibility' },
] as const

/**
 * On this main-based integration, RU has no localized calculators in
 * health / everyday / compatibility, so those category hubs 404 under /ru.
 * Point those three at the working EN hubs; keep RU for math/finance/construction.
 */
const CATEGORY_KEYS_EN_ONLY = new Set<string>([
	'health',
	'everyday',
	'compatibility',
])

const knowledgeHrefs = [
	{ key: 'learn', href: '/learn' },
	{ key: 'standards', href: '/standards' },
	{ key: 'about', href: '/about' },
] as const

const legalHrefs = [
	{ href: '/privacy', key: 'privacy' },
	{ href: '/terms', key: 'terms' },
	{ href: '/disclaimer', key: 'disclaimer' },
] as const

/**
 * Resolve which locale prefix a calculator-category footer link should use.
 */
function resolveFooterCategoryLocale(
	uiLocale: Locale,
	categoryKey: string,
): Locale {
	if (CATEGORY_KEYS_EN_ONLY.has(categoryKey)) {
		return 'en'
	}
	if (uiLocale === 'en' || uiLocale === 'ru') {
		return uiLocale
	}
	return 'en'
}

interface FooterProps {
	/** SSR-matched UI locale for the first paint. */
	initialLocale: Locale
	/** Server-loaded footer+navigation dict for hydration parity. */
	initialDict?: Dictionary
	/** Hard-navigate all footer links (privacy root layout). */
	hardNavigateExternal?: boolean
	/**
	 * Privacy Shift Work may pass pt-BR/de so footer copy is not silent EN.
	 * Calculator category links still resolve through site locales only.
	 */
	routingLocaleOverride?: RoutingLocale
}

export function Footer({
	initialLocale,
	initialDict = {},
	hardNavigateExternal = false,
	routingLocaleOverride,
}: FooterProps) {
	const pathname = usePathname()
	const pathLocale = resolveUiLocaleFromPathname(pathname) || initialLocale
	const routingLocale: RoutingLocale =
		routingLocaleOverride || pathLocale
	const locale: Locale = isSiteLocale(routingLocale) ? routingLocale : 'en'
	const isMarketChrome =
		isShiftWorkMarketLocale(routingLocale) ||
		isMorseMarketLocale(routingLocale)
	const tLocale: RoutingLocale = isMarketChrome ? routingLocale : locale
	const year = new Date().getFullYear()
	const telegramLink = getTelegramContactLink()
	const consent = useConsentOptional()
	const consentCopy = resolveConsentCopy(String(tLocale), initialDict)
	const t = useClientT(
		tLocale,
		['footer', 'navigation'],
		tLocale === initialLocale ||
			(isMarketChrome && routingLocaleOverride === tLocale)
			? initialDict
			: {},
	)
	const footerCalcLocale: Locale =
		locale === 'en' || locale === 'ru' ? locale : 'en'
	const hard = hardNavigateExternal

	return (
		<footer className="bg-slate-950 text-slate-100 mt-16">
			<div className="mx-auto max-w-6xl px-4 py-12">
				<div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
					<div>
						<p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400 mb-3">
							First Calc
						</p>
						<p className="text-lg font-bold mb-3">{t('footer.tagline')}</p>
						<p className="text-sm text-slate-300 mb-5">{t('footer.blurb')}</p>
						<p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400 mb-3">
							{t('footer.sharePage')}
						</p>
						<ShareButtons locale={locale} />
					</div>
					<div>
						<p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400 mb-3">
							{t('navigation.menu.calculators')}
						</p>
						<ul className="space-y-2 text-sm">
							{calculatorHrefs.map((link) => (
								<li key={link.href}>
									<FooterLink
										hard={hard}
										href={localePath(
											resolveFooterCategoryLocale(locale, link.key),
											link.href,
										)}
										className="text-slate-300 hover:text-white transition-colors"
									>
										{t(`navigation.categories.${link.key}`)}
									</FooterLink>
								</li>
							))}
						</ul>
					</div>
					<div>
						<p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400 mb-3">
							{t('navigation.menu.learn')}
						</p>
						<ul className="space-y-2 text-sm mb-6">
							{knowledgeHrefs.map((link) => (
								<li key={link.href}>
									<FooterLink
										hard={hard}
										href={localePath(locale, link.href)}
										className="text-slate-300 hover:text-white transition-colors"
									>
										{t(`navigation.menu.${link.key}`)}
									</FooterLink>
								</li>
							))}
						</ul>
						<p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400 mb-3">
							{t('navigation.menu.tools')}
						</p>
						<ul className="space-y-2 text-sm">
							<li>
								<FooterLink
									hard={hard}
									href={localePath(footerCalcLocale, '/calculators')}
									className="text-slate-300 hover:text-white transition-colors"
								>
									{t('navigation.menu.calculators')}
								</FooterLink>
							</li>
							<li>
								<FooterLink
									hard={hard}
									href={localePath(locale, '/tools')}
									className="text-slate-300 hover:text-white transition-colors"
								>
									{t('navigation.menu.tools')}
								</FooterLink>
							</li>
							<li>
								<FooterLink
									hard
									href="/shift-work"
									className="text-slate-300 hover:text-white transition-colors"
								>
									{t('navigation.menu.shiftWork')}
								</FooterLink>
							</li>
							{locale === 'en' || locale === 'ru' ? (
								<li>
									<FooterLink
										hard
										href={localePath(locale, '/morse-code')}
										className="text-slate-300 hover:text-white transition-colors"
									>
										{t('navigation.menu.morseCode')}
									</FooterLink>
								</li>
							) : null}
						</ul>
					</div>
					<div>
						<p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400 mb-3">
							{t('navigation.menu.contact')}
						</p>
						<p className="text-sm text-slate-300 mb-3">
							{t('footer.contactPrompt')}
						</p>
						{telegramLink ? (
							<Link
								href={telegramLink}
								target="_blank"
								rel="noopener noreferrer"
								className="inline-flex items-center rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-900 bg-white hover:border-blue-400 hover:text-blue-700 transition-colors"
							>
								Telegram
							</Link>
						) : hasTelegramBot() ? (
							<p className="text-sm text-slate-300">
								Telegram bot configured. Direct contact link will be published
								soon.
							</p>
						) : (
							<p className="text-sm text-slate-500">{t('footer.contactSoon')}</p>
						)}
					</div>
				</div>
				<div className="mt-10 border-t border-slate-800 pt-6 flex flex-col gap-4 text-sm text-slate-400 md:flex-row md:items-center md:justify-between">
					<p>© {year} First Calc</p>
					<div className="flex flex-wrap gap-4">
						{legalHrefs.map((link) => {
							/*
							 * Privacy disclosures exist for de / pt-BR (Phase 7E.3).
							 * Other legal pages stay on site locales to avoid expanding
							 * localization scope.
							 */
							const legalLocale: RoutingLocale =
								link.key === 'privacy' && isMarketChrome
									? routingLocale
									: locale
							return (
								<FooterLink
									key={link.href}
									hard={hard}
									href={localePath(legalLocale, link.href)}
									className="hover:text-white transition-colors"
								>
									{t(`footer.${link.key}`)}
								</FooterLink>
							)
						})}
						{consent ? (
							<button
								type="button"
								data-testid="consent-footer-preferences"
								onClick={consent.openPreferences}
								className="hover:text-white transition-colors text-left"
							>
								{consentCopy.footerLink}
							</button>
						) : null}
					</div>
				</div>
			</div>
		</footer>
	)
}
