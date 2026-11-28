import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PatternLanding } from '@/components/shift-work/seo/pattern-landing'
import { locales, type Locale } from '@/lib/i18n'
import { buildShiftWorkMetadataById } from '@/lib/shift-work/seo'

type PageProps = {
	params: { locale: string }
}

export const metadata: Metadata = buildShiftWorkMetadataById('en', 'SW-SCH-24-48')

export default function TwentyFourFortyEightPage ({ params }: PageProps) {
	if (params.locale !== 'en' || !locales.includes(params.locale as Locale)) {
		notFound()
	}

	return (
		<PatternLanding
			copy={{
				pageId: 'SW-SCH-24-48',
				presetId: '24-on-48-off',
				slugPath: '/shift-work/schedules/24-48',
				h1: '24/48 shift schedule calendar',
				definition:
					'A 24/48-style rotation is often described as a 24-hour duty followed by about 48 hours off. First Calc’s verified example uses a three-day cycle: one 24-hour duty start, then two cycle positions without a new start. Overnight carry and timezone rules decide which calendar dates contain work. Treat this as a generic verified example — not an official department roster. Real agencies may use different start times, crew labels, or Kelly days.',
				dutyNotes: [
					'Assignment start: the civil date when the 24-hour duty begins.',
					'Cycle position without a new assignment: no new duty starts on that cycle slot. It is not automatically a full day off if an overnight duty from the previous day is still running.',
					'Calendar date occupied by work (day with work): every civil date the duty interval overlaps, including carry past midnight.',
					'Fully free calendar date (full day off): a civil date with no work overlap.',
					'Continuous elapsed rest: wall-clock time from duty end to the next duty start in the schedule timezone.',
					'Nominal hours: 24 hours for the duty position. Elapsed hours follow timezone resolution and can change with DST.',
				],
				useCases: [
					'Visualizing how a 24-hour duty can span two calendar dates',
					'Counting assignment starts versus days with work in a year example',
					'Explaining crew phasing with cycle offset (without claiming a specific agency roster)',
				],
				limitations: [
					'Not an official fire department, EMS, or municipal schedule.',
					'Does not encode leave banks, swaps, Kelly days, or overtime rules.',
					'No health or recovery claims are made about this rotation.',
				],
				faqs: [
					{
						question: 'Why can days with work exceed assignment starts?',
						answer:
							'A duty that starts on one civil date can continue past midnight and occupy the next calendar date. Statistics count assignment starts and days with work separately.',
					},
					{
						question: 'Are cycle “off” positions always full days off?',
						answer:
							'Not always. They mean no new start on that cycle slot. Check days with work and full days off for the calendar truth.',
					},
				],
				relatedIds: [
					'SW-SCH-INDEX',
					'SW-SCH-48-96',
					'SW-002',
					'SW-METHODOLOGY',
				],
			}}
		/>
	)
}
