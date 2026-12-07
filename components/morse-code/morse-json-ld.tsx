/**
 * Server-rendered Morse JSON-LD (Phase W4).
 * BreadcrumbList, WebApplication, and FAQPage mirror visible SSR content.
 */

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
}: {
	pageId: MorseSeoPageId
	locale: MorseUiLocale
	faqs: readonly MorseFaqItem[]
}) {
	const page = requireMorseSeoPage(pageId)
	const crumbs = getMorseBreadcrumbs(locale, pageId)
	const canonical = localeUrl(locale, page.route)
	const name =
		page.localizedTitleFallback[locale] || page.titleFallback
	const description =
		page.localizedDescriptionFallback[locale] ||
		page.descriptionFallback
	const breadcrumb = buildMorseBreadcrumbListJsonLd(crumbs)
	const application = buildMorseWebApplicationJsonLd({
		page,
		name,
		description,
		canonicalUrl: canonical,
	})
	const faq = buildMorseFaqPageJsonLd(interpolateFaq(faqs))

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
