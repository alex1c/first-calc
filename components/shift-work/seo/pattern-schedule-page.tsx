/**
 * Server page shell for verified pattern landings.
 * Locale access is registry-gated (Phase 6B) — incomplete locales 404.
 */

import { notFound } from 'next/navigation'
import { PatternLanding } from '@/components/shift-work/seo/pattern-landing'
import { requireImplementedShiftWorkLocale } from '@/lib/shift-work/i18n/access'
import { getShiftWorkSeoPageByRoute } from '@/lib/shift-work/seo/registry'
import type { ShiftWorkPageId } from '@/lib/shift-work/seo/types'
import { PATTERN_PAGE_COPY } from '@/lib/shift-work/seo/pattern-page-copy'

export function PatternSchedulePage ({
	locale,
	slug,
}: {
	locale: string
	slug: keyof typeof PATTERN_PAGE_COPY
}) {
	const route = `/shift-work/schedules/${slug}`
	const page = getShiftWorkSeoPageByRoute(route)
	const pageId = page?.id as ShiftWorkPageId | undefined
	if (!pageId || !requireImplementedShiftWorkLocale(pageId, locale)) {
		notFound()
	}
	const copy = PATTERN_PAGE_COPY[slug]
	if (!copy) {
		notFound()
	}
	return <PatternLanding copy={copy} />
}
