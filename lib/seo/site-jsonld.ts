/**
 * Sitewide Organization and WebSite JSON-LD.
 *
 * Only truthful, already-public identity fields are emitted. Do not add
 * ratings, awards, authors, founding claims, or social profiles that the
 * site does not currently publish.
 */

import type { RoutingLocale } from '@/lib/i18n'
import { toBcp47LanguageTag } from '@/lib/i18n'
import { getSiteOrigin } from '@/lib/site-url'
import { serializeStructuredData } from '@/lib/structured-data'

export type JsonLdRecord = Record<string, unknown>

/** Stable site name used in titles, About copy, and schema. */
export const SITE_NAME = 'First Calc'

/**
 * Organization entity for the public website.
 * No logo, sameAs, or credential fields are invented here.
 */
export function buildOrganizationJsonLd (): JsonLdRecord {
	return {
		'@context': 'https://schema.org',
		'@type': 'Organization',
		name: SITE_NAME,
		url: getSiteOrigin(),
	}
}

/**
 * WebSite entity for the public website.
 * `inLanguage` is optional and only set when a concrete page locale is known.
 */
export function buildWebSiteJsonLd (
	locale?: RoutingLocale,
): JsonLdRecord {
	return {
		'@context': 'https://schema.org',
		'@type': 'WebSite',
		name: SITE_NAME,
		url: getSiteOrigin(),
		...(locale ? { inLanguage: toBcp47LanguageTag(locale) } : {}),
	}
}

/** Serialize JSON-LD with the same HTML escaping used elsewhere. */
export function serializeSiteJsonLd (value: JsonLdRecord): string {
	return serializeStructuredData(value)
}
