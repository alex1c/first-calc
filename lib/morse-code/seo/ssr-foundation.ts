/**
 * SSR / AEO / GEO content contracts for Morse pages (Phase W4).
 *
 * Public content — definitions, methodology, engine tables, FAQ, breadcrumbs —
 * is server-rendered. Interactive conversion and playback stay in client islands.
 */

export const MORSE_CLIENT_ISLAND_BOUNDARIES = {
	translatorForm: 'client',
	alphabetSearch: 'client',
	audioPlayback: 'client',
	shareControl: 'client',
	publicH1AndDefinitions: 'server',
	engineGeneratedTables: 'server',
	faqAndMethodology: 'server',
	breadcrumbsAndInternalLinks: 'server',
	jsonLd: 'server',
} as const

export interface MorseFaqItem {
	question: string
	answer: string
}

export interface MorseSectionCopy {
	heading: string
	body: string
}

type SeoDict = Record<string, unknown>

function asRecord (value: unknown): SeoDict | undefined {
	if (!value || typeof value !== 'object' || Array.isArray(value)) {
		return undefined
	}
	return value as SeoDict
}

export function readSeoString (
	dict: SeoDict,
	path: string,
): string | undefined {
	const parts = path.split('.')
	let cursor: unknown = dict
	for (const part of parts) {
		const record = asRecord(cursor)
		if (!record) return undefined
		cursor = record[part]
	}
	return typeof cursor === 'string' && cursor.trim() ? cursor.trim() : undefined
}

export function readSeoFaq (
	dict: SeoDict,
	pageKey: string,
): MorseFaqItem[] {
	const seo = asRecord(dict['morse-code'])
	const seoNs = asRecord(seo?.seo)
	const page = asRecord(seoNs?.[pageKey])
	const faqs = page?.faq
	if (!Array.isArray(faqs)) return []
	return faqs.flatMap((item) => {
		const record = asRecord(item)
		if (
			typeof record?.question === 'string' &&
			typeof record?.answer === 'string' &&
			record.question.trim() &&
			record.answer.trim()
		) {
			return [
				{
					question: record.question.trim(),
					answer: record.answer.trim(),
				},
			]
		}
		return []
	})
}

export function readSeoSections (
	dict: SeoDict,
	pageKey: string,
): MorseSectionCopy[] {
	const seo = asRecord(dict['morse-code'])
	const seoNs = asRecord(seo?.seo)
	const page = asRecord(seoNs?.[pageKey])
	const sections = page?.sections
	if (!Array.isArray(sections)) return []
	return sections.flatMap((item) => {
		const record = asRecord(item)
		if (
			typeof record?.heading === 'string' &&
			typeof record?.body === 'string' &&
			record.heading.trim() &&
			record.body.trim()
		) {
			return [
				{
					heading: record.heading.trim(),
					body: record.body.trim(),
				},
			]
		}
		return []
	})
}
