/**
 * Document-level navigation helper for privacy boundary crossings.
 *
 * Soft Next.js client transitions keep the previous document's JS heap and
 * cannot unload Metrika/Ads. Use this (or plain <a>) when leaving or entering
 * the Shift Work privacy root layout.
 */

import type { ReactNode, AnchorHTMLAttributes } from 'react'

type HardNavLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
	href: string
	children: ReactNode
}

export function HardNavLink ({
	href,
	children,
	className,
	...rest
}: HardNavLinkProps) {
	return (
		<a href={href} className={className} {...rest}>
			{children}
		</a>
	)
}

/** True when a path belongs to the privacy-isolated Shift Work surface. */
export function isShiftWorkPrivacyPath (pathname: string | null): boolean {
	if (!pathname) {
		return false
	}
	return (
		pathname === '/shift-work' ||
		pathname.startsWith('/shift-work/') ||
		pathname === '/en/shift-work' ||
		pathname.startsWith('/en/shift-work/') ||
		// Site locales (ru/es/…) and Shift Work markets (pt-BR, de).
		/\/(pt-BR|de|[a-z]{2})\/shift-work(\/|$)/.test(pathname)
	)
}
