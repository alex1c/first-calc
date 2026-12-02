/**
 * Firefighter profession hub (Phase 4B).
 *
 * Platoon-oriented entry point distinct from generic /schedules/{pattern} pages.
 */

import type { Metadata } from 'next'
import { generateShiftWorkPageMetadata } from '@/lib/shift-work/seo/generate-page-metadata'
import { notFound } from 'next/navigation'
import { HardNavLink } from '@/components/hard-nav-link'
import { FirefighterCrewYearTable } from '@/components/shift-work/seo/firefighter-crew-year-table'
import { ImplementedShiftWorkLinks } from '@/components/shift-work/seo/implemented-links'
import {
	ShiftWorkBreadcrumbs,
	ShiftWorkJsonLd,
} from '@/components/shift-work/seo/shift-work-page-chrome'
import {
	isShiftWorkPageAvailableInLocale,
	requireImplementedShiftWorkLocale,
} from '@/lib/shift-work/i18n/access'
import { resolveShiftWorkLocalePath } from '@/lib/shift-work/i18n/routes'
import { requireShiftWorkSeoPage } from '@/lib/shift-work/seo'
import { FIREFIGHTER_PRESET_IDS } from '@/lib/shift-work/firefighter/crew'

type PageProps = {
	params: { locale: string }
}

export async function generateMetadata ({
	params,
}: PageProps): Promise<Metadata> {
	return generateShiftWorkPageMetadata('SW-FF-HUB', params.locale)
}


const PATTERN_LINKS = [
	{
		pageId: 'SW-SCH-24-48' as const,
		titleEn: '24/48 pattern page',
		titlePt: 'Página da escala 24x48',
		titleDe: 'Schichtplan-Seite 24/48',
		blurbEn:
			'Generic verified 24-hour duty example with overnight occupancy notes.',
		blurbPt:
			'Exemplo genérico verificado de plantão de 24 horas com notas de ocupação overnight.',
		blurbDe:
			'Generisches geprüftes 24-Stunden-Schichtbeispiel mit Nachtbelegungshinweisen.',
	},
	{
		pageId: 'SW-SCH-48-96' as const,
		titleEn: '48/96 pattern page',
		titlePt: 'Página da escala 48x96',
		titleDe: 'Schichtplan-Seite 48/96',
		blurbEn:
			'Generic verified 48-hour duty example with nominal versus elapsed rest language.',
		blurbPt:
			'Exemplo genérico verificado de plantão de 48 horas com descanso nominal versus decorrido.',
		blurbDe:
			'Generisches geprüftes 48-Stunden-Schichtbeispiel mit nominaler versus verstrichener Ruhezeit.',
	},
	{
		pageId: 'SW-SCH-24-72' as const,
		titleEn: '24/72 pattern page',
		titlePt: 'Página da escala 24x72',
		titleDe: 'Schichtplan-Seite 24/72',
		blurbEn:
			'Generic verified 24-hour duty with longer nominal civil rest spacing.',
		blurbPt:
			'Exemplo genérico verificado de plantão de 24 horas com maior espaçamento civil de descanso.',
		blurbDe:
			'Generisches geprüftes 24-Stunden-Beispiel mit längerem nominalem Ruheabstand.',
	},
] as const

export default function FirefighterHubPage ({ params }: PageProps) {
	const locale = requireImplementedShiftWorkLocale('SW-FF-HUB', params.locale)
	if (!locale) {
		notFound()
	}

	const toolHref = resolveShiftWorkLocalePath(
		requireShiftWorkSeoPage('SW-FF-TOOL'),
		locale,
	)
	const cta =
		locale === 'pt-BR'
			? {
					title: 'Abrir o calendário de plantão para bombeiros',
					body:
						'Escolha a equipe A, B ou C, defina o primeiro dia do ciclo e o horário de início, depois inspecione a ocupação de plantões de vários dias na visão mensal ou anual.',
					button: 'Abrir calendário de bombeiros',
				}
			: locale === 'de'
				? {
						title: 'Feuerwehr-Zugkalender öffnen',
						body:
							'Wählen Sie Zug A, B oder C, legen Sie den ersten Zyklustag und den Schichtbeginn fest und prüfen Sie dann Mehrtages-Belegung in Monats- oder Jahresansicht.',
						button: 'Feuerwehr-Kalender öffnen',
					}
				: {
						title: 'Open the firefighter platoon calendar',
						body:
							'Select crew A, B, or C, set the first day of cycle and shift start time, then inspect multi-day duty occupancy in month or year view.',
						button: 'Open firefighter calendar',
					}
	const patternLinks = PATTERN_LINKS.filter((item) =>
		isShiftWorkPageAvailableInLocale(item.pageId, locale),
	).map((item) => ({
		href: resolveShiftWorkLocalePath(
			requireShiftWorkSeoPage(item.pageId),
			locale,
		),
		title:
			locale === 'pt-BR'
				? item.titlePt
				: locale === 'de'
					? item.titleDe
					: item.titleEn,
		blurb:
			locale === 'pt-BR'
				? item.blurbPt
				: locale === 'de'
					? item.blurbDe
					: item.blurbEn,
	}))

	return (
		<>
			<ShiftWorkJsonLd pageId="SW-FF-HUB" variant="article" locale={locale} />
			<ShiftWorkBreadcrumbs pageId="SW-FF-HUB" locale={locale} />
			<article className="mx-auto max-w-3xl space-y-8 px-4 py-6">
				<header className="space-y-2">
					<p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
						First Calc · Profession tools
					</p>
					<h1 className="text-3xl font-semibold tracking-tight text-slate-900">
						{locale === 'pt-BR'
							? 'Calendário de plantão para bombeiros'
							: locale === 'de'
								? 'Feuerwehr-Schichtkalender'
								: 'Firefighter shift calendar'}
					</h1>
					<p className="text-lg text-slate-700">
						{locale === 'pt-BR'
							? 'Planeje a vida pessoal em torno de exemplos verificados 24x48, 48x96 e 24x72 com deslocamentos de equipe. Auxílio privado de planejamento — não é escala oficial de corporação.'
							: locale === 'de'
								? 'Planen Sie den Alltag um geprüfte 24/48- und 48/96-Beispiele mit Zugversätzen. Private Planungshilfe — kein offizieller Feuerwehr-Dienstplan.'
								: 'Plan personal life around verified 24/48, 48/96, and 24/72 duty examples with crew / platoon offsets. This is a private planning aid — not an official fire department roster.'}
					</p>
				</header>

				<section
					className="rounded-lg border border-sky-200 bg-sky-50/60 p-4"
					aria-labelledby="ff-hub-cta"
				>
					<h2
						id="ff-hub-cta"
						className="text-lg font-semibold text-slate-900"
					>
						{cta.title}
					</h2>
					<p className="mt-1 text-sm text-slate-700">{cta.body}</p>
					<HardNavLink
						href={toolHref}
						className="mt-3 inline-flex items-center justify-center rounded-md bg-sky-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-900"
					>
						{cta.button}
					</HardNavLink>
				</section>

				<section className="space-y-3" aria-labelledby="ff-hub-crews">
					<h2
						id="ff-hub-crews"
						className="text-xl font-semibold text-slate-900"
					>
						Crew and platoon offsets
					</h2>
					<p className="text-sm text-slate-700">
						<strong>24/48</strong> and <strong>48/96</strong> use three crews
						(A, B, C). <strong>24/72</strong> uses four crews (A, B, C, D).
						Crew letters are planning names — not official department platoon
						assignments. Departments also vary start times and leave rules.
					</p>
					<p className="text-sm text-slate-600">
						For continuous coverage, 48/96 crews are spaced two cycle days
						apart (A=0, B=2, C=4). 24/48 uses A=0, B=1, C=2 and 24/72 uses
						A=0, B=1, C=2, D=3. Cycle index = day difference from the first day
						of cycle, plus cycle offset, modulo cycle length.
					</p>
					<ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
						<li>
							Changing crew offset shifts where the repeating duty cycle begins
							relative to the first day of cycle.
						</li>
						<li>
							Multi-day duties can occupy calendar dates after the assignment
							start date (carry-in).
						</li>
						<li>
							Nominal civil rest spacing (for example “48 hours off”) can differ
							from continuous elapsed rest across daylight-saving transitions —
							see methodology.
						</li>
					</ul>
				</section>

				<section className="space-y-4" aria-labelledby="ff-hub-examples">
					<h2
						id="ff-hub-examples"
						className="text-xl font-semibold text-slate-900"
					>
						Reproducible crew examples
					</h2>
					<p className="text-sm text-slate-700">
						Reproducible 2027 UTC figures for each crew under the shared public
						example. Only the duty patterns listed here are offered in this
						tool.
					</p>
					{FIREFIGHTER_PRESET_IDS.map((presetId) => (
						<FirefighterCrewYearTable key={presetId} presetId={presetId} />
					))}
				</section>

				<section className="space-y-3" aria-labelledby="ff-hub-sources">
					<h2
						id="ff-hub-sources"
						className="text-xl font-semibold text-slate-900"
					>
						Sources and applicability limits
					</h2>
					<p className="text-sm text-slate-700">
						Cited local employer and training documents describe organization
						practices. They do not define a single national firefighter schedule.
					</p>
					<ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
						<li>
							Unified Fire Authority — Work Schedule (48/96 local practice):{' '}
							<a
								href="https://unifiedfireut.gov/work-schedule/"
								className="font-medium text-sky-800 underline-offset-2 hover:underline"
								rel="noopener noreferrer"
								target="_blank"
							>
								unifiedfireut.gov/work-schedule
							</a>
						</li>
						<li>
							New Orleans Fire Department — On the Job (24/48 local practice):{' '}
							<a
								href="https://joinnofd.nola.gov/on-the-job/"
								className="font-medium text-sky-800 underline-offset-2 hover:underline"
								rel="noopener noreferrer"
								target="_blank"
							>
								joinnofd.nola.gov/on-the-job
							</a>
						</li>
						<li>
							USFA EFOP scheduling discussion (historical training literature):{' '}
							<a
								href="https://apps.usfa.fema.gov/pdf/efop/efo29475.pdf"
								className="font-medium text-sky-800 underline-offset-2 hover:underline"
								rel="noopener noreferrer"
								target="_blank"
							>
								apps.usfa.fema.gov/pdf/efop/efo29475.pdf
							</a>
						</li>
					</ul>
					<p className="text-sm text-slate-600">
						Catalog duty start time defaults to 08:00 local. Some departments use
						other change-of-shift times (for example 07:00). Always confirm your
						employer roster.
					</p>
				</section>

				<section className="space-y-3" aria-labelledby="ff-hub-patterns">
					<h2
						id="ff-hub-patterns"
						className="text-xl font-semibold text-slate-900"
					>
						Related pattern explainers
					</h2>
					<p className="text-sm text-slate-700">
						Generic schedule pages keep pattern definitions and year statistics.
						This hub owns platoon selection and profession caveats.
					</p>
					<ul className="space-y-3">
						{patternLinks.map((item) => (
							<li
								key={item.href}
								className="rounded-lg border border-slate-200 bg-white p-4"
							>
								<HardNavLink
									href={item.href}
									className="text-base font-semibold text-sky-900 hover:underline"
								>
									{item.title}
								</HardNavLink>
								<p className="mt-1 text-sm text-slate-600">{item.blurb}</p>
							</li>
						))}
					</ul>
				</section>

				<ImplementedShiftWorkLinks
					locale={locale}
					ids={[
						'SW-FF-TOOL',
						'SW-SCH-24-48',
						'SW-SCH-48-96',
						'SW-SCH-24-72',
						'SW-001',
						'SW-METHODOLOGY',
					]}
				/>
			</article>
		</>
	)
}
