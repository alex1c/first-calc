import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ShiftCalendarApp } from '@/components/shift-work/shift-calendar-app'
import { locales, type Locale } from '@/lib/i18n'

type PageProps = {
	params: { locale: string }
}

export const metadata: Metadata = {
	title: 'Shift Work Calendar | First Calc',
	description:
		'Build a rotating shift pattern and see work days, free days, and overnight occupancy on a clear calendar.',
	robots: { index: false, follow: false },
}

export default function ShiftWorkCalendarPage ({ params }: PageProps) {
	if (params.locale !== 'en' || !locales.includes(params.locale as Locale)) {
		notFound()
	}
	return <ShiftCalendarApp />
}
