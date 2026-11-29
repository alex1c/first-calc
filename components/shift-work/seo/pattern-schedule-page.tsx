/**
 * Thin EN-only server page shell for verified pattern landings.
 */

import { notFound } from 'next/navigation'
import { PatternLanding } from '@/components/shift-work/seo/pattern-landing'
import { locales, type Locale } from '@/lib/i18n'
import { PATTERN_PAGE_COPY } from '@/lib/shift-work/seo/pattern-page-copy'

export function PatternSchedulePage ({
	locale,
	slug,
}: {
	locale: string
	slug: keyof typeof PATTERN_PAGE_COPY
}) {
	if (locale !== 'en' || !locales.includes(locale as Locale)) {
		notFound()
	}
	const copy = PATTERN_PAGE_COPY[slug]
	if (!copy) {
		notFound()
	}
	return <PatternLanding copy={copy} />
}
