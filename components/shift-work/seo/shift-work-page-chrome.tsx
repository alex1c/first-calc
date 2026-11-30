/**
 * Shared SSR chrome for Shift Work SEO pages (Phase 3E.2A).
 */

import { Breadcrumbs } from '@/components/navigation/breadcrumbs'
import {
	buildArticleJsonLd,
	buildBreadcrumbListJsonLd,
	buildWebApplicationJsonLd,
	getShiftWorkBreadcrumbs,
	requireShiftWorkSeoPage,
	serializeShiftWorkJsonLd,
	type ShiftWorkPageId,
} from '@/lib/shift-work/seo'
import { resolveArticleDateModified } from '@/lib/shift-work/seo/iso-date'
import { localeUrl } from '@/lib/site-url'

export function ShiftWorkBreadcrumbs ({ pageId }: { pageId: ShiftWorkPageId }) {
	const items = getShiftWorkBreadcrumbs('en', pageId)
	return (
		<div className="mx-auto max-w-6xl px-4 pt-4">
			<Breadcrumbs items={items} />
		</div>
	)
}

export function ShiftWorkJsonLd ({
	pageId,
	variant,
}: {
	pageId: ShiftWorkPageId
	variant: 'tool' | 'article'
}) {
	const page = requireShiftWorkSeoPage(pageId)
	const crumbs = getShiftWorkBreadcrumbs('en', pageId)
	const canonical = localeUrl('en', page.route)
	const breadcrumb = buildBreadcrumbListJsonLd(crumbs)
	const primary =
		variant === 'tool'
			? buildWebApplicationJsonLd({
					page,
					name: page.titleFallback,
					description: page.descriptionFallback,
					canonicalUrl: canonical,
				})
			: buildArticleJsonLd({
					page,
					headline: page.breadcrumbLabelFallback,
					description: page.descriptionFallback,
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
