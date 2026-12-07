/**
 * Next.js Middleware for locale routing
 * 
 * Handles locale-based routing with special rules for English (default locale):
 * - English URLs work without /en prefix (e.g., /calculators instead of /en/calculators)
 * - URLs with /en prefix redirect to path without /en (301 redirect)
 * - Other locales (ru, es, tr, hi, pt-BR, de, fr, it, pl, id) require prefix
 * - Paths without locale prefix are internally rewritten to /en
 * - Shift Work market locales (pt-BR, de) are routable but must not auto-publish
 *   incomplete calculators or Shift Work pages (registry / content gates).
 * 
 * This ensures clean URLs for English while maintaining locale support for other languages.
 */

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { routingLocales, defaultLocale } from './lib/i18n'
import { PT_BR_PATH_REWRITES } from './lib/shift-work/i18n/pt-br-page-matrix'
import { DE_PATH_REWRITES } from './lib/shift-work/i18n/de-page-matrix'
import { shouldForceHtmlLangRuForUnprefixedPropisyu } from './lib/propisyu/seo-policy'
import {
	HEADER_HTML_LANG,
	HEADER_ROUTING_LOCALE,
	HEADER_UI_LOCALE,
	stripUntrustedInternalHeaders,
} from './lib/request-headers'

/**
 * Rewrite justified pt-BR localized Shift Work pathnames onto the English
 * App Router file segments while keeping the public URL unchanged.
 */
function rewriteMarketShiftWorkPath (
	pathname: string,
	localePrefix: '/pt-BR' | '/de',
	rules: readonly { from: string; to: string }[],
): string | null {
	const withoutLocale = pathname.replace(new RegExp(`^${localePrefix}`), '') || '/'
	// Longest prefix first so nested pattern slugs beat catalog roots.
	const sorted = [...rules].sort((a, b) => b.from.length - a.from.length)
	for (const rule of sorted) {
		if (withoutLocale === rule.from) {
			return `${localePrefix}${rule.to}`
		}
	}
	return null
}

function rewritePtBrShiftWorkPath (pathname: string): string | null {
	return rewriteMarketShiftWorkPath(pathname, '/pt-BR', PT_BR_PATH_REWRITES)
}

function rewriteDeShiftWorkPath (pathname: string): string | null {
	return rewriteMarketShiftWorkPath(pathname, '/de', DE_PATH_REWRITES)
}

/**
 * Route-local Russian UI + html lang for unprefixed historical propisyu
 * money/hub pages. Classification is pathname-only (never client headers).
 * Does not change default-locale routing for other calculators.
 */
function applyPropisyuHistoricalUiHeaders(
	pathname: string,
	headers: Headers,
): void {
	const match = pathname.match(/^\/chislo-propisyu\/([^/]+)\/?$/)
	if (!match) return
	if (shouldForceHtmlLangRuForUnprefixedPropisyu(match[1])) {
		headers.set(HEADER_HTML_LANG, 'ru')
		headers.set(HEADER_UI_LOCALE, 'ru')
	}
}

/**
 * Extract locale from pathname
 * 
 * Checks if the first segment of the pathname matches a supported locale.
 * 
 * @param pathname - The request pathname (e.g., "/en/calculators" or "/ru/calculators")
 * @returns The locale string if found, null otherwise
 * 
 * @example
 * getLocale("/en/calculators") // returns "en"
 * getLocale("/ru/calculators") // returns "ru"
 * getLocale("/calculators") // returns null
 */
function getLocale(pathname: string): string | null {
	const segments = pathname.split('/').filter(Boolean)
	if (segments.length === 0) return null
	const firstSegment = segments[0]
	return (routingLocales as readonly string[]).includes(firstSegment)
		? firstSegment
		: null
}

/**
 * Check if path should be excluded from locale processing
 * 
 * Excludes API routes, Next.js internal routes, and static files from locale handling.
 * 
 * @param pathname - The request pathname
 * @returns true if path should be excluded, false otherwise
 */
function shouldExclude(pathname: string): boolean {
	// Exclude API routes (e.g., /api/calculators)
	if (pathname.startsWith('/api')) return true
	
	// Exclude Next.js internal routes (e.g., /_next/static, /_next/image)
	if (pathname.startsWith('/_next')) return true
	
	// Exclude files with extensions at the end (e.g., .js, .css, .png, .ico)
	// But allow decimal numbers in paths (e.g., /45.2/2.3-add, /25.5/2.5)
	// Only exclude if the extension is at the very end and is a known file extension
	const knownExtensions = ['.js', '.css', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico', '.json', '.xml', '.pdf', '.txt', '.woff', '.woff2', '.ttf', '.eot']
	
	// Check if pathname ends with a known file extension
	// Split by '/' to get the last segment
	const segments = pathname.split('/').filter(Boolean)
	if (segments.length > 0) {
		const lastSegment = segments[segments.length - 1]
		const lastDotIndex = lastSegment.lastIndexOf('.')
		if (lastDotIndex > 0) {
			const extension = lastSegment.substring(lastDotIndex)
			// Only exclude if it's a known extension and the segment ends with it
			// This allows decimal numbers like /45.2/2.3-add where 2.3-add is not a file extension
			if (knownExtensions.includes(extension.toLowerCase()) && lastSegment.endsWith(extension)) {
				return true
			}
		}
	}
	
	return false
}

/**
 * Check if pathname matches numeric range pattern
 * Matches patterns like: /10000-19999 or /210000-219999/213500-213549
 * 
 * @param pathname - The request pathname
 * @returns true if pathname matches numeric range pattern
 */
function isNumericRange(pathname: string): boolean {
	// Remove leading slash and trailing slash if present
	const cleanPath = pathname.replace(/^\/|\/$/g, '')
	// Match pattern: digits-digits optionally followed by /digits-digits (repeated)
	const rangePattern = /^\d+-\d+(\/\d+-\d+)*$/
	return rangePattern.test(cleanPath)
}

/**
 * Next.js middleware function
 * 
 * Processes all incoming requests and handles locale routing according to the rules:
 * 1. If path starts with /en → 301 redirect to path without /en
 * 2. If path starts with other locale (ru, es, tr, hi) → allow through
 * 3. If path has no locale → internally rewrite to /en (preserves URL)
 * 
 * @param request - The incoming Next.js request
 * @returns NextResponse with redirect, rewrite, or next() call
 */
export function middleware(request: NextRequest) {
	const { pathname } = request.nextUrl

	// Always start from a copy with forged internal headers removed.
	const requestHeaders = new Headers(request.headers)
	stripUntrustedInternalHeaders(requestHeaders)

	// Skip locale rewrite for API / static, but still forward cleaned headers.
	if (shouldExclude(pathname)) {
		return NextResponse.next({ request: { headers: requestHeaders } })
	}

	const detectedLocale = getLocale(pathname)
	requestHeaders.set(HEADER_ROUTING_LOCALE, detectedLocale || defaultLocale)
	// Unprefixed historical propisyu money/hubs: Russian UI + html lang.
	if (!detectedLocale) {
		applyPropisyuHistoricalUiHeaders(pathname, requestHeaders)
	}

	// Case 1: Path starts with /en - redirect to path without /en (301 permanent redirect)
	// This ensures clean URLs for English (default locale)
	// Example: /en/calculators → /calculators
	if (detectedLocale === 'en') {
		const pathWithoutLocale = pathname.replace(/^\/en/, '') || '/'
		const newUrl = new URL(pathWithoutLocale, request.url)
		return NextResponse.redirect(newUrl, { status: 301 })
	}

	// Case 2: Path starts with other locale (ru, es, tr, hi, pt-BR, de, fr, it, pl, id).
	// Market Shift Work locales may use justified localized slugs rewritten to
	// English App Router segments (Phase 6D/6E).
	if (detectedLocale && detectedLocale !== 'en') {
		if (detectedLocale === 'pt-BR') {
			const rewritten = rewritePtBrShiftWorkPath(pathname)
			if (rewritten && rewritten !== pathname) {
				const url = request.nextUrl.clone()
				url.pathname = rewritten
				return NextResponse.rewrite(url, {
					request: { headers: requestHeaders },
				})
			}
		}
		if (detectedLocale === 'de') {
			const rewritten = rewriteDeShiftWorkPath(pathname)
			if (rewritten && rewritten !== pathname) {
				const url = request.nextUrl.clone()
				url.pathname = rewritten
				return NextResponse.rewrite(url, {
					request: { headers: requestHeaders },
				})
			}
		}
		return NextResponse.next({ request: { headers: requestHeaders } })
	}

	// Case 3: Check if pathname matches numeric range pattern (e.g., /10000-19999)
	// Rewrite to /<locale>/range/... (or with current locale if detected)
	// Note: (legacy) is a route group and should NOT be in the URL
	// Example: /10000-19999 → /en/range/10000-19999
	// Example: /ru/10000-19999 → /ru/range/10000-19999
	// Example: /210000-219999/213500-213549 → /en/range/210000-219999/213500-213549
	// IMPORTANT: Only match pure numeric ranges, exclude any paths with non-numeric segments
	// Regex: ^/\d+-\d+(/\d+-\d+)*/?$ - matches ONLY numeric ranges
	const rangeRegex = /^\/\d+-\d+(\/\d+-\d+)*\/?$/
	// Additional check: ensure path doesn't contain any non-numeric segments
	// This prevents false matches like /numbers-to-words or /chislo-propisyu
	if (rangeRegex.test(pathname)) {
		// Double-check: path should only contain digits, dashes, and slashes
		// Remove leading/trailing slashes and check each segment
		const cleanPath = pathname.replace(/^\/|\/$/g, '')
		const segments = cleanPath.split('/')
		const isValidRange = segments.every((segment) => {
			// Each segment should match: digits-digits
			return /^\d+-\d+$/.test(segment)
		})
		
		if (isValidRange) {
			// If locale is detected (ru, es, tr, hi), use it; otherwise use default (en)
			// But keep the original URL without /en prefix
			const locale = detectedLocale || defaultLocale
			// Route group (legacy) is not part of the URL, so we use /range directly
			const rewritePath = `/${locale}/range${pathname}`
			const url = request.nextUrl.clone()
			url.pathname = rewritePath
			return NextResponse.rewrite(url, { request: { headers: requestHeaders } })
		}
	}

	// Case 4: Path doesn't start with any locale - rewrite to /en internally
	// This preserves the URL in the browser but routes to /en internally
	// Example: /calculators → internally routes to /en/calculators (URL stays /calculators)
	const rewritePath = `/en${pathname}`
	const url = request.nextUrl.clone()
	url.pathname = rewritePath
	return NextResponse.rewrite(url, { request: { headers: requestHeaders } })
}

export const config = {
	// Match all pathnames except files with extensions and API routes
	// Allow dots in paths for decimal numbers (e.g., /25.5/2.5, /45.2/2.3-add)
	// Only exclude files with extensions at the end (e.g., .js, .css, .png)
	// Pattern explanation:
	// - Exclude /api routes
	// - Exclude /_next/static and /_next/image
	// - Exclude favicon.ico
	// - Exclude files ending with known extensions (but allow dots in middle of path)
	matcher: [
		'/((?!api|_next/static|_next/image|favicon\\.ico).*)',
	],
}




