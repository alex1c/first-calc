/**
 * Morse IndexNow URL preparation (Phase W5B / W6 / W7 release).
 *
 * Lists only release-approved, sitemap-eligible, indexable Morse
 * canonicals. Production submission waits for HTTPS sitemap verification.
 */

import { PRODUCTION_ORIGIN, localeUrl } from '@/lib/site-url'
import { INDEXNOW_KEY, getIndexNowKeyLocation } from '@/lib/seo/indexnow'
import type { IndexNowPayload } from '@/lib/seo/indexnow'
import {
	isMorseIndexable,
	isMorseSitemapEligible,
	listMorseShippedPages,
} from './registry'

/** Full public Morse set after the W7 Koch/Farnsworth release. */
export const MORSE_RELEASED_CANONICAL_COUNT = 80

/** Newly published W6 trainer and practice variants. */
export const MORSE_W6_NEW_CANONICAL_COUNT = 20

/** Newly published W7 Koch and Farnsworth variants. */
export const MORSE_W7_NEW_CANONICAL_COUNT = 20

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

/**
 * Canonical URLs for the 20 newly published trainer and practice pages.
 */
export function listW6MorseCanonicalUrls (
	origin: string = PRODUCTION_ORIGIN,
): string[] {
	return listApprovedMorseCanonicalUrls(origin).filter(
		(url) =>
			url.includes('/morse-code/trainer') ||
			url.includes('/morse-code/practice'),
	)
}

/**
 * Canonical URLs for the 20 newly published Koch and Farnsworth pages.
 */
export function listW7MorseCanonicalUrls (
	origin: string = PRODUCTION_ORIGIN,
): string[] {
	return listApprovedMorseCanonicalUrls(origin).filter(
		(url) =>
			url.includes('/morse-code/koch-trainer') ||
			url.includes('/morse-code/farnsworth-trainer'),
	)
}

function assertProductionMorseUrls (urls: string[]): void {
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

/** Fail closed unless the Morse IndexNow set is exactly the 80 public variants. */
export function assertApprovedMorseIndexNowSet (urls: string[]): void {
	if (urls.length !== MORSE_RELEASED_CANONICAL_COUNT) {
		throw new Error(
			`IndexNow Morse set must be exactly ${MORSE_RELEASED_CANONICAL_COUNT} URLs, got ${urls.length}`,
		)
	}
	assertProductionMorseUrls(urls)
}

/** Fail closed unless the W6 IndexNow set is exactly the 20 trainer/practice URLs. */
export function assertW6MorseIndexNowSet (urls: string[]): void {
	if (urls.length !== MORSE_W6_NEW_CANONICAL_COUNT) {
		throw new Error(
			`IndexNow W6 Morse set must be exactly ${MORSE_W6_NEW_CANONICAL_COUNT} URLs, got ${urls.length}`,
		)
	}
	assertProductionMorseUrls(urls)
	for (const url of urls) {
		if (
			!url.includes('/morse-code/trainer') &&
			!url.includes('/morse-code/practice')
		) {
			throw new Error(`Non-W6 Morse IndexNow URL refused: ${url}`)
		}
	}
}

/** Fail closed unless the W7 IndexNow set is exactly the 20 Koch/Farnsworth URLs. */
export function assertW7MorseIndexNowSet (urls: string[]): void {
	if (urls.length !== MORSE_W7_NEW_CANONICAL_COUNT) {
		throw new Error(
			`IndexNow W7 Morse set must be exactly ${MORSE_W7_NEW_CANONICAL_COUNT} URLs, got ${urls.length}`,
		)
	}
	assertProductionMorseUrls(urls)
	for (const url of urls) {
		if (
			!url.includes('/morse-code/koch-trainer') &&
			!url.includes('/morse-code/farnsworth-trainer')
		) {
			throw new Error(`Non-W7 Morse IndexNow URL refused: ${url}`)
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

export function buildW6MorseIndexNowPayload (
	origin: string = PRODUCTION_ORIGIN,
): IndexNowPayload {
	const urlList = listW6MorseCanonicalUrls(origin)
	assertW6MorseIndexNowSet(urlList)
	return {
		host: new URL(origin).host,
		key: INDEXNOW_KEY,
		keyLocation: getIndexNowKeyLocation(origin),
		urlList,
	}
}

export function buildW7MorseIndexNowPayload (
	origin: string = PRODUCTION_ORIGIN,
): IndexNowPayload {
	const urlList = listW7MorseCanonicalUrls(origin)
	assertW7MorseIndexNowSet(urlList)
	return {
		host: new URL(origin).host,
		key: INDEXNOW_KEY,
		keyLocation: getIndexNowKeyLocation(origin),
		urlList,
	}
}
