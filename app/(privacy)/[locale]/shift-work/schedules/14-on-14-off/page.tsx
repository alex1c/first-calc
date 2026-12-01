import type { Metadata } from 'next'
import { PatternSchedulePage } from '@/components/shift-work/seo/pattern-schedule-page'
import { generateShiftWorkPageMetadata } from '@/lib/shift-work/seo/generate-page-metadata'

type PageProps = {
	params: { locale: string }
}

export async function generateMetadata ({
	params,
}: PageProps): Promise<Metadata> {
	return generateShiftWorkPageMetadata('SW-SCH-14-14', params.locale)
}

export default function Page ({ params }: PageProps) {
	return <PatternSchedulePage locale={params.locale} slug="14-on-14-off" />
}