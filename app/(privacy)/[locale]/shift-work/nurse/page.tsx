/**
 * Nurse profession hub (Phase 4C).
 *
 * Planning entry for 8h/12h day·evening·night templates — distinct from
 * generic /schedules/{pattern} pages and not an employer roster tool.
 */

import type { Metadata } from 'next'
import { generateShiftWorkPageMetadata } from '@/lib/shift-work/seo/generate-page-metadata'
import { notFound } from 'next/navigation'
import { HardNavLink } from '@/components/hard-nav-link'
import { ImplementedShiftWorkLinks } from '@/components/shift-work/seo/implemented-links'
import { NurseTemplateYearTable } from '@/components/shift-work/seo/nurse-template-year-table'
import {
	ShiftWorkBreadcrumbs,
	ShiftWorkJsonLd,
} from '@/components/shift-work/seo/shift-work-page-chrome'
import { requireImplementedShiftWorkLocale } from '@/lib/shift-work/i18n/access'
import { NURSE_TEMPLATES } from '@/lib/shift-work/nurse'

type PageProps = {
	params: { locale: string }
}

export async function generateMetadata ({
	params,
}: PageProps): Promise<Metadata> {
	return generateShiftWorkPageMetadata('SW-NU-HUB', params.locale)
}


const PATTERN_LINKS = [
	{
		href: '/shift-work/schedules/2-on-2-off',
		title: '2 on / 2 off pattern page',
		blurb:
			'Short civil on/off spacing example. Generic catalog duties are daytime 12-hour slots.',
	},
	{
		href: '/shift-work/schedules/3-on-3-off',
		title: '3 on / 3 off pattern page',
		blurb:
			'Six-day on/off spacing often used beside 3×12 planning conversations.',
	},
	{
		href: '/shift-work/schedules/5-on-2-off',
		title: '5 on / 2 off pattern page',
		blurb:
			'Seven-day spacing example. Not automatically a Monday–Friday week.',
	},
] as const

export default function NurseHubPage ({ params }: PageProps) {
	const locale = requireImplementedShiftWorkLocale('SW-NU-HUB', params.locale)
	if (!locale) {
		notFound()
	}

	return (
		<>
			<ShiftWorkJsonLd pageId="SW-NU-HUB" variant="article" locale={locale} />
			<ShiftWorkBreadcrumbs pageId="SW-NU-HUB" locale={locale} />
			<article className="mx-auto max-w-3xl space-y-8 px-4 py-6">
				<header className="space-y-2">
					<p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
						First Calc · Profession tools
					</p>
					<h1 className="text-3xl font-semibold tracking-tight text-slate-900">
						{locale === 'pt-BR'
							? 'Calendário de escala para enfermagem'
							: locale === 'de'
								? 'Pflege-Schichtkalender'
								: 'Nurse shift calendar'}
					</h1>
					<p className="text-lg text-slate-700">
						{locale === 'pt-BR'
							? 'Planeje a vida pessoal em torno de exemplos de 8 e 12 horas (diurno, vespertino e noturno) — fixos ou rotativos. Auxílio privado de planejamento, não escala do empregador nem orientação clínica.'
							: locale === 'de'
								? 'Planen Sie den Alltag um 8- und 12-Stunden-Beispiele für Früh-, Spät- und Nachtschicht — fest oder rotierend. Private Planungshilfe, kein Arbeitgeber-Dienstplan und keine klinische Beratung.'
								: 'Plan personal life around 8-hour and 12-hour day, evening, and night examples — fixed or rotating. This is a private planning aid, not an employer e-roster, NHS scheduling system, or clinical advice tool.'}
					</p>
				</header>

				<section
					className="rounded-lg border border-teal-200 bg-teal-50/60 p-4"
					aria-labelledby="nu-hub-cta"
				>
					<h2
						id="nu-hub-cta"
						className="text-lg font-semibold text-slate-900"
					>
						Open the nurse shift calendar
					</h2>
					<p className="mt-1 text-sm text-slate-700">
						Pick a planning template, set the first day of cycle and timezone,
						then review overnight occupancy, free days, and working-hours
						summaries in month or year view.
					</p>
					<HardNavLink
						href="/shift-work/nurse/calendar"
						className="mt-3 inline-flex items-center justify-center rounded-md bg-teal-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-900"
					>
						Open nurse calendar
					</HardNavLink>
				</section>

				<section className="space-y-3" aria-labelledby="nu-hub-templates">
					<h2
						id="nu-hub-templates"
						className="text-xl font-semibold text-slate-900"
					>
						Planning templates
					</h2>
					<p className="text-sm text-slate-700">
						These are editable planning examples for personal use. They do not
						define a universal nurse roster. Wards choose different start times,
						handover rules, and rest policies.
					</p>
					<ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
						{NURSE_TEMPLATES.map((template) => (
							<li key={template.id}>
								<span className="font-semibold text-slate-900">
									{template.label}.
								</span>{' '}
								{template.summary}
								{template.includesOvernight
									? ' Includes overnight carry into the next civil date.'
									: ''}
							</li>
						))}
					</ul>
				</section>

				<section className="space-y-4" aria-labelledby="nu-hub-examples">
					<h2
						id="nu-hub-examples"
						className="text-xl font-semibold text-slate-900"
					>
						Reproducible template examples
					</h2>
					<p className="text-sm text-slate-700">
						Reproducible 2027 UTC figures for each planning template under the
						shared public example. Interactive settings on the calendar tool can
						differ.
					</p>
					{NURSE_TEMPLATES.map((template) => (
						<NurseTemplateYearTable
							key={template.id}
							templateId={template.id}
						/>
					))}
				</section>

				<section className="space-y-3" aria-labelledby="nu-hub-sources">
					<h2
						id="nu-hub-sources"
						className="text-xl font-semibold text-slate-900"
					>
						Sources and applicability limits
					</h2>
					<p className="text-sm text-slate-700">
						Cited health-board and research documents describe rostering
						practice and fatigue risk framing. They are used here for caution
						language only — First Calc does not encode Working Time compliance,
						staffing targets, payroll, or medical advice.
					</p>
					<ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
						<li>
							Hywel Dda University Health Board — Guideline to support effective
							rostering of nurses and midwives:{' '}
							<a
								href="https://hduhb.nhs.wales/about-us/governance-arrangements/policies-and-written-control-documents/policies/guideline-to-support-effective-rostering-of-nurses-and-midwives-pdf-226kb/"
								className="font-medium text-teal-800 underline-offset-2 hover:underline"
								rel="noopener noreferrer"
								target="_blank"
							>
								hduhb.nhs.wales rostering guideline
							</a>
						</li>
						<li>
							Cardiff and Vale University Health Board — Rostering procedure:{' '}
							<a
								href="https://cavuhb.nhs.wales/files/policies-and-procedures/all-other-policies/human-resources-policies/rostering-procedure-uhb339-pdf/"
								className="font-medium text-teal-800 underline-offset-2 hover:underline"
								rel="noopener noreferrer"
								target="_blank"
							>
								cavuhb.nhs.wales rostering procedure
							</a>
						</li>
						<li>
							Peer-reviewed nurse rostering / fatigue-risk background (not a
							product preset):{' '}
							<a
								href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11057102/"
								className="font-medium text-teal-800 underline-offset-2 hover:underline"
								rel="noopener noreferrer"
								target="_blank"
							>
								PMC11057102
							</a>
						</li>
					</ul>
					<p className="text-sm text-slate-600">
						Night→day rest guidance in employer policies is a planning caution,
						not a First Calc rule. Always confirm your ward roster and local
						policy.
					</p>
				</section>

				<section className="space-y-3" aria-labelledby="nu-hub-patterns">
					<h2
						id="nu-hub-patterns"
						className="text-xl font-semibold text-slate-900"
					>
						Related pattern explainers
					</h2>
					<p className="text-sm text-slate-700">
						Generic schedule pages keep civil on/off pattern definitions. This
						hub owns nurse-kind templates and profession caveats.
					</p>
					<ul className="space-y-3">
						{PATTERN_LINKS.map((item) => (
							<li
								key={item.href}
								className="rounded-lg border border-slate-200 bg-white p-4"
							>
								<HardNavLink
									href={item.href}
									className="text-base font-semibold text-teal-900 hover:underline"
								>
									{item.title}
								</HardNavLink>
								<p className="mt-1 text-sm text-slate-600">{item.blurb}</p>
							</li>
						))}
					</ul>
				</section>

				<ImplementedShiftWorkLinks
					ids={[
						'SW-NU-TOOL',
						'SW-SCH-2-2',
						'SW-SCH-3-3',
						'SW-SCH-5-2',
						'SW-001',
						'SW-METHODOLOGY',
					]}
				/>
			</article>
		</>
	)
}
