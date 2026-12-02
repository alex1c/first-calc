import {
	defaultLocale,
	isRoutingLocale,
	routingLocales,
	type Locale,
	type RoutingLocale,
} from '@/lib/i18n'
import { toBcp47LanguageTag } from '@/lib/i18n'

export const PRODUCTION_ORIGIN = 'https://first-calc.com'

function normalizeOrigin(value: string): string {
	try {
		const url = new URL(value)
		if (url.protocol !== 'https:' && url.hostname !== 'localhost') {
			throw new Error('Site URL must use HTTPS')
		}
		return url.origin
	} catch {
		return PRODUCTION_ORIGIN
	}
}

export function getSiteOrigin(): string {
	return normalizeOrigin(process.env.NEXT_PUBLIC_BASE_URL || PRODUCTION_ORIGIN)
}

export function isIndexingDisabled(): boolean {
	return process.env.NEXT_PUBLIC_ENV === 'test' || process.env.NEXT_PUBLIC_ENV === 'staging'
}

export function stripLocalePrefix(pathname: string): string {
	const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`
	const segments = normalized.split('/').filter(Boolean)
	if (segments[0] && isRoutingLocale(segments[0])) {
		segments.shift()
	}
	return segments.length ? `/${segments.join('/')}` : '/'
}

export function localePath(locale: RoutingLocale, pathname = '/'): string {
	const path = stripLocalePrefix(pathname)
	if (locale === defaultLocale) return path
	return path === '/' ? `/${locale}` : `/${locale}${path}`
}

export function localeUrl(locale: RoutingLocale, pathname = '/'): string {
	return new URL(localePath(locale, pathname), `${getSiteOrigin()}/`).toString()
}

export type LanguageAlternatesOptions = {
	/**
	 * Locale used for `x-default`. Pass `null` to omit x-default entirely
	 * (required for national-only pages with no English equivalent).
	 * @default defaultLocale when that locale is in availableLocales
	 */
	xDefaultLocale?: RoutingLocale | null
	/** Optional per-locale pathname overrides (no locale prefix). */
	pathByLocale?: Partial<Record<RoutingLocale, string>>
	/**
	 * When true, hreflang keys use BCP 47 tags (e.g. pt-BR).
	 * Defaults to using the product locale id (historical site behavior).
	 */
	useBcp47Keys?: boolean
}

/**
 * Build hreflang language map for real available locales only.
 * Never invents locales outside `availableLocales`.
 */
export function languageAlternates(
	pathname: string,
	availableLocales: readonly RoutingLocale[] = routingLocales,
	options: LanguageAlternatesOptions = {},
): Record<string, string> {
	const languages: Record<string, string> = {}
	for (const locale of availableLocales) {
		const path = options.pathByLocale?.[locale] ?? pathname
		const key = options.useBcp47Keys ? toBcp47LanguageTag(locale) : locale
		languages[key] = localeUrl(locale, path)
	}

	if (options.xDefaultLocale === null) {
		return languages
	}

	const xDefault =
		options.xDefaultLocale === undefined
			? availableLocales.includes(defaultLocale)
				? defaultLocale
				: null
			: options.xDefaultLocale

	if (xDefault && availableLocales.includes(xDefault)) {
		const path = options.pathByLocale?.[xDefault] ?? pathname
		languages['x-default'] = localeUrl(xDefault, path)
	}

	return languages
}

export function localizedContentMetadata(
	locale: Locale,
	pathname: string,
	availableLocales: readonly Locale[],
) {
	const hasLocalizedContent = availableLocales.includes(locale)
	return {
		alternates: {
			canonical: localeUrl(hasLocalizedContent ? locale : defaultLocale, pathname),
			languages: languageAlternates(pathname, availableLocales),
		},
		...(!hasLocalizedContent && { robots: { index: false, follow: true } }),
	}
}
