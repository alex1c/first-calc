import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PatternLanding } from '@/components/shift-work/seo/pattern-landing'
import { locales, type Locale } from '@/lib/i18n'
import { buildShiftWorkMetadataById } from '@/lib/shift-work/seo'

type PageProps = {
	params: { locale: string }
}

export const metadata: Metadata = buildShiftWorkMetadataById('en', 'SW-SCH-4-4')

export default function FourOnFourOffPage ({ params }: PageProps) {
	if (params.locale !== 'en' || !locales.includes(params.locale as Locale)) {
		notFound()
	}

	return (
		<PatternLanding
			copy={{
				pageId: 'SW-SCH-4-4',
				presetId: '4-on-4-off',
				slugPath: '/shift-work/schedules/4-on-4-off',
				h1: '4 on 4 off shift schedule calendar',
				definition:
					'A 4 on / 4 off schedule is an eight-day rotating cycle with four consecutive work starts followed by four positions without a new start. In First Calc’s verified example, on-days are 12-hour duties starting at 08:00 unless you customize the cycle.',
				dutyNotes: [
					'Assignment start: each on-day civil date where a 12-hour duty begins.',
					'Days with work: civil dates overlapped by a work interval (same as starts for this daytime 12-hour example when duties fit inside one civil day).',
					'Full days off: civil dates with no work overlap — typically the four off positions when duties do not carry overnight.',
				],
				useCases: [
					'Planning weekends and appointments across an eight-day rotation',
					'Comparing how many full days off a year contains for a stated first day of cycle',
					'Explaining a repeating on/off pattern to a household or partner',
				],
				limitations: [
					'Local workplaces may use different lengths, start times, or crew offsets.',
					'This is not payroll, overtime, or labor-law advice.',
					'Annual statistics shown on this page are for the fixed public example only.',
				],
				faqs: [
					{
						question: 'Is 4 on 4 off the same as a Panama or Pitman roster?',
						answer:
							'Not automatically. Named industrial rotations vary. First Calc only ships verified explicit cycles; Panama and Pitman are not offered until independently checked.',
					},
					{
						question: 'Does every 4-on block include two weekends?',
						answer:
							'Not necessarily. Weekend overlap depends on the first day of cycle and how civil weeks align with the eight-day cycle.',
					},
				],
				relatedIds: [
					'SW-SCH-INDEX',
					'SW-002',
					'SW-003',
					'SW-SCH-24-48',
					'SW-METHODOLOGY',
				],
			}}
		/>
	)
}
