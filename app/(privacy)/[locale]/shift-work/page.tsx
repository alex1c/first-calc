import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { AppPromoCard } from '@/components/apps/app-promo-card'
import { HardNavLink } from '@/components/hard-nav-link'
import {
	ShiftWorkBreadcrumbs,
	ShiftWorkJsonLd,
} from '@/components/shift-work/seo/shift-work-page-chrome'
import { SHIFT_CALENDAR_APP_ID } from '@/lib/apps'
import { requireImplementedShiftWorkLocale } from '@/lib/shift-work/i18n/access'
import { resolveShiftWorkLocalePath } from '@/lib/shift-work/i18n/routes'
import { generateShiftWorkPageMetadata } from '@/lib/shift-work/seo/generate-page-metadata'
import { requireShiftWorkSeoPage } from '@/lib/shift-work/seo'
import { PT_BR_HUB_COPY } from '@/lib/shift-work/seo/page-copy-pt-BR'
import { DE_HUB_COPY } from '@/lib/shift-work/seo/page-copy-de'
import type { RoutingLocale } from '@/lib/i18n'
import type { ShiftWorkPageId } from '@/lib/shift-work/seo/types'

type PageProps = {
	params: { locale: string }
}

export async function generateMetadata ({
	params,
}: PageProps): Promise<Metadata> {
	return generateShiftWorkPageMetadata('SW-001', params.locale)
}

function href (pageId: ShiftWorkPageId, locale: RoutingLocale): string {
	return resolveShiftWorkLocalePath(requireShiftWorkSeoPage(pageId), locale)
}

function hubCopy (locale: RoutingLocale) {
	if (locale === 'pt-BR') {
		return {
			eyebrow: PT_BR_HUB_COPY.eyebrow,
			h1: PT_BR_HUB_COPY.h1,
			intro: PT_BR_HUB_COPY.intro,
			openCalendar: PT_BR_HUB_COPY.openCalendar,
			openCalendarHelp: PT_BR_HUB_COPY.openCalendarHelp,
			cal2027Title: 'Calendário de Escalas 2027',
			cal2027Blurb:
				'Visão anual de 2027 com guia prático e comparação de exemplos dos padrões disponíveis.',
			cal2027Cta: 'Abrir Calendário 2027',
			ffTitle: 'Calendário de plantão para bombeiros',
			ffBlurb:
				'Planeje exemplos verificados 24x48 e escalas de plantão com deslocamentos de equipe. Auxílio de planejamento — não é escala oficial de corporação.',
			ffCta: 'Abrir ferramentas de bombeiros',
			nuTitle: 'Calendário de escala para enfermagem',
			nuBlurb:
				'Planeje exemplos de 8 e 12 horas (diurno, vespertino e noturno) com ocupação overnight. Auxílio de planejamento — não é escala do empregador nem orientação clínica.',
			nuCta: 'Abrir ferramentas de enfermagem',
			popularTitle: 'Escalas populares',
			popular: [
				{
					id: 'SW-SCH-4-4' as const,
					title: 'Escala 4x4',
					blurb:
						'Ciclo de oito dias: quatro inícios de plantão e quatro posições sem novo início. Comum para planejar a vida em torno de um bloco repetido.',
				},
				{
					id: 'SW-SCH-24-48' as const,
					title: 'Escala 24x48',
					blurb:
						'Plantão nominal de 24 horas seguido de cerca de 48 horas de espaçamento civil de descanso — útil para exemplos de ocupação noturna.',
				},
				{
					id: 'SW-SCH-2-2' as const,
					title: 'Escala 2x2',
					blurb:
						'Ciclo curto de revezamento com dois plantões e duas folgas de posição — fácil de explicar para a família.',
				},
			],
			catalogTitle: 'Catálogo de escalas',
			catalogBlurb:
				'Navegue pelos padrões verificados com página dedicada, ou compare figuras de exemplo de 2027 entre escalas.',
			catalogCta: 'Ver todas as escalas',
			compareCta: 'Comparar escalas',
			methodTitle: PT_BR_HUB_COPY.methodologyTitle,
			methodBlurb: PT_BR_HUB_COPY.methodologyBlurb,
			methodCta: 'Ler metodologia',
			howTitle: 'Como usar estas ferramentas',
			howSteps: [
				'Abra o calendário principal ou uma página de escala.',
				'Defina o primeiro dia do ciclo e o fuso horário.',
				'Reveja dias com trabalho e dias de folga completa na visão mensal ou anual; use a consulta por data para saber se há plantão naquele dia.',
				'Totais anuais mudam quando o primeiro dia do ciclo, o deslocamento ou o fuso mudam — veja a metodologia para as definições.',
			],
			dotTitle: 'Folgas em comum',
			dotBlurb:
				'Encontre dias em que duas pessoas estão de folga completa na mesma data civil.',
			dotCta: 'Abrir Folgas em comum',
			showFifo: false,
		}
	}

	if (locale === 'de') {
		return {
			eyebrow: DE_HUB_COPY.eyebrow,
			h1: DE_HUB_COPY.h1,
			intro: DE_HUB_COPY.intro,
			openCalendar: DE_HUB_COPY.openCalendar,
			openCalendarHelp: DE_HUB_COPY.openCalendarHelp,
			cal2027Title: 'Schichtkalender 2027',
			cal2027Blurb:
				'Jahresansicht 2027 mit praktischem Leitfaden und Vergleich der verfügbaren Musterbeispiele.',
			cal2027Cta: 'Schichtkalender 2027 öffnen',
			ffTitle: 'Feuerwehr-Schichtkalender',
			ffBlurb:
				'Planen Sie geprüfte 24/48- und 48/96-Beispiele mit Zugversätzen. Planungshilfe — kein offizieller Feuerwehr-Dienstplan.',
			ffCta: 'Feuerwehr-Tools öffnen',
			nuTitle: 'Pflege-Schichtkalender',
			nuBlurb:
				'Planen Sie Früh-, Spät- und Nachtschicht-Beispiele (8 und 12 Stunden) mit nächtlicher Belegung. Planungshilfe — kein Arbeitgeberplan und keine klinische Beratung.',
			nuCta: 'Pflege-Tools öffnen',
			popularTitle: 'Beliebte Schichtpläne',
			popular: [
				{
					id: 'SW-SCH-4-4' as const,
					title: 'Schichtplan 4 an / 4 frei',
					blurb:
						'Acht-Tage-Zyklus: vier Schichtbeginne und vier Positionen ohne neuen Beginn — häufig für Wechselschicht-Lebensplanung.',
				},
				{
					id: 'SW-SCH-24-48' as const,
					title: 'Schichtplan 24/48',
					blurb:
						'Nominale 24-Stunden-Schicht mit etwa 48 Stunden nominalem bürgerlichem Ruheabstand — nützlich für Nachtbelegungsbeispiele.',
				},
				{
					id: 'SW-SCH-48-96' as const,
					title: 'Schichtplan 48/96',
					blurb:
						'Nominale 48-Stunden-Schicht mit etwa 96 Stunden nominalem Ruheabstand; verstrichene Ruhezeit kann bei Sommerzeit abweichen.',
				},
			],
			catalogTitle: 'Katalog der Schichtpläne',
			catalogBlurb:
				'Durchsuchen Sie geprüfte Muster mit eigener Seite oder vergleichen Sie Beispielzahlen für 2027 zwischen Plänen.',
			catalogCta: 'Alle Schichtpläne ansehen',
			compareCta: 'Schichtpläne vergleichen',
			methodTitle: DE_HUB_COPY.methodologyTitle,
			methodBlurb: DE_HUB_COPY.methodologyBlurb,
			methodCta: 'Methodik lesen',
			howTitle: 'So nutzen Sie diese Tools',
			howSteps: [
				'Öffnen Sie den Hauptkalender oder eine Schichtplan-Seite.',
				'Legen Sie den ersten Tag des Zyklus und die Zeitzone fest.',
				'Prüfen Sie besetzte und vollständig freie Tage in Monats- oder Jahresansicht; nutzen Sie die Datumsabfrage für einzelne Tage.',
				'Jahrestotale ändern sich, wenn erster Zyklustag, Versatz oder Zeitzone wechseln — siehe Methodik für Definitionen.',
			],
			dotTitle: 'Gemeinsame freie Tage',
			dotBlurb:
				'Finden Sie Kalenderdaten, an denen zwei Personen vollständig frei haben.',
			dotCta: 'Gemeinsame freie Tage öffnen',
			showFifo: false,
		}
	}

	return {
		eyebrow: 'First Calc',
		h1: 'Shift Work Tools',
		intro:
			'Plan your life around your shifts — private, browser-first calendars built on verified rotating patterns.',
		openCalendar: 'Open shift calendar',
		openCalendarHelp:
			'Build a custom cycle, apply overrides, and look up any date.',
		cal2027Title: 'Shift Work Calendar 2027',
		cal2027Blurb:
			'Year view for 2027 with a practical setup guide and a shared-example comparison of the patterns available today.',
		cal2027Cta: 'Open Calendar 2027',
		ffTitle: 'Firefighter shift calendar',
		ffBlurb:
			'Plan verified 24/48, 48/96, and 24/72 duty examples with crew / platoon offsets. Professional planning aid — not an official department roster.',
		ffCta: 'Open firefighter tools',
		nuTitle: 'Nurse shift calendar',
		nuBlurb:
			'Plan 8-hour and 12-hour day, evening, and night examples with overnight occupancy. Professional planning aid — not an employer roster or clinical advice tool.',
		nuCta: 'Open nurse tools',
		popularTitle: 'Popular shift schedules',
		popular: [
			{
				id: 'SW-SCH-4-4' as const,
				title: '4 on 4 off',
				blurb:
					'Eight-day rotation: four work days, then four days off. Common for planning life around a repeating block.',
			},
			{
				id: 'SW-SCH-24-48' as const,
				title: '24/48',
				blurb:
					'Nominal 24-hour duty followed by two cycle positions without a new start — useful for overnight occupancy examples.',
			},
			{
				id: 'SW-SCH-48-96' as const,
				title: '48/96',
				blurb:
					'Nominal 48-hour duty with about 96 hours of nominal civil rest spacing; continuous elapsed rest can differ across DST.',
			},
		],
		catalogTitle: 'Schedule catalog',
		catalogBlurb:
			'Browse every verified pattern that currently has a dedicated page, or compare shared 2027 example figures across patterns.',
		catalogCta: 'View all schedules',
		compareCta: 'Compare schedules',
		methodTitle: 'Methodology and privacy',
		methodBlurb:
			'Shift Work advertising scripts stay off. Basic traffic analytics may run under the sitewide minimal Metrika policy until you opt out; personal schedules stay in your browser. Read how cycle arithmetic, hours, and timezones are calculated before comparing year totals.',
		methodCta: 'Read methodology',
		howTitle: 'How to use these tools',
		howSteps: [
			'Open the main calendar or a pattern page.',
			'Set the first day of cycle and timezone.',
			'Review days with work and full days off in month or year view; use date lookup to answer “Am I working that day?”',
			'Year totals change when the first day of cycle, offset, or timezone changes — see methodology for the definitions.',
		],
		dotTitle: 'Days Off Together',
		dotBlurb: 'Find calendar dates when two people are both fully free.',
		dotCta: 'Open Days Off Together',
		showFifo: true,
	}
}

export default function ShiftWorkHubPage ({ params }: PageProps) {
	const locale = requireImplementedShiftWorkLocale('SW-001', params.locale)
	if (!locale) {
		notFound()
	}

	const copy = hubCopy(locale)

	return (
		<>
			<ShiftWorkJsonLd pageId="SW-001" variant="tool" locale={locale} />
			<ShiftWorkBreadcrumbs pageId="SW-001" locale={locale} />
			<article className="mx-auto max-w-3xl space-y-6 px-4 py-6">
				<header className="space-y-2">
					<p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
						{copy.eyebrow}
					</p>
					<h1 className="text-3xl font-semibold tracking-tight text-slate-900">
						{copy.h1}
					</h1>
					<p className="text-lg text-slate-700">{copy.intro}</p>
				</header>

				<section
					className="rounded-lg border border-slate-200 bg-white p-4"
					aria-labelledby="hub-primary-cta"
				>
					<h2 id="hub-primary-cta" className="sr-only">
						{copy.openCalendar}
					</h2>
					<p className="text-sm text-slate-600">{copy.openCalendarHelp}</p>
					<HardNavLink
						href={href('SW-002', locale)}
						className="mt-3 inline-flex items-center justify-center rounded-md bg-sky-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-900"
					>
						{copy.openCalendar}
					</HardNavLink>
				</section>

				<section
					className="rounded-lg border border-sky-200 bg-sky-50/60 p-4"
					aria-labelledby="hub-2027"
				>
					<h2
						id="hub-2027"
						className="text-lg font-semibold text-slate-900"
					>
						{copy.cal2027Title}
					</h2>
					<p className="mt-1 text-sm text-slate-700">{copy.cal2027Blurb}</p>
					<HardNavLink
						href={href('SW-003', locale)}
						className="mt-3 inline-flex font-semibold text-sky-900 underline-offset-2 hover:underline"
					>
						{copy.cal2027Cta}
					</HardNavLink>
				</section>

				<section
					className="rounded-lg border border-slate-200 bg-white p-4"
					aria-labelledby="hub-firefighter"
				>
					<h2
						id="hub-firefighter"
						className="text-lg font-semibold text-slate-900"
					>
						{copy.ffTitle}
					</h2>
					<p className="mt-1 text-sm text-slate-700">{copy.ffBlurb}</p>
					<HardNavLink
						href={href('SW-FF-HUB', locale)}
						className="mt-3 inline-flex font-semibold text-sky-900 underline-offset-2 hover:underline"
					>
						{copy.ffCta}
					</HardNavLink>
				</section>

				<section
					className="rounded-lg border border-slate-200 bg-white p-4"
					aria-labelledby="hub-nurse"
				>
					<h2
						id="hub-nurse"
						className="text-lg font-semibold text-slate-900"
					>
						{copy.nuTitle}
					</h2>
					<p className="mt-1 text-sm text-slate-700">{copy.nuBlurb}</p>
					<HardNavLink
						href={href('SW-NU-HUB', locale)}
						className="mt-3 inline-flex font-semibold text-teal-900 underline-offset-2 hover:underline"
					>
						{copy.nuCta}
					</HardNavLink>
				</section>

				{/* FIFO vertical stays EN-only (excluded from pt-BR and de matrices). */}
				{copy.showFifo && (
					<section
						className="rounded-lg border border-slate-200 bg-white p-4"
						aria-labelledby="hub-fifo"
					>
						<h2
							id="hub-fifo"
							className="text-lg font-semibold text-slate-900"
						>
							FIFO roster calendar
						</h2>
						<p className="mt-1 text-sm text-slate-700">
							Plan Australian FIFO-style site-on and home / R&R blocks with
							configurable on-site hours. Professional planning aid — not an
							employer roster or Fair Work calculator.
						</p>
						<HardNavLink
							href={href('SW-FIFO-HUB', locale)}
							className="mt-3 inline-flex font-semibold text-teal-900 underline-offset-2 hover:underline"
						>
							Open FIFO tools
						</HardNavLink>
					</section>
				)}

				<section className="space-y-3" aria-labelledby="hub-popular">
					<h2
						id="hub-popular"
						className="text-xl font-semibold text-slate-900"
					>
						{copy.popularTitle}
					</h2>
					<ul className="space-y-3">
						{copy.popular.map((item) => (
							<li
								key={item.id}
								className="rounded-lg border border-slate-200 bg-white p-4"
							>
								<HardNavLink
									href={href(item.id, locale)}
									className="text-base font-semibold text-sky-900 hover:underline"
								>
									{item.title}
								</HardNavLink>
								<p className="mt-1 text-sm text-slate-600">{item.blurb}</p>
							</li>
						))}
					</ul>
				</section>

				<section className="space-y-2" aria-labelledby="hub-catalog">
					<h2
						id="hub-catalog"
						className="text-xl font-semibold text-slate-900"
					>
						{copy.catalogTitle}
					</h2>
					<p className="text-sm text-slate-700">{copy.catalogBlurb}</p>
					<div className="flex flex-wrap gap-x-4 gap-y-2">
						<HardNavLink
							href={href('SW-SCH-INDEX', locale)}
							className="inline-flex font-semibold text-sky-900 underline-offset-2 hover:underline"
						>
							{copy.catalogCta}
						</HardNavLink>
						<HardNavLink
							href={href('SW-COMPARE-SCHEDULES', locale)}
							className="inline-flex font-semibold text-sky-900 underline-offset-2 hover:underline"
						>
							{copy.compareCta}
						</HardNavLink>
						<HardNavLink
							href={href('SW-DAYS-OFF-TOGETHER', locale)}
							className="inline-flex font-semibold text-sky-900 underline-offset-2 hover:underline"
						>
							{copy.dotCta}
						</HardNavLink>
					</div>
					<p className="text-sm text-slate-600">{copy.dotBlurb}</p>
				</section>

				<section className="space-y-2" aria-labelledby="hub-method">
					<h2
						id="hub-method"
						className="text-xl font-semibold text-slate-900"
					>
						{copy.methodTitle}
					</h2>
					<p className="text-sm text-slate-700">{copy.methodBlurb}</p>
					<HardNavLink
						href={href('SW-METHODOLOGY', locale)}
						className="inline-flex font-semibold text-sky-900 underline-offset-2 hover:underline"
					>
						{copy.methodCta}
					</HardNavLink>
				</section>

				<section className="space-y-2" aria-labelledby="hub-how">
					<h2 id="hub-how" className="text-lg font-semibold text-slate-900">
						{copy.howTitle}
					</h2>
					<ol className="list-decimal space-y-1 pl-5 text-sm text-slate-700">
						{copy.howSteps.map((step) => (
							<li key={step}>{step}</li>
						))}
					</ol>
				</section>

				{/* Soft app discovery after primary tool navigation — tool-first UX. */}
				<AppPromoCard
					appId={SHIFT_CALENDAR_APP_ID}
					locale={locale}
					placement="hub"
				/>
			</article>
		</>
	)
}
