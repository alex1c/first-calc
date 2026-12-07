/**
 * Server-rendered Morse JSON-LD (Phase W4 / W4.1).
 * BreadcrumbList, WebApplication, and FAQPage mirror visible SSR content.
 */

import type { Dictionary } from '@/lib/i18n'
import { createT } from '@/lib/i18n'
import { toBcp47LanguageTag } from '@/lib/i18n'
import type { MorseUiLocale } from '@/lib/morse-code/paths'
import { localeUrl } from '@/lib/site-url'
import {
	buildMorseBreadcrumbListJsonLd,
	buildMorseFaqPageJsonLd,
	buildMorseWebApplicationJsonLd,
	getMorseBreadcrumbs,
	morsePrivetExamplePattern,
	morseSosExamplePattern,
	morseTimingFacts,
	requireMorseSeoPage,
	serializeMorseJsonLd,
	type MorseFaqItem,
	type MorseSeoPageId,
} from '@/lib/morse-code/seo'

const SEO_PAGE_KEYS: Record<MorseSeoPageId, string> = {
	'MC-HUB': 'hub',
	'MC-TR': 'translator',
	'MC-AB': 'alphabet',
	'MC-AU': 'audio',
	'MC-TRN': 'trainer',
	'MC-PR': 'practice',
	'MC-KOCH': 'koch',
	'MC-FARN': 'farnsworth',
}

function interpolateFaq (
	faqs: readonly MorseFaqItem[],
): MorseFaqItem[] {
	const sos = morseSosExamplePattern()
	const privet = morsePrivetExamplePattern()
	const timing = morseTimingFacts(20)
	const values: Record<string, string | number> = {
		pattern: sos,
		sos,
		privet,
		wpm: timing.characterWpm,
		unitMs: Number(timing.unitMs.toFixed(2)),
	}
	const replace = (template: string) =>
		template.replace(/\{(\w+)\}/g, (match, key: string) =>
			key in values ? String(values[key]) : match,
		)
	return faqs.map((item) => ({
		question: replace(item.question),
		answer: replace(item.answer),
	}))
}

export function MorseJsonLd ({
	pageId,
	locale,
	faqs,
	dict,
}: {
	pageId: MorseSeoPageId
	locale: MorseUiLocale
	faqs: readonly MorseFaqItem[]
	dict: Dictionary
}) {
	const page = requireMorseSeoPage(pageId)
	const crumbs = getMorseBreadcrumbs(locale, pageId)
	const canonical = localeUrl(locale, page.route)
	const t = createT(dict)
	const pageKey = SEO_PAGE_KEYS[pageId]
	const titleFromDict = t(`morse-code.seo.${pageKey}.title`)
	const descFromDict = t(`morse-code.seo.${pageKey}.description`)
	const name =
		titleFromDict && !titleFromDict.includes('morse-code.seo.')
			? titleFromDict
			: page.localizedTitleFallback[locale] || page.titleFallback
	const description =
		descFromDict && !descFromDict.includes('morse-code.seo.')
			? descFromDict
			: page.localizedDescriptionFallback[locale] ||
				page.descriptionFallback
	const inLanguage = toBcp47LanguageTag(locale)
	const breadcrumb = buildMorseBreadcrumbListJsonLd(crumbs)
	if (breadcrumb) {
		breadcrumb.inLanguage = inLanguage
	}
	const application = buildMorseWebApplicationJsonLd({
		page,
		name,
		description,
		canonicalUrl: canonical,
		inLanguage,
	})
	const faq = buildMorseFaqPageJsonLd(interpolateFaq(faqs), inLanguage)

	return (
		<>
			{breadcrumb ? (
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{
						__html: serializeMorseJsonLd(breadcrumb),
					}}
				/>
			) : null}
			{application ? (
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{
						__html: serializeMorseJsonLd(application),
					}}
				/>
			) : null}
			{faq ? (
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{
						__html: serializeMorseJsonLd(faq),
					}}
				/>
			) : null}
		</>
	)
}
