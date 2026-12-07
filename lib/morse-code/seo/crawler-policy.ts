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
	productionIntegrationAuthorized: false,
	notes:
		'Morse canonicals stay out of IndexNow until W4.1 genuine localization and the W5 public release gate. Never submit noindex, staging, or message-bearing URLs.',
} as const

export const MORSE_POST_RELEASE_SEARCH_CRAWLERS = [
	'Googlebot',
	'Bingbot',
	'OAI-SearchBot',
	'PerplexityBot',
] as const
