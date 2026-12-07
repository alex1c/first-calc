/**
 * Morse IndexNow URL preparation (Phase W5B).
 *
 * Lists only release-approved, sitemap-eligible, indexable Morse
 * canonicals. This module does not submit. Production submission waits
 * for a separate owner GO after HTTPS sitemap verification.
 */

import { PRODUCTION_ORIGIN, localeUrl } from '@/lib/site-url'
import { INDEXNOW_KEY, getIndexNowKeyLocation } from '@/lib/seo/indexnow'
import type { IndexNowPayload } from '@/lib/seo/indexnow'
import {
	isMorseIndexable,
	isMorseSitemapEligible,
	listMorseShippedPages,
} from './registry'

/**
 * Canonical absolute URLs for every release-approved Morse locale page.
 */
export function listApprovedMorseCanonicalUrls (
	origin: string = PRODUCTION_ORIGIN,
): string[] {
	const base = origin.replace(/\/$/, '')
	if (base !== PRODUCTION_ORIGIN) {
		throw new Error(
			`Morse IndexNow URL listing refused for non-production origin: ${origin}`,
		)
	}

	const urls: string[] = []
	for (const page of listMorseShippedPages()) {
		if (page.releaseStatus !== 'release-approved') continue
		if (!isMorseIndexable(page)) continue
		if (!isMorseSitemapEligible(page)) continue
		for (const locale of page.availableLocales) {
			urls.push(localeUrl(locale, page.route))
		}
	}

	urls.sort()
	return urls
}

/** Fail closed unless the Morse IndexNow set is exactly the 40 public variants. */
export function assertApprovedMorseIndexNowSet (urls: string[]): void {
	if (urls.length !== 40) {
		throw new Error(
			`IndexNow Morse set must be exactly 40 URLs, got ${urls.length}`,
		)
	}
	for (const url of urls) {
		if (!url.startsWith(`${PRODUCTION_ORIGIN}/`)) {
			throw new Error(`Non-production Morse IndexNow URL refused: ${url}`)
		}
		if (!url.includes('/morse-code')) {
			throw new Error(`Non-Morse IndexNow URL refused: ${url}`)
		}
		if (url.includes('localhost') || url.includes('test.first-calc')) {
			throw new Error(`Staging/local Morse IndexNow URL refused: ${url}`)
		}
		if (
			url.includes('/hi/morse-code') ||
			url.includes('?') ||
			url.includes('#')
		) {
			throw new Error(`Unreleased or message-bearing Morse URL: ${url}`)
		}
	}
}

export function buildMorseIndexNowPayload (
	origin: string = PRODUCTION_ORIGIN,
): IndexNowPayload {
	const urlList = listApprovedMorseCanonicalUrls(origin)
	assertApprovedMorseIndexNowSet(urlList)
	return {
		host: new URL(origin).host,
		key: INDEXNOW_KEY,
		keyLocation: getIndexNowKeyLocation(origin),
		urlList,
	}
}
