/**
 * Reusable Shift Work JSON-LD builders (Phase 3E.1).
 *
 * Structured data must mirror visible content. No fabricated ratings,
 * reviews, or author credentials. Rich-result eligibility is never assumed.
 */

import type { BreadcrumbItem } from '@/lib/navigation/breadcrumbs'
import { getSiteOrigin } from '@/lib/site-url'
import { serializeStructuredData } from '@/lib/structured-data'
import type { ShiftWorkSeoPage } from './types'

export type JsonLdRecord = Record<string, unknown>

export function buildBreadcrumbListJsonLd (
	items: BreadcrumbItem[],
): JsonLdRecord | null {
	if (items.length === 0) return null
	const origin = getSiteOrigin()
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: items.map((item, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: item.label,
			item: new URL(item.href, origin).toString(),
		})),
	}
}

/**
 * WebApplication / SoftwareApplication for actual interactive tools only.
 * Do not attach to pure editorial methodology pages.
 */
export function buildWebApplicationJsonLd (input: {
	page: ShiftWorkSeoPage
	name: string
	description: string
	canonicalUrl: string
	inLanguage?: string
}): JsonLdRecord | null {
	if (
		input.page.pageType !== 'tool' &&
		input.page.pageType !== 'hub' &&
		input.page.pageType !== 'schedule-pattern' &&
		input.page.pageType !== 'year-calendar' &&
		input.page.pageType !== 'profession'
	) {
		return null
	}

	return {
		'@context': 'https://schema.org',
		'@type': 'WebApplication',
		name: input.name,
		description: input.description,
		url: input.canonicalUrl,
		...(input.inLanguage ? { inLanguage: input.inLanguage } : {}),
		applicationCategory: 'LifestyleApplication',
		operatingSystem: 'Web',
		offers: {
			'@type': 'Offer',
			price: '0',
			priceCurrency: 'USD',
		},
	}
}

/**
 * Article schema for genuine methodology / research editorial pages.
 */
export function buildArticleJsonLd (input: {
	page: ShiftWorkSeoPage
	headline: string
	description: string
	canonicalUrl: string
	inLanguage?: string
	dateModified?: string
}): JsonLdRecord | null {
	if (
		input.page.pageType !== 'methodology' &&
		input.page.pageType !== 'research-hub' &&
		input.page.pageType !== 'research-study' &&
		input.page.pageType !== 'guide' &&
		input.page.pageType !== 'schedule-index' &&
		input.page.pageType !== 'compare-patterns' &&
		input.page.pageType !== 'profession'
	) {
		return null
	}

	return {
		'@context': 'https://schema.org',
		'@type': 'Article',
		headline: input.headline,
		description: input.description,
		mainEntityOfPage: input.canonicalUrl,
		url: input.canonicalUrl,
		...(input.inLanguage ? { inLanguage: input.inLanguage } : {}),
		...(input.dateModified
			? { dateModified: input.dateModified }
			: {}),
		isAccessibleForFree: true,
	}
}

export function serializeShiftWorkJsonLd (value: JsonLdRecord): string {
	return serializeStructuredData(value)
}
