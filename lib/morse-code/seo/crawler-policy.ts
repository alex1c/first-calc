/**
 * Search vs training crawler policy notes for Morse Code Tools (Phase W4).
 *
 * This module documents intended release-stage policy. It does not mutate
 * robots.txt or CDN/WAF rules. IndexNow must not run until W5 after W4.1.
 */

export const MORSE_INDEXNOW_REQUIREMENTS = {
	enabledInW4: false,
	requiresApprovedPublishGate: true,
	complementsSitemapDoesNotReplace: true,
	noGuaranteedIndexing: true,
	productionIntegrationAuthorized: true,
	notes:
		'W6 owner GO authorizes IndexNow for the 20 new trainer/practice canonicals after live sitemap verification of all 60 Morse URLs. Acceptance is not indexing. Never submit noindex, staging, unpublished locales, or message-bearing URLs.',
} as const

export const MORSE_POST_RELEASE_SEARCH_CRAWLERS = [
	'Googlebot',
	'Bingbot',
	'OAI-SearchBot',
	'PerplexityBot',
] as const
