import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ShiftCalendarApp } from '@/components/shift-work/shift-calendar-app'
import { locales, type Locale } from '@/lib/i18n'
import { buildShiftWorkMetadataById } from '@/lib/shift-work/seo'

type PageProps = {
	params: { locale: string }
}

// Personal calendar tool: registry indexabilityPolicy is "never" (noindex).
export const metadata: Metadata = buildShiftWorkMetadataById('en', 'SW-002')

export default function ShiftWorkCalendarPage ({ params }: PageProps) {
	if (params.locale !== 'en' || !locales.includes(params.locale as Locale)) {
		notFound()
	}
	return <ShiftCalendarApp />
}
