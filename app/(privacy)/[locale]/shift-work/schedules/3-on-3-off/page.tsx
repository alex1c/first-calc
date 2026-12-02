import type { Metadata } from 'next'
import { PatternSchedulePage } from '@/components/shift-work/seo/pattern-schedule-page'
import { generateShiftWorkPageMetadata } from '@/lib/shift-work/seo/generate-page-metadata'

type PageProps = {
	params: { locale: string }
}

export async function generateMetadata ({
	params,
}: PageProps): Promise<Metadata> {
	return generateShiftWorkPageMetadata('SW-SCH-3-3', params.locale)
}

export default function Page ({ params }: PageProps) {
	return <PatternSchedulePage locale={params.locale} slug="3-on-3-off" />
}