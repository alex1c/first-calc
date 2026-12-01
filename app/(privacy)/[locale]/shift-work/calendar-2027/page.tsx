import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { HardNavLink } from '@/components/hard-nav-link'
import { ShiftCalendarApp } from '@/components/shift-work/shift-calendar-app'
import { EngineStatsPanel } from '@/components/shift-work/seo/engine-stats-panel'
import { ImplementedShiftWorkLinks } from '@/components/shift-work/seo/implemented-links'
import {
	ShiftWorkBreadcrumbs,
	ShiftWorkJsonLd,
} from '@/components/shift-work/seo/shift-work-page-chrome'
import { YearComparisonTable } from '@/components/shift-work/seo/year-comparison-table'
import { FifoRosterComparisonTable } from '@/components/shift-work/seo/fifo-roster-comparison-table'
import { requireImplementedShiftWorkLocale } from '@/lib/shift-work/i18n/access'
import { buildShiftWorkMetadataById } from '@/lib/shift-work/seo'
import { loadShiftWorkUiDictionary } from '@/lib/shift-work/load-shift-work-ui-dict'
import { PUBLIC_EXAMPLE } from '@/lib/shift-work/seo/public-examples'

type PageProps = {
	params: { locale: string }
}

export const metadata: Metadata = buildShiftWorkMetadataById('en', 'SW-003')

export default async function ShiftWorkCalendar2027Page ({ params }: PageProps) {
	const locale = requireImplementedShiftWorkLocale('SW-003', params.locale)
	if (!locale) {
		notFound()
	}

	const initialDict = await loadShiftWorkUiDictionary(locale)

	return (
		<>
			<ShiftWorkJsonLd pageId="SW-003" variant="tool" />
			<ShiftWorkBreadcrumbs pageId="SW-003" />
			<article className="space-y-6 pb-12">
				<header className="mx-auto max-w-6xl space-y-2 px-4 pt-2">
					<h1 className="text-3xl font-semibold tracking-tight text-slate-900">
						Shift Work Calendar 2027
					</h1>
					<p className="max-w-3xl text-base text-slate-700">
						Plan rotating shifts for calendar year 2027. The interactive tool
						defaults to year view. Fixed public examples below use one shared
						setup so you can compare patterns; your interactive results can differ
						when you change settings.
					</p>
				</header>

				<section
					className="mx-auto max-w-6xl space-y-2 px-4"
					aria-labelledby="setup-2027"
				>
					<h2
						id="setup-2027"
						className="text-xl font-semibold text-slate-900"
					>
						Quick setup for 2027
					</h2>
					<ol className="list-decimal space-y-1 pl-5 text-sm text-slate-700">
						<li>
							Pick a verified pattern (defaults to 4 on 4 off) or open a dedicated
							pattern page linked below.
						</li>
						<li>
							Set the first day of cycle so position 1 matches a real work start
							you know.
						</li>
						<li>
							Choose the timezone that matches how your workplace records start
							times. Daylight-saving rules can change elapsed hours.
						</li>
						<li>
							Use year view to scan 2027, then date lookup for a specific day.
							Overrides cover one-off swaps without rewriting the whole cycle.
						</li>
					</ol>
					<p className="text-sm text-slate-600">
						Shared public-example assumptions: first day of cycle{' '}
						{PUBLIC_EXAMPLE.anchorDate}, timezone {PUBLIC_EXAMPLE.timezone},
						offset {PUBLIC_EXAMPLE.cycleOffset}. Changing any of these changes
						annual counts — they are not the same for every person on a pattern.
					</p>
				</section>

				<section aria-label="Interactive 2027 calendar">
					<ShiftCalendarApp
						initialPresetId="4-on-4-off"
						initialAnchorDate={PUBLIC_EXAMPLE.anchorDate}
						initialTimezone={PUBLIC_EXAMPLE.timezone}
						initialYear={2027}
						initialMonth={1}
						initialView="year"
						sharePath="/shift-work/calendar-2027"
						showPageHeader={false}
						initialDict={initialDict}
					/>
				</section>

				<section className="mx-auto max-w-6xl space-y-6 px-4">
					<YearComparisonTable />

					<p className="text-sm text-slate-600">
						Pattern durations differ (12 h vs 24 h vs 48 h). The comparison shows
						each pattern on its own terms — it is not a normalized hours race.
						Open a pattern page for cycle detail:{' '}
						<HardNavLink
							href="/shift-work/schedules/4-on-4-off"
							className="font-medium text-sky-800 underline-offset-2 hover:underline"
						>
							4 on 4 off
						</HardNavLink>
						,{' '}
						<HardNavLink
							href="/shift-work/schedules/24-48"
							className="font-medium text-sky-800 underline-offset-2 hover:underline"
						>
							24/48
						</HardNavLink>
						,{' '}
						<HardNavLink
							href="/shift-work/schedules/48-96"
							className="font-medium text-sky-800 underline-offset-2 hover:underline"
						>
							48/96
						</HardNavLink>
						.
					</p>

					<EngineStatsPanel
						presetId="4-on-4-off"
						title="Fixed public example — 4 on 4 off in 2027"
					/>

					<section className="space-y-2" aria-labelledby="anchor-effects">
						<h2
							id="anchor-effects"
							className="text-xl font-semibold text-slate-900"
						>
							Why your year totals may differ
						</h2>
						<ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
							<li>
								<strong>First day of cycle:</strong> shifts which cycle position
								lands on 1 January and which weekends fall inside work blocks.
							</li>
							<li>
								<strong>Cycle offset:</strong> slides the pattern without changing
								the stated first day — useful for crew phasing examples.
							</li>
							<li>
								<strong>Timezone:</strong> changes wall-clock resolution for
								overnight and multi-day duties, including DST transitions.
							</li>
						</ul>
					</section>

					<section className="space-y-3" aria-labelledby="fifo-2027">
						<h2
							id="fifo-2027"
							className="text-xl font-semibold text-slate-900"
						>
							FIFO roster planning for 2027
						</h2>
						<p className="text-sm text-slate-700">
							Australian FIFO workers often plan even-time roster cycles as
							on-site and home swings (weeks on / weeks off). The comparison
							below uses the same shared 2027 public-example assumptions as the
							FIFO tools. On-site presence is not continuous working time —
							each on-site day is a 12-hour planning interval in these examples.
						</p>
						<FifoRosterComparisonTable />
						<p className="text-sm text-slate-700">
							Open the dedicated{' '}
							<HardNavLink
								href="/shift-work/fifo/calendar"
								className="font-medium text-sky-800 underline-offset-2 hover:underline"
							>
								FIFO roster calendar
							</HardNavLink>{' '}
							for site/home vocabulary, editable 8/6 and 14/7 templates, and
							year view defaults tuned for long swings.
						</p>
					</section>

					<ImplementedShiftWorkLinks
						ids={[
							'SW-001',
							'SW-002',
							'SW-FIFO-HUB',
							'SW-FIFO-TOOL',
							'SW-SCH-INDEX',
							'SW-SCH-14-14',
							'SW-SCH-7-7',
							'SW-SCH-4-4',
							'SW-METHODOLOGY',
						]}
					/>
				</section>
			</article>
		</>
	)
}
