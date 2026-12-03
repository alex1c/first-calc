/**
 * Search vs training crawler policy notes for Shift Work (Phase 3E.1).
 *
 * This module documents intended release-stage policy. It does not mutate
 * robots.txt or CDN/WAF rules. GPTBot / Google-Extended changes need owner
 * approval. IndexNow must not run until an approved publish gate.
 */

export type CrawlerClass = 'search' | 'training' | 'unknown'

export interface CrawlerPolicyEntry {
	name: string
	userAgentHint: string
	classification: CrawlerClass
	/** Intended production posture after the Shift Work SEO release gate. */
	intendedReleasePosture: 'allow-search' | 'owner-decision' | 'disallow-until-review'
	notes: string
}

/**
 * Documented release policy targets. Current production robots.txt remains
 * site-wide allow (except staging kill-switch) — see app/robots.ts.
 * Shift Work pages stay noindex until release-approved in the registry.
 */
export const SHIFT_WORK_CRAWLER_RELEASE_POLICY: readonly CrawlerPolicyEntry[] = [
	{
		name: 'Googlebot',
		userAgentHint: 'Googlebot',
		classification: 'search',
		intendedReleasePosture: 'allow-search',
		notes: 'Required for classic Search and AI Overviews eligibility.',
	},
	{
		name: 'Bingbot',
		userAgentHint: 'bingbot',
		classification: 'search',
		intendedReleasePosture: 'allow-search',
		notes: 'Required for Bing/Copilot citation measurement.',
	},
	{
		name: 'OAI-SearchBot',
		userAgentHint: 'OAI-SearchBot',
		classification: 'search',
		intendedReleasePosture: 'allow-search',
		notes: 'ChatGPT Search crawler; distinct from GPTBot training.',
	},
	{
		name: 'PerplexityBot',
		userAgentHint: 'PerplexityBot',
		classification: 'search',
		intendedReleasePosture: 'allow-search',
		notes: 'Validate WAF/CDN allowlists at release; cannot verify locally.',
	},
	{
		name: 'GPTBot',
		userAgentHint: 'GPTBot',
		classification: 'training',
		intendedReleasePosture: 'owner-decision',
		notes:
			'Proposed post-release opt-out (training, not Search). Site-wide robots/CDN change requires explicit owner approval before apply. Not changed in 3E.1.',
	},
	{
		name: 'Google-Extended',
		userAgentHint: 'Google-Extended',
		classification: 'training',
		intendedReleasePosture: 'owner-decision',
		notes:
			'Proposed post-release opt-out. Does not control Google Search ranking. Site-wide implications — owner approval required before apply. Not changed in 3E.1.',
	},
]

/**
 * Owner-accepted intended post-release search posture (3E.1 finalization).
 * Training-bot opt-outs remain proposed until a site-wide robots change is approved.
 */
export const SHIFT_WORK_POST_RELEASE_SEARCH_CRAWLERS = [
	'Googlebot',
	'Bingbot',
	'OAI-SearchBot',
	'PerplexityBot',
] as const

export const SHIFT_WORK_PROPOSED_TRAINING_OPTOUTS = [
	'GPTBot',
	'Google-Extended',
] as const

export interface IndexNowReleaseRequirements {
	/** Historical Phase 3E.1 posture — IndexNow was not shipped then. */
	enabledInPhase3E1: false
	requiresApprovedPublishGate: true
	complementsSitemapDoesNotReplace: true
	noGuaranteedIndexing: true
	/**
	 * Phase 8D.3 search-discovery: production key file + submit script are
	 * authorized for the 59 release-approved Shift Work canonicals only.
	 */
	productionIntegrationAuthorized: true
	notes: string
}

export const SHIFT_WORK_INDEXNOW_REQUIREMENTS: IndexNowReleaseRequirements = {
	enabledInPhase3E1: false,
	requiresApprovedPublishGate: true,
	complementsSitemapDoesNotReplace: true,
	noGuaranteedIndexing: true,
	productionIntegrationAuthorized: true,
	notes:
		'Phase 8D.3: submit only release-approved Shift Work canonicals via api.indexnow.org after the public key file is live. Never submit candidate, staging, noindex, or personalized URLs. Acceptance ≠ indexed.',
}

/** Locally unverifiable production concerns for the architecture report. */
export const SHIFT_WORK_CDN_WAF_UNVERIFIED_LOCALLY = [
	'Whether production CDN/WAF blocks lesser-known AI search crawlers',
	'Whether bot challenge pages interfere with OAI-SearchBot or PerplexityBot',
	'Live robots.txt / headers on first-calc.com vs this branch until deploy',
] as const
