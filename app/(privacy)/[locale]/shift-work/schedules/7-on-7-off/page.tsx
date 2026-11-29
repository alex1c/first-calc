import type { Metadata } from 'next'
import { PatternSchedulePage } from '@/components/shift-work/seo/pattern-schedule-page'
import { buildShiftWorkMetadataById } from '@/lib/shift-work/seo'

type PageProps = {
	params: { locale: string }
}

export const metadata: Metadata = buildShiftWorkMetadataById('en', 'SW-SCH-7-7')

export default function Page ({ params }: PageProps) {
	return <PatternSchedulePage locale={params.locale} slug="7-on-7-off" />
}
