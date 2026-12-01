/**
 * Firefighter profession calendar tool (Phase 4B.1).
 *
 * Tool-first layout: short intro, interactive calendar, then methodology SEO.
 */

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { HardNavLink } from '@/components/hard-nav-link'
import { ShiftCalendarApp } from '@/components/shift-work/shift-calendar-app'
import { FirefighterCrewYearTable } from '@/components/shift-work/seo/firefighter-crew-year-table'
import { ImplementedShiftWorkLinks } from '@/components/shift-work/seo/implemented-links'
import {
	ShiftWorkBreadcrumbs,
	ShiftWorkJsonLd,
} from '@/components/shift-work/seo/shift-work-page-chrome'
import { requireImplementedShiftWorkLocale } from '@/lib/shift-work/i18n/access'
import { FIREFIGHTER_PRESET_IDS } from '@/lib/shift-work/firefighter/crew'
import { loadShiftWorkUiDictionary } from '@/lib/shift-work/load-shift-work-ui-dict'
import { buildShiftWorkMetadataById } from '@/lib/shift-work/seo'
import { PUBLIC_EXAMPLE } from '@/lib/shift-work/seo/public-examples'

type PageProps = {
	params: { locale: string }
}

export const metadata: Metadata = buildShiftWorkMetadataById('en', 'SW-FF-TOOL')

export default async function FirefighterCalendarPage ({ params }: PageProps) {
	const locale = requireImplementedShiftWorkLocale('SW-FF-TOOL', params.locale)
	if (!locale) {
		notFound()
	}

	const initialDict = await loadShiftWorkUiDictionary(locale)

	return (
		<>
			<ShiftWorkJsonLd pageId="SW-FF-TOOL" variant="tool" />
			<ShiftWorkBreadcrumbs pageId="SW-FF-TOOL" />
			<article className="mx-auto max-w-6xl space-y-5 px-4 pb-12 pt-2">
				<header className="max-w-3xl space-y-1">
					<h1 className="text-3xl font-semibold tracking-tight text-slate-900">
						Firefighter platoon calendar
					</h1>
					<p className="text-base text-slate-700">
						Plan 24/48, 48/96, and 24/72 duty examples with your crew. Private
						browser tool — not an official department roster.
					</p>
				</header>

				<section aria-label="Firefighter interactive calendar">
					<ShiftCalendarApp
						initialPresetId="24-on-48-off"
						initialAnchorDate={PUBLIC_EXAMPLE.anchorDate}
						initialCycleOffset={0}
						initialStartTime="08:00"
						initialTimezone={PUBLIC_EXAMPLE.timezone}
						initialYear={PUBLIC_EXAMPLE.year}
						initialView="month"
						sharePath="/shift-work/firefighter/calendar"
						showPageHeader={false}
						allowedPresetIds={FIREFIGHTER_PRESET_IDS}
						enableCrewPicker
						enableAllCrewOverview
						initialDict={initialDict}
					/>
				</section>

				<section className="max-w-3xl space-y-3" aria-labelledby="ff-tool-how">
					<h2
						id="ff-tool-how"
						className="text-xl font-semibold text-slate-900"
					>
						How to use this tool
					</h2>
					<ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
						<li>
							Pick a duty pattern, then choose Crew A, B, C, or D (24/72 only).
						</li>
						<li>
							Set the first day of cycle, start time, and timezone. Month and
							year views show duty starts, days with work, and fully free days.
						</li>
						<li>
							Overnight and multi-day duties can continue past midnight. Nominal
							rest spacing can differ from continuous elapsed rest across
							daylight saving — see{' '}
							<HardNavLink
								href="/shift-work/methodology"
								className="font-medium text-sky-800 underline-offset-2 hover:underline"
							>
								methodology
							</HardNavLink>
							.
						</li>
						<li>
							Share copies this public tool link only — never your personal
							settings. This is a planning aid, not an employer roster.
						</li>
					</ul>
				</section>

				<section className="max-w-3xl space-y-4" aria-labelledby="ff-tool-examples">
					<h2
						id="ff-tool-examples"
						className="text-xl font-semibold text-slate-900"
					>
						Crew comparison (shared 2027 UTC example)
					</h2>
					<p className="text-sm text-slate-700">
						Fixed public example for documentation. Your interactive settings
						above can differ.
					</p>
					<FirefighterCrewYearTable presetId="24-on-48-off" />
					<FirefighterCrewYearTable presetId="48-on-96-off" />
					<FirefighterCrewYearTable presetId="24-on-72-off" />
				</section>

				<ImplementedShiftWorkLinks
					ids={[
						'SW-FF-HUB',
						'SW-SCH-24-48',
						'SW-SCH-48-96',
						'SW-SCH-24-72',
						'SW-002',
						'SW-METHODOLOGY',
					]}
				/>
			</article>
		</>
	)
}
