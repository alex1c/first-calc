/**
 * Locale-aware absolute public tool URL.
 * Recomputed at share time — never freeze a mount-only URL (Architecture §10.4).
 */

import type { RoutingLocale } from '@/lib/i18n'
import { PRODUCTION_ORIGIN, localeUrl } from '@/lib/site-url'

/**
 * Build the public canonical tool URL for attribution and sharing.
 * Personal schedule parameters must never appear in this URL.
 * Accepts market locales (pt-BR) so shares keep the localized public path.
 */
export function buildPublicToolSourceUrl (
	locale: RoutingLocale,
	sharePath: string,
): string {
	const path = sharePath.startsWith('/') ? sharePath : `/${sharePath}`
	// Strip query/hash if a caller accidentally passes a full location.
	const clean = path.split('?')[0]!.split('#')[0]!
	const url = localeUrl(locale, clean)
	if (url.includes('localhost') || url.includes('127.0.0.1')) {
		return `${PRODUCTION_ORIGIN}${clean === '/' ? '' : clean}`
	}
	return url
}
