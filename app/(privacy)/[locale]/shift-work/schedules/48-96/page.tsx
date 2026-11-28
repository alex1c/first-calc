import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PatternLanding } from '@/components/shift-work/seo/pattern-landing'
import { locales, type Locale } from '@/lib/i18n'
import { buildShiftWorkMetadataById } from '@/lib/shift-work/seo'

type PageProps = {
	params: { locale: string }
}

export const metadata: Metadata = buildShiftWorkMetadataById('en', 'SW-SCH-48-96')

export default function FortyEightNinetySixPage ({ params }: PageProps) {
	if (params.locale !== 'en' || !locales.includes(params.locale as Locale)) {
		notFound()
	}

	return (
		<PatternLanding
			copy={{
				pageId: 'SW-SCH-48-96',
				presetId: '48-on-96-off',
				slugPath: '/shift-work/schedules/48-96',
				h1: '48/96 shift schedule calendar',
				definition:
					'In everyday language, a 48/96 schedule is a nominal 48-hour duty followed by about 96 hours off. First Calc’s verified example uses a six-day repeating cycle: one 48-hour duty start, then five cycle positions without a new start. Civil-time math, overnight carry, and daylight-saving rules decide which calendar dates actually contain work and how long the continuous rest interval is. This is a generic planning example — not a certified platoon calendar for any agency.',
				dutyNotes: [
					'Assignment start: the civil date when the 48-hour duty begins.',
					'Cycle position without a new assignment: a slot in the repeating pattern where no new duty starts. That does not automatically mean the calendar date is a full day off — a long duty that started earlier can still occupy that date.',
					'Calendar date occupied by work (day with work): any civil date overlapped by a resolved work interval, including carry from a multi-day duty.',
					'Fully free calendar date (full day off): a civil date with no work interval overlap at all.',
					'Continuous elapsed rest interval: wall-clock time from duty end to the next duty start in the schedule timezone (about 96 hours in the UTC public example with this preset). Start-to-start spacing is longer because it includes the duty itself.',
					'Nominal hours: 48 hours for the duty position in the verified preset. Elapsed hours follow timezone resolution and can differ across DST transitions.',
				],
				useCases: [
					'Seeing how a 48-hour duty occupies multiple calendar dates',
					'Comparing assignment starts with days that contain work for a stated 2027 example',
					'Teaching the difference between cycle positions without a new start and full days off',
				],
				limitations: [
					'Not an official fire, EMS, or industrial roster.',
					'Crew labels and platoon letters are illustrative offsets only.',
					'No medical or wellness claims about 48/96 rotations.',
				],
				faqs: [
					{
						question: 'Is every agency’s 48/96 identical?',
						answer:
							'No. Start times, platoon offsets, and local exceptions vary. First Calc only publishes the explicit verified cycle defined for this tool.',
					},
					{
						question:
							'Are the five “off” cycle positions always full days off?',
						answer:
							'No. They mean no new duty starts on those cycle slots. A 48-hour duty that began on an earlier day can still occupy the next calendar date(s). Use days with work and full days off in the statistics — not cycle off positions alone.',
					},
				],
				relatedIds: [
					'SW-SCH-INDEX',
					'SW-SCH-24-48',
					'SW-002',
					'SW-METHODOLOGY',
				],
			}}
		/>
	)
}
