/**
 * Nurse profession calendar tool (Phase 4C).
 *
 * Tool-first layout: short intro, interactive calendar with nurse templates,
 * then methodology / examples below the fold.
 */

import type { Metadata } from 'next'
import { generateShiftWorkPageMetadata } from '@/lib/shift-work/seo/generate-page-metadata'
import { notFound } from 'next/navigation'
import { AppPromoCard } from '@/components/apps/app-promo-card'
import { HardNavLink } from '@/components/hard-nav-link'
import { ShiftCalendarApp } from '@/components/shift-work/shift-calendar-app'
import { SHIFT_CALENDAR_APP_ID } from '@/lib/apps'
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
import { PUBLIC_EXAMPLE } from '@/lib/shift-work/seo/public-examples'
import { PT_BR_PUBLIC_EXAMPLE_TIMEZONE } from '@/lib/shift-work/seo/page-copy-pt-BR'
import {
	DE_PUBLIC_EXAMPLE_TIMEZONE,
	stripMarketLocalePrefix,
} from '@/lib/shift-work/seo/page-copy-de'
import { resolveShiftWorkLocalePath } from '@/lib/shift-work/i18n/routes'
import { requireShiftWorkSeoPage } from '@/lib/shift-work/seo'

type PageProps = {
	params: { locale: string }
}

export async function generateMetadata ({
	params,
}: PageProps): Promise<Metadata> {
	return generateShiftWorkPageMetadata('SW-NU-TOOL', params.locale)
}


export default async function NurseCalendarPage ({ params }: PageProps) {
	const locale = requireImplementedShiftWorkLocale('SW-NU-TOOL', params.locale)
	if (!locale) {
		notFound()
	}

	const initialDict = await loadShiftWorkUiDictionary(locale)
	const exampleTimezone =
		locale === 'pt-BR'
		? PT_BR_PUBLIC_EXAMPLE_TIMEZONE
		: locale === 'de'
			? DE_PUBLIC_EXAMPLE_TIMEZONE
			: PUBLIC_EXAMPLE.timezone
	const sharePath =
		stripMarketLocalePrefix(resolveShiftWorkLocalePath(
			requireShiftWorkSeoPage('SW-NU-TOOL'),
			locale,
		)) || '/shift-work/nurse/calendar'
	const initialCustomDraft = buildNurseTemplateDraft(NURSE_DEFAULT_TEMPLATE_ID)

	return (
		<>
			<ShiftWorkJsonLd pageId="SW-NU-TOOL" variant="tool" locale={locale} />
			<ShiftWorkBreadcrumbs pageId="SW-NU-TOOL" locale={locale} />
			<article className="mx-auto max-w-6xl space-y-4 px-4 pb-12 pt-1">
				<header className="max-w-3xl space-y-0.5">
					<h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">{locale === 'pt-BR' ? 'Ferramenta de calendário de escala para enfermagem' : locale === 'de' ? 'Pflege-Schichtkalender-Tool' : 'Nurse shift calendar tool'}</h1>
					<p className="text-sm text-slate-700 sm:text-base">
						{locale === 'pt-BR'
							? 'Exemplos editáveis de 8h/12h diurno, vespertino e noturno — incluindo plantões overnight. Não é escala do empregador.'
							: locale === 'de'
								? 'Bearbeitbare 8-/12-Stunden-Beispiele für Früh-, Spät- und Nachtschicht — inklusive Nachtfortsetzung. Kein Arbeitgeber-Dienstplan.'
								: 'Editable 8h/12h day, evening, and night planning examples — including overnight shifts. Not an employer roster.'}
					</p>
				</header>

				<section aria-label="Nurse interactive calendar">
					<ShiftCalendarApp
						initialPresetId="3-on-3-off"
						initialAnchorDate={PUBLIC_EXAMPLE.anchorDate}
						initialCycleOffset={0}
						initialStartTime="07:00"
						initialTimezone={exampleTimezone}
						initialYear={PUBLIC_EXAMPLE.year}
						initialMonth={1}
						initialView="month"
						sharePath={sharePath}
						showPageHeader={false}
						allowedPresetIds={NURSE_SPACING_PRESET_IDS}
						enableNurseTemplates
						initialCustomDraft={initialCustomDraft}
						initialNurseTemplateId={NURSE_DEFAULT_TEMPLATE_ID}
						initialDict={initialDict}
						locale={locale}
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
				<AppPromoCard
					appId={SHIFT_CALENDAR_APP_ID}
					locale={locale}
					placement="tool"
					className="max-w-3xl"
				/>
			</article>
		</>
	)
}
