/**
 * IndexNow ownership + submission helpers for first-calc.com.
 *
 * Guards:
 * - Only release-approved, sitemap-eligible Shift Work canonical URLs
 * - Production HTTPS origin only
 * - Never staging / noindex / candidate / private personalized URLs
 *
 * IndexNow acknowledges receipt; it does NOT guarantee indexing.
 */

import { PRODUCTION_ORIGIN } from '@/lib/site-url'
import { resolveShiftWorkLocalePath } from '@/lib/shift-work/i18n/routes'
import {
	isShiftWorkIndexable,
	isShiftWorkSitemapEligible,
	listShiftWorkPagesByReleaseStatus,
	listShiftWorkShippedPages,
} from '@/lib/shift-work/seo'

/** Public ownership key (also served as /{key}.txt). */
export const INDEXNOW_KEY = 'ccec5f8107f847f5ff76b6e34b597b0e'

export const INDEXNOW_KEY_FILENAME = `${INDEXNOW_KEY}.txt`

/** Shared multi-engine endpoint (Bing, Yandex, Seznam, Naver, …). */
export const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow'

export function getIndexNowKeyLocation (
	origin: string = PRODUCTION_ORIGIN,
): string {
	return `${origin.replace(/\/$/, '')}/${INDEXNOW_KEY_FILENAME}`
}

export interface IndexNowPayload {
	host: string
	key: string
	keyLocation: string
	urlList: string[]
}

/**
 * Canonical absolute URLs for every release-approved Shift Work locale page.
 * Candidates and non-indexable pages are excluded by construction.
 */
export function listApprovedShiftWorkCanonicalUrls (
	origin: string = PRODUCTION_ORIGIN,
): string[] {
	const base = origin.replace(/\/$/, '')
	if (base !== PRODUCTION_ORIGIN) {
		throw new Error(
			`IndexNow URL listing refused for non-production origin: ${origin}`,
		)
	}

	const urls: string[] = []
	for (const page of listShiftWorkShippedPages()) {
		if (page.releaseStatus !== 'release-approved') continue
		if (!isShiftWorkIndexable(page)) continue
		if (!isShiftWorkSitemapEligible(page)) continue
		for (const locale of page.availableLocales) {
			const path = resolveShiftWorkLocalePath(page, locale)
			urls.push(`${base}${path}`)
		}
	}

	urls.sort()
	return urls
}

/** Fail closed if candidates or unexpected counts appear. */
export function assertApprovedShiftWorkIndexNowSet (urls: string[]): void {
	const candidates = listShiftWorkPagesByReleaseStatus('candidate')
	for (const page of candidates) {
		for (const locale of page.availableLocales) {
			const path = resolveShiftWorkLocalePath(page, locale)
			const absolute = `${PRODUCTION_ORIGIN}${path}`
			if (urls.includes(absolute)) {
				throw new Error(`IndexNow set leaked candidate URL: ${absolute}`)
			}
		}
	}
	if (urls.length !== 59) {
		throw new Error(
			`IndexNow Shift Work set must be exactly 59 URLs, got ${urls.length}`,
		)
	}
	for (const url of urls) {
		if (!url.startsWith(`${PRODUCTION_ORIGIN}/`)) {
			throw new Error(`Non-production IndexNow URL refused: ${url}`)
		}
		if (url.includes('localhost') || url.includes('test.first-calc')) {
			throw new Error(`Staging/local IndexNow URL refused: ${url}`)
		}
		if (
			url.includes('am-i-working') ||
			url.includes('/research') ||
			url.includes('?') ||
			url.includes('#')
		) {
			throw new Error(`Private/unreleased/personalized IndexNow URL: ${url}`)
		}
	}
}

export function buildShiftWorkIndexNowPayload (
	origin: string = PRODUCTION_ORIGIN,
): IndexNowPayload {
	const urlList = listApprovedShiftWorkCanonicalUrls(origin)
	assertApprovedShiftWorkIndexNowSet(urlList)
	const host = new URL(origin).host
	return {
		host,
		key: INDEXNOW_KEY,
		keyLocation: getIndexNowKeyLocation(origin),
		urlList,
	}
}
