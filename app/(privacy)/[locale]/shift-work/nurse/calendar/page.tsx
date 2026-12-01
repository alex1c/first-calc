/**
 * Nurse profession calendar tool (Phase 4C).
 *
 * Tool-first layout: short intro, interactive calendar with nurse templates,
 * then methodology / examples below the fold.
 */

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { HardNavLink } from '@/components/hard-nav-link'
import { ShiftCalendarApp } from '@/components/shift-work/shift-calendar-app'
import { ImplementedShiftWorkLinks } from '@/components/shift-work/seo/implemented-links'
import { NurseTemplateYearTable } from '@/components/shift-work/seo/nurse-template-year-table'
import {
	ShiftWorkBreadcrumbs,
	ShiftWorkJsonLd,
} from '@/components/shift-work/seo/shift-work-page-chrome'
import { requireImplementedShiftWorkLocale } from '@/lib/shift-work/i18n/access'
import {
	buildNurseTemplateDraft,
	NURSE_DEFAULT_TEMPLATE_ID,
	NURSE_SPACING_PRESET_IDS,
} from '@/lib/shift-work/nurse'
import { loadShiftWorkUiDictionary } from '@/lib/shift-work/load-shift-work-ui-dict'
import { buildShiftWorkMetadataById } from '@/lib/shift-work/seo'
import { PUBLIC_EXAMPLE } from '@/lib/shift-work/seo/public-examples'

type PageProps = {
	params: { locale: string }
}

export const metadata: Metadata = buildShiftWorkMetadataById('en', 'SW-NU-TOOL')

export default async function NurseCalendarPage ({ params }: PageProps) {
	const locale = requireImplementedShiftWorkLocale('SW-NU-TOOL', params.locale)
	if (!locale) {
		notFound()
	}

	const initialDict = await loadShiftWorkUiDictionary(locale)
	const initialCustomDraft = buildNurseTemplateDraft(NURSE_DEFAULT_TEMPLATE_ID)

	return (
		<>
			<ShiftWorkJsonLd pageId="SW-NU-TOOL" variant="tool" />
			<ShiftWorkBreadcrumbs pageId="SW-NU-TOOL" />
			<article className="mx-auto max-w-6xl space-y-4 px-4 pb-12 pt-1">
				<header className="max-w-3xl space-y-0.5">
					<h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
						Nurse shift calendar tool
					</h1>
					<p className="text-sm text-slate-700 sm:text-base">
						Editable 8h/12h day, evening, and night planning examples —
						including overnight shifts. Not an employer roster.
					</p>
				</header>

				<section aria-label="Nurse interactive calendar">
					<ShiftCalendarApp
						initialPresetId="3-on-3-off"
						initialAnchorDate={PUBLIC_EXAMPLE.anchorDate}
						initialCycleOffset={0}
						initialStartTime="07:00"
						initialTimezone={PUBLIC_EXAMPLE.timezone}
						initialYear={PUBLIC_EXAMPLE.year}
						initialMonth={1}
						initialView="month"
						sharePath="/shift-work/nurse/calendar"
						showPageHeader={false}
						allowedPresetIds={NURSE_SPACING_PRESET_IDS}
						enableNurseTemplates
						initialCustomDraft={initialCustomDraft}
						initialNurseTemplateId={NURSE_DEFAULT_TEMPLATE_ID}
						initialDict={initialDict}
					/>
				</section>

				<section className="max-w-3xl space-y-3" aria-labelledby="nu-tool-how">
					<h2
						id="nu-tool-how"
						className="text-xl font-semibold text-slate-900"
					>
						How to use this tool
					</h2>
					<ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
						<li>
							Choose a nurse planning template (fixed or rotating 8h/12h
							day·evening·night). Customize the cycle when your ward pattern
							differs.
						</li>
						<li>
							Set the first day of cycle and timezone. Month and year views show
							shift starts, days with work (including overnight carry), and fully
							free days.
						</li>
						<li>
							Period summaries report nominal and elapsed working hours. Nominal
							hours can differ from elapsed hours across daylight saving — see{' '}
							<HardNavLink
								href="/shift-work/methodology"
								className="font-medium text-teal-800 underline-offset-2 hover:underline"
							>
								methodology
							</HardNavLink>
							.
						</li>
						<li>
							Employer night→day rest guidance is a caution only — this tool does
							not enforce Working Time rules. Share copies the public tool link,
							never your personal settings.
						</li>
					</ul>
				</section>

				<section className="max-w-3xl space-y-4" aria-labelledby="nu-tool-examples">
					<h2
						id="nu-tool-examples"
						className="text-xl font-semibold text-slate-900"
					>
						Template examples (shared 2027 UTC)
					</h2>
					<p className="text-sm text-slate-700">
						Fixed public example for documentation. Your interactive settings
						above can differ.
					</p>
					<NurseTemplateYearTable templateId="fixed-12h-day-3-3" />
					<NurseTemplateYearTable templateId="fixed-12h-night-3-3" />
					<NurseTemplateYearTable templateId="rotating-8h-den" />
				</section>

				<ImplementedShiftWorkLinks
					ids={[
						'SW-NU-HUB',
						'SW-SCH-2-2',
						'SW-SCH-3-3',
						'SW-SCH-5-2',
						'SW-002',
						'SW-METHODOLOGY',
					]}
				/>
			</article>
		</>
	)
}
