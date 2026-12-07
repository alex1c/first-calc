'use client'

/**
 * Site header with desktop nav and accessible mobile menu.
 * Hard-navigates across the Shift Work privacy boundary.
 * On Shift Work privacy surfaces, language switch offers EN ↔ pt-BR ↔ de
 * equivalents (Phase 6D/6E) for published market pages only.
 */

import { useEffect, useId, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
	isSiteLocale,
	routingLocaleNames,
	siteLocales,
	type Locale,
	type RoutingLocale,
} from '@/lib/i18n'
import { SearchButton } from '@/components/search/search-button'
import { Logo } from '@/components/logo'
import {
	HardNavLink,
	isPrivacyIsolatedPath,
	isShiftWorkPrivacyPath,
} from '@/components/hard-nav-link'
import {
	isMorsePrivacyPath,
	isMorseUiLocale,
	MORSE_UI_LOCALES,
	morseLocalePath,
} from '@/lib/morse-code/paths'
import { localePath } from '@/lib/site-url'
import { resolveUiLocaleFromPathname } from '@/lib/i18n/resolve-ui-locale'
import { useClientT, type Dictionary } from '@/lib/i18n/useClientT'
import { resolveShiftWorkLanguageSwitchHref } from '@/lib/shift-work/i18n/language-switch'

const menuItems = [
	{ href: '/calculators', key: 'calculators' },
	{ href: '/standards', key: 'standards' },
	{ href: '/tools', key: 'tools' },
	{ href: '/shift-work', key: 'shiftWork', englishOnly: true },
	{ href: '/morse-code', key: 'morseCode', morseLocalesOnly: true },
	{ href: '/learn', key: 'learn' },
	{ href: '/about', key: 'about' },
	{ href: '/contact', key: 'contact' },
] as const

interface HeaderProps {
	/** SSR chrome locale — may be a market locale on privacy Shift Work. */
	initialLocale: RoutingLocale
	initialNav?: Record<string, unknown>
	/**
	 * When true (privacy root layout), all chrome links use hard navigation so
	 * returning to tracked pages loads Metrika/Ads in a fresh document.
	 */
	hardNavigateExternal?: boolean
}

export function Header ({
	initialLocale,
	initialNav = {},
	hardNavigateExternal = false,
}: HeaderProps) {
	const pathname = usePathname()
	const routingLocale: RoutingLocale =
		resolveUiLocaleFromPathname(pathname) || initialLocale
	const onMorse = isMorsePrivacyPath(pathname)
	const onShiftWork =
		isShiftWorkPrivacyPath(pathname) ||
		(pathname || '').includes('/shift-work')
	const onPrivacySurface =
		hardNavigateExternal ||
		isPrivacyIsolatedPath(pathname) ||
		onShiftWork

	// Market locales keep their own chrome dictionaries on privacy surfaces.
	const isMarketShiftWorkLocale =
		routingLocale === 'pt-BR' || routingLocale === 'de'
	const chromeLocale: RoutingLocale =
		onMorse && isMorseUiLocale(routingLocale)
			? routingLocale
			: onShiftWork && (isMarketShiftWorkLocale || routingLocale === 'en')
				? routingLocale
				: isSiteLocale(routingLocale)
					? routingLocale
					: 'en'

	const currentLocale: Locale = isSiteLocale(chromeLocale)
		? chromeLocale
		: 'en'
	const tLocale: RoutingLocale = chromeLocale
	const initialDict: Dictionary =
		tLocale === initialLocale
			? { navigation: initialNav as Dictionary }
			: {}
	const t = useClientT(tLocale, ['navigation'], initialDict)
	const [mobileOpen, setMobileOpen] = useState(false)
	const mobileMenuId = useId()

	const getLocalizedPath = (path: string) =>
		localePath(isSiteLocale(tLocale) ? tLocale : 'en', path)
	const currentLogicalPath = localePath('en', pathname || '/')

	// Close the drawer after route changes (hard or soft).
	useEffect(() => {
		setMobileOpen(false)
	}, [pathname])

	function renderNavLink (
		item: (typeof menuItems)[number],
		className: string,
	) {
		// Shift Work nav item: show on EN and market privacy hub paths.
		if ('englishOnly' in item && item.englishOnly) {
			if (
				tLocale !== 'en' &&
				tLocale !== 'pt-BR' &&
				tLocale !== 'de'
			) {
				return null
			}
		}
		if ('morseLocalesOnly' in item && item.morseLocalesOnly) {
			if (!isMorseUiLocale(tLocale)) {
				return null
			}
		}
		const href =
			item.href === '/shift-work'
				? tLocale === 'pt-BR'
					? '/pt-BR/shift-work'
					: tLocale === 'de'
						? '/de/shift-work'
						: '/shift-work'
				: item.href === '/morse-code'
					? morseLocalePath(
							isMorseUiLocale(tLocale) ? tLocale : 'en',
							'hub',
						)
					: getLocalizedPath(item.href)
		const label = t(`navigation.menu.${item.key}`)
		const needsHardNav =
			onPrivacySurface ||
			item.href === '/shift-work' ||
			item.href === '/morse-code'
		if (needsHardNav) {
			return (
				<HardNavLink key={item.href} href={href} className={className}>
					{label}
				</HardNavLink>
			)
		}
		return (
			<Link key={item.href} href={href} className={className}>
				{label}
			</Link>
		)
	}

	const languageOptions: { value: string; label: string }[] = onMorse
		? MORSE_UI_LOCALES.map((loc) => ({
				value: loc,
				label: loc === 'pt-BR' ? 'PT-BR' : loc.toUpperCase(),
			}))
		: onShiftWork
			? [
					{ value: 'en', label: 'EN' },
					{ value: 'pt-BR', label: 'PT-BR' },
					{ value: 'de', label: 'DE' },
				]
			: siteLocales.map((loc) => ({
					value: loc,
					label: loc.toUpperCase(),
				}))

	const selectValue = onMorse
		? isMorseUiLocale(routingLocale)
			? routingLocale
			: 'en'
		: onShiftWork
			? routingLocale === 'pt-BR' || routingLocale === 'de'
				? routingLocale
				: 'en'
			: currentLocale

	function handleLanguageChange (next: string) {
		if (onMorse) {
			const target = isMorseUiLocale(next) ? next : 'en'
			window.location.href = localePath(target, currentLogicalPath)
			return
		}
		if (onShiftWork) {
			const target = next as RoutingLocale
			const from =
				routingLocale === 'pt-BR' || routingLocale === 'de'
					? routingLocale
					: 'en'
			window.location.href = resolveShiftWorkLanguageSwitchHref(
				pathname,
				from,
				target,
			)
			return
		}
		const newLocale = next as Locale
		window.location.href = localePath(
			newLocale,
			currentLogicalPath.startsWith('/shift-work')
				? '/'
				: currentLogicalPath,
		)
	}

	return (
		<header className="border-b border-slate-200 bg-white">
			<div className="container mx-auto px-4 py-3 sm:py-4">
				<div className="flex items-center justify-between gap-3">
					<Logo
						locale={isSiteLocale(tLocale) ? tLocale : 'en'}
						hardNavigate={onPrivacySurface}
					/>

					<nav
						className="hidden lg:flex items-center gap-5"
						aria-label="Primary"
					>
						{menuItems.map((item) =>
							renderNavLink(
								item,
								'text-slate-700 hover:text-slate-900 transition-colors text-sm font-medium',
							),
						)}
					</nav>

					<div className="flex items-center gap-2 sm:gap-3">
						{!onPrivacySurface && <SearchButton />}
						<select
							aria-label={
								routingLocaleNames[tLocale] || 'Language'
							}
							className="px-2 py-1 sm:px-3 border border-slate-300 rounded-md text-sm"
							value={selectValue}
							onChange={(e) => handleLanguageChange(e.target.value)}
						>
							{languageOptions.map((opt) => (
								<option key={opt.value} value={opt.value}>
									{opt.label}
								</option>
							))}
						</select>

						<button
							type="button"
							className="lg:hidden inline-flex items-center justify-center rounded-md border border-slate-300 bg-white px-2.5 py-2 text-slate-800 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
							aria-expanded={mobileOpen}
							aria-controls={mobileMenuId}
							aria-label={
								mobileOpen
									? t('navigation.menuClose')
									: t('navigation.menuOpen')
							}
							onClick={() => setMobileOpen((open) => !open)}
						>
							<span className="sr-only">{t('navigation.menuToggle')}</span>
							{mobileOpen ? (
								<svg
									viewBox="0 0 24 24"
									className="h-5 w-5"
									fill="none"
									stroke="currentColor"
									strokeWidth="2"
									aria-hidden="true"
								>
									<path d="M6 6l12 12M18 6L6 18" />
								</svg>
							) : (
								<svg
									viewBox="0 0 24 24"
									className="h-5 w-5"
									fill="none"
									stroke="currentColor"
									strokeWidth="2"
									aria-hidden="true"
								>
									<path d="M4 7h16M4 12h16M4 17h16" />
								</svg>
							)}
						</button>
					</div>
				</div>

				{mobileOpen && (
					<nav
						id={mobileMenuId}
						aria-label="Mobile"
						className="lg:hidden mt-3 border-t border-slate-200 pt-3 pb-1 flex flex-col gap-1"
					>
						{menuItems.map((item) =>
							renderNavLink(
								item,
								'rounded-md px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-slate-900',
							),
						)}
					</nav>
				)}
			</div>
		</header>
	)
}
