/**
 * Shared SSR chrome for Shift Work SEO pages (Phase 3E.2A / 6D).
 */

import { Breadcrumbs } from '@/components/navigation/breadcrumbs'
import type { RoutingLocale } from '@/lib/i18n'
import {
	buildArticleJsonLd,
	buildBreadcrumbListJsonLd,
	buildWebApplicationJsonLd,
	getShiftWorkBreadcrumbs,
	requireShiftWorkSeoPage,
	serializeShiftWorkJsonLd,
	type ShiftWorkPageId,
} from '@/lib/shift-work/seo'
import { resolveShiftWorkLocaleUrl } from '@/lib/shift-work/i18n/routes'
import { resolveArticleDateModified } from '@/lib/shift-work/seo/iso-date'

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

export function ShiftWorkJsonLd ({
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
	const name =
		page.localizedTitleFallback?.[locale] || page.titleFallback
	const description =
		page.localizedDescriptionFallback?.[locale] || page.descriptionFallback
	const breadcrumb = buildBreadcrumbListJsonLd(crumbs)
	const primary =
		variant === 'tool'
			? buildWebApplicationJsonLd({
					page,
					name,
					description,
					canonicalUrl: canonical,
				})
			: buildArticleJsonLd({
					page,
					headline:
						page.localizedBreadcrumbLabel?.[locale] ||
						page.breadcrumbLabelFallback,
					description,
					canonicalUrl: canonical,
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
