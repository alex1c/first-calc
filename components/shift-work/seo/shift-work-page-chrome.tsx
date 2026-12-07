/**
 * Shared SSR chrome for Shift Work SEO pages (Phase 3E.2A / 6D).
 */

import { Breadcrumbs } from '@/components/navigation/breadcrumbs'
import { toBcp47LanguageTag, type RoutingLocale } from '@/lib/i18n'
import {
	buildArticleJsonLd,
	buildBreadcrumbListJsonLd,
	buildWebApplicationJsonLd,
	getShiftWorkBreadcrumbs,
	requireShiftWorkSeoPage,
	resolveShiftWorkBreadcrumbLabel,
	serializeShiftWorkJsonLd,
	type ShiftWorkPageId,
} from '@/lib/shift-work/seo'
import { resolveShiftWorkLocaleUrl } from '@/lib/shift-work/i18n/routes'
import { resolveArticleDateModified } from '@/lib/shift-work/seo/iso-date'
import { resolveShiftWorkSeoCopy } from '@/lib/shift-work/seo/resolve-page-copy'

export function ShiftWorkBreadcrumbs ({
	pageId,
	locale = 'en',
}: {
	pageId: ShiftWorkPageId
	locale?: RoutingLocale
}) {
	const items = getShiftWorkBreadcrumbs(locale, pageId)
	return (
		<div className="mx-auto max-w-6xl px-4 pt-4">
			<Breadcrumbs items={items} />
		</div>
	)
}

export async function ShiftWorkJsonLd ({
	pageId,
	variant,
	locale = 'en',
}: {
	pageId: ShiftWorkPageId
	variant: 'tool' | 'article'
	locale?: RoutingLocale
}) {
	const page = requireShiftWorkSeoPage(pageId)
	const crumbs = getShiftWorkBreadcrumbs(locale, pageId)
	const canonical = resolveShiftWorkLocaleUrl(page, locale)
	// Use the same locale SEO dictionary as generateMetadata so pt-BR/de
	// schema names are not left on the English registry fallback.
	const copy = await resolveShiftWorkSeoCopy(page, locale)
	const inLanguage = toBcp47LanguageTag(locale)
	const breadcrumb = buildBreadcrumbListJsonLd(crumbs)
	const primary =
		variant === 'tool'
			? buildWebApplicationJsonLd({
					page,
					name: copy.title,
					description: copy.description,
					canonicalUrl: canonical,
					inLanguage,
				})
			: buildArticleJsonLd({
					page,
					headline: resolveShiftWorkBreadcrumbLabel(page, locale),
					description: copy.description,
					canonicalUrl: canonical,
					inLanguage,
					// contentRevision is governance-only — never emit as dateModified.
					dateModified: resolveArticleDateModified(page.contentModifiedAt),
				})

	return (
		<>
			{breadcrumb && (
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{
						__html: serializeShiftWorkJsonLd(breadcrumb),
					}}
				/>
			)}
			{primary && (
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{
						__html: serializeShiftWorkJsonLd(primary),
					}}
				/>
			)}
		</>
	)
}
