/**
 * Morse JSON-LD builders (Phase W4).
 *
 * Structured data must mirror visible content. No fabricated ratings,
 * reviews, or author credentials. FAQ items must match on-page answers.
 */

import type { BreadcrumbItem } from '@/lib/navigation/breadcrumbs'
import { getSiteOrigin } from '@/lib/site-url'
import { serializeStructuredData } from '@/lib/structured-data'
import type { MorseSeoPage } from './types'

export type JsonLdRecord = Record<string, unknown>

export function buildMorseBreadcrumbListJsonLd (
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
 * WebApplication for the hub and interactive tools only.
 */
export function buildMorseWebApplicationJsonLd (input: {
	page: MorseSeoPage
	name: string
	description: string
	canonicalUrl: string
	inLanguage: string
}): JsonLdRecord | null {
	if (input.page.pageType !== 'tool' && input.page.pageType !== 'hub') {
		return null
	}

	return {
		'@context': 'https://schema.org',
		'@type': 'WebApplication',
		name: input.name,
		description: input.description,
		url: input.canonicalUrl,
		inLanguage: input.inLanguage,
		applicationCategory: 'EducationalApplication',
		operatingSystem: 'Web',
		offers: {
			'@type': 'Offer',
			price: '0',
			priceCurrency: 'USD',
		},
	}
}

export function buildMorseFaqPageJsonLd (
	faqs: readonly { question: string; answer: string }[],
	inLanguage?: string,
): JsonLdRecord | null {
	if (faqs.length === 0) return null
	return {
		'@context': 'https://schema.org',
		'@type': 'FAQPage',
		...(inLanguage ? { inLanguage } : {}),
		mainEntity: faqs.map((item) => ({
			'@type': 'Question',
			name: item.question,
			acceptedAnswer: {
				'@type': 'Answer',
				text: item.answer,
			},
		})),
	}
}

export function serializeMorseJsonLd (value: JsonLdRecord): string {
	return serializeStructuredData(value)
}
