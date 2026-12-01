/**
 * FIFO profession calendar tool (Phase 4D).
 *
 * Tool-first layout: short intro, interactive calendar with FIFO roster
 * templates, then methodology / examples below the fold.
 */

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { HardNavLink } from '@/components/hard-nav-link'
import { ShiftCalendarApp } from '@/components/shift-work/shift-calendar-app'
import { ImplementedShiftWorkLinks } from '@/components/shift-work/seo/implemented-links'
import { FifoTemplateYearTable } from '@/components/shift-work/seo/fifo-template-year-table'
import {
	ShiftWorkBreadcrumbs,
	ShiftWorkJsonLd,
} from '@/components/shift-work/seo/shift-work-page-chrome'
import { requireImplementedShiftWorkLocale } from '@/lib/shift-work/i18n/access'
import {
	buildFifoTemplateDraft,
	FIFO_CATALOG_PRESET_IDS,
	FIFO_DEFAULT_TEMPLATE_ID,
} from '@/lib/shift-work/fifo'
import { loadShiftWorkUiDictionary } from '@/lib/shift-work/load-shift-work-ui-dict'
import { buildShiftWorkMetadataById } from '@/lib/shift-work/seo'
import { PUBLIC_EXAMPLE } from '@/lib/shift-work/seo/public-examples'

type PageProps = {
	params: { locale: string }
}

export const metadata: Metadata = buildShiftWorkMetadataById('en', 'SW-FIFO-TOOL')

export default async function FifoCalendarPage ({ params }: PageProps) {
	const locale = requireImplementedShiftWorkLocale('SW-FIFO-TOOL', params.locale)
	if (!locale) {
		notFound()
	}

	const initialDict = await loadShiftWorkUiDictionary(locale)
	const initialCustomDraft = buildFifoTemplateDraft(FIFO_DEFAULT_TEMPLATE_ID)

	return (
		<>
			<ShiftWorkJsonLd pageId="SW-FIFO-TOOL" variant="tool" />
			<ShiftWorkBreadcrumbs pageId="SW-FIFO-TOOL" />
			<article className="mx-auto max-w-6xl space-y-4 px-4 pb-12 pt-1">
				<header className="max-w-3xl space-y-0.5">
					<h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
						FIFO roster calendar tool
					</h1>
					<p className="text-sm text-slate-700 sm:text-base">
						Editable site-on / home R&R planning examples with configurable
						on-site hours (12h default). Not an employer roster or travel plan.
					</p>
				</header>

				<section aria-label="FIFO interactive calendar">
					<ShiftCalendarApp
						initialPresetId="14-on-14-off"
						initialAnchorDate={PUBLIC_EXAMPLE.anchorDate}
						initialCycleOffset={0}
						initialStartTime="08:00"
						initialTimezone={PUBLIC_EXAMPLE.timezone}
						initialYear={PUBLIC_EXAMPLE.year}
						initialMonth={1}
						initialView="year"
						sharePath="/shift-work/fifo/calendar"
						showPageHeader={false}
						allowedPresetIds={FIFO_CATALOG_PRESET_IDS}
						enableFifoTemplates
						initialCustomDraft={initialCustomDraft}
						initialFifoTemplateId={FIFO_DEFAULT_TEMPLATE_ID}
						initialDict={initialDict}
					/>
				</section>

				<section className="max-w-3xl space-y-3" aria-labelledby="fifo-tool-how">
					<h2
						id="fifo-tool-how"
						className="text-xl font-semibold text-slate-900"
					>
						How to use this tool
					</h2>
					<ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
						<li>
							Choose a FIFO roster pattern (7/7–28/28, plus 8/6 and 14/7 planning
							examples). Customize the cycle when your employer roster differs.
						</li>
						<li>
							Set the first day of cycle and timezone. Month and year views show
							on-site work starts (S), home / R&R roster days (H), days with work
							intervals (including overnight carry when configured), and fully
							free civil dates.
						</li>
						<li>
							On-site roster presence is not treated as 24-hour continuous work.
							Each on-site day uses a configurable working interval (12 hours by
							default). Period summaries report nominal and elapsed hours — see{' '}
							<HardNavLink
								href="/shift-work/methodology"
								className="font-medium text-teal-800 underline-offset-2 hover:underline"
							>
								methodology
							</HardNavLink>
							.
						</li>
						<li>
							Travel days are unknown and are not inferred. Home / R&R labels are
							roster positions, not claims about physical location. Share copies
							the public tool link, never your personal settings.
						</li>
					</ul>
				</section>

				<section className="max-w-3xl space-y-4" aria-labelledby="fifo-tool-examples">
					<h2
						id="fifo-tool-examples"
						className="text-xl font-semibold text-slate-900"
					>
						Roster examples (shared 2027 UTC)
					</h2>
					<p className="text-sm text-slate-700">
						Fixed public example for documentation. Your interactive settings
						above can differ.
					</p>
					<FifoTemplateYearTable templateId="fifo-14-14" />
					<FifoTemplateYearTable templateId="fifo-8-6" />
					<FifoTemplateYearTable templateId="fifo-14-7" />
					<FifoTemplateYearTable templateId="fifo-28-28" />
				</section>

				<ImplementedShiftWorkLinks
					ids={[
						'SW-FIFO-HUB',
						'SW-SCH-7-7',
						'SW-SCH-14-14',
						'SW-SCH-21-21',
						'SW-SCH-28-28',
						'SW-002',
						'SW-METHODOLOGY',
					]}
				/>
			</article>
		</>
	)
}
