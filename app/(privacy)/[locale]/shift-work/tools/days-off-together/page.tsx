import type { Metadata } from 'next'
import { generateShiftWorkPageMetadata } from '@/lib/shift-work/seo/generate-page-metadata'
import { notFound } from 'next/navigation'
import { HardNavLink } from '@/components/hard-nav-link'
import { DaysOffTogetherApp } from '@/components/shift-work/days-off-together-app'
import { ImplementedShiftWorkLinks } from '@/components/shift-work/seo/implemented-links'
import {
	ShiftWorkBreadcrumbs,
	ShiftWorkJsonLd,
} from '@/components/shift-work/seo/shift-work-page-chrome'
import { requireImplementedShiftWorkLocale } from '@/lib/shift-work/i18n/access'
import {
	buildDotDemoJanuaryComparison,
	DOT_DEMO,
} from '@/lib/shift-work/comparison'
import { loadShiftWorkUiDictionary } from '@/lib/shift-work/load-shift-work-ui-dict'
import { PT_BR_DOT_SSR } from '@/lib/shift-work/seo/page-copy-pt-BR'
import { DE_DOT_SSR } from '@/lib/shift-work/seo/page-copy-de'
import { resolveShiftWorkLocalePath } from '@/lib/shift-work/i18n/routes'
import { requireShiftWorkSeoPage } from '@/lib/shift-work/seo'

type PageProps = {
	params: { locale: string }
}

export async function generateMetadata ({
	params,
}: PageProps): Promise<Metadata> {
	return generateShiftWorkPageMetadata('SW-DAYS-OFF-TOGETHER', params.locale)
}


/**
 * Phase 5C Days Off Together — personal two-schedule comparison tool.
 * Nested tools route per Phase 3E.1; distinct from static compare-schedules.
 * SSR example statistics are derived from the same comparison engine as the UI.
 */
export default async function DaysOffTogetherPage ({ params }: PageProps) {
	const locale = requireImplementedShiftWorkLocale('SW-DAYS-OFF-TOGETHER', params.locale)
	if (!locale) {
		notFound()
	}

	const initialDict = await loadShiftWorkUiDictionary(locale)
	const demo = buildDotDemoJanuaryComparison()
	const stretch = demo.longestCommonFreeStretch
	const isPt = locale === 'pt-BR'
	const isDe = locale === 'de'
	const stretchLabel = stretch
		? isPt
			? `${stretch.lengthDays} dias (${stretch.from}–${stretch.to})`
			: isDe
				? `${stretch.lengthDays} Tage (${stretch.from}–${stretch.to})`
				: `${stretch.lengthDays} days (${stretch.from}–${stretch.to})`
		: isPt
			? 'nenhum'
			: isDe
				? 'keine'
				: 'none'
	const freePreview = demo.commonFree.slice(0, 8).join(', ')
	const compareHref = resolveShiftWorkLocalePath(
		requireShiftWorkSeoPage('SW-COMPARE-SCHEDULES'),
		locale,
	)
	const methodHref = resolveShiftWorkLocalePath(
		requireShiftWorkSeoPage('SW-METHODOLOGY'),
		locale,
	)

	return (
		<>
			<ShiftWorkJsonLd pageId="SW-DAYS-OFF-TOGETHER" variant="tool" locale={locale} />
			<ShiftWorkBreadcrumbs pageId="SW-DAYS-OFF-TOGETHER" locale={locale} />
			<div className="space-y-8 pb-10 pt-2">
				<section className="mx-auto max-w-6xl space-y-2 px-4">
					<p className="text-sm text-slate-600">
						{isPt
							? PT_BR_DOT_SSR.lede
							: isDe
								? DE_DOT_SSR.lede
								: 'Find days when both people are free. A day counts as commonly free only when neither schedule has any work that day in the reporting timezone — including overnight work that started the day before.'}
					</p>
				</section>

				<DaysOffTogetherApp initialDict={initialDict} locale={locale} />

				<article className="mx-auto max-w-6xl space-y-6 px-4 text-sm text-slate-700">
					<section className="space-y-2" aria-labelledby="dot-definition">
						<h2
							id="dot-definition"
							className="text-xl font-semibold text-slate-900"
						>
							{isPt
								? PT_BR_DOT_SSR.definitionTitle
								: isDe
									? DE_DOT_SSR.definitionTitle
									: 'What is a common free day?'}
						</h2>
						<p>
							{isPt
								? PT_BR_DOT_SSR.definitionBody
								: isDe
									? DE_DOT_SSR.definitionBody
									: 'A calendar date is commonly free when both Schedule A and Schedule B have no work overlapping that day in the reporting timezone. Partial free hours are not guessed from unpositioned breaks.'}
						</p>
					</section>

					<section className="space-y-2" aria-labelledby="dot-example">
						<h2
							id="dot-example"
							className="text-xl font-semibold text-slate-900"
						>
							Reproducible example
						</h2>
						<p>
							Default demo: Schedule A is <strong>{DOT_DEMO.labelA}</strong>,
							Schedule B is <strong>{DOT_DEMO.labelB}</strong>. Both start on{' '}
							{DOT_DEMO.anchorDate} at {DOT_DEMO.startTime},{' '}
							{DOT_DEMO.durationHours}-hour duties, cycle offset{' '}
							{DOT_DEMO.cycleOffset}, reporting timezone {DOT_DEMO.reportingTimezone}.
							For January {DOT_DEMO.cursorYear} the comparison engine reports{' '}
							<strong>{demo.commonFree.length} common free days</strong>,{' '}
							<strong>
								{demo.completeCommonFreeWeekends.length} full weekends together
							</strong>
							, and a longest shared break of <strong>{stretchLabel}</strong>
							{demo.commonFree.length > 0 ? (
								<>
									. Sample free dates: {freePreview}
									{demo.commonFree.length > 8 ? '…' : ''}.
								</>
							) : (
								'.'
							)}
						</p>
					</section>

					<section className="space-y-2" aria-labelledby="dot-overnight">
						<h2
							id="dot-overnight"
							className="text-xl font-semibold text-slate-900"
						>
							{isPt
								? PT_BR_DOT_SSR.overnightTitle
								: isDe
									? DE_DOT_SSR.overnightTitle
									: 'Overnight shifts and timezones'}
						</h2>
						<p>
							{isPt
								? PT_BR_DOT_SSR.overnightBody
								: isDe
									? DE_DOT_SSR.overnightBody
									: 'Overnight and multi-day duties can cover calendar dates after the shift starts. Comparison uses the same interval engine as the calendar, then checks occupancy in one shared reporting timezone — which may differ from either person’s schedule timezone.'}
						</p>
					</section>

					<section className="space-y-2" aria-labelledby="dot-faq">
						<h2
							id="dot-faq"
							className="text-xl font-semibold text-slate-900"
						>
							{isPt ? PT_BR_DOT_SSR.questionsTitle : isDe ? DE_DOT_SSR.questionsTitle : 'Questions'}
						</h2>
						<dl className="space-y-3">
							<div>
								<dt className="font-medium text-slate-900">
									{isPt
										? 'Isto é o mesmo que Comparar escalas?'
										: isDe
											? 'Ist das dasselbe wie Schichtpläne vergleichen?'
											: 'Is this the same as Compare Schedules?'}
								</dt>
								<dd>
									{isPt ? 'Não. ' : isDe ? 'Nein. ' : 'No. '}
									<HardNavLink
										href={compareHref}
										className="font-medium text-sky-800 underline-offset-2 hover:underline"
									>
										{isPt ? 'Comparar escalas' : isDe ? 'Schichtpläne vergleichen' : 'Compare Schedules'}
									</HardNavLink>{' '}
									{isPt
										? 'mostra exemplos públicos compartilhados de padrões verificados. Folgas em comum compara duas escalas pessoais que você monta aqui.'
										: isDe
											? 'zeigt gemeinsame öffentliche Beispiele geprüfter Muster. Gemeinsame freie Tage vergleicht zwei persönliche Schichtpläne, die Sie hier anlegen.'
											: 'shows shared public examples for verified patterns. Days Off Together compares two personal schedules you set up here.'}
								</dd>
							</div>
							<div>
								<dt className="font-medium text-slate-900">
									{isPt
										? 'Importar minha escala salva a sobrescreve?'
										: isDe
											? 'Überschreibt der Import meines gespeicherten Plans diesen?'
											: 'Does importing my saved schedule overwrite it?'}
								</dt>
								<dd>
									{isPt
										? 'Não. “Usar cópia da escala salva” carrega uma cópia profunda na Escala A ou B só nesta sessão. Seu espaço de trabalho principal do calendário não é substituído pelas edições da comparação.'
										: isDe
											? 'Nein. „Kopie des gespeicherten Plans verwenden“ lädt nur in dieser Sitzung eine tiefe Kopie in Plan A oder B. Ihr Haupt-Arbeitsbereich im Kalender wird durch Vergleichsänderungen nicht ersetzt.'
											: 'No. “Use saved schedule copy” loads a deep copy into Schedule A or B for this session only. Your main saved calendar workspace is not replaced by comparison edits.'}
								</dd>
							</div>
							<div>
								<dt className="font-medium text-slate-900">
									{isPt
										? 'O que é um fim de semana completo juntos?'
										: isDe
											? 'Was ist ein vollständiges gemeinsames Wochenende?'
											: 'What is a full weekend together?'}
								</dt>
								<dd>
									{isPt
										? 'Sábado e domingo precisam ser ambos folgas em comum e ambos devem cair dentro do período selecionado. Um sábado no fim do intervalo sem o respectivo domingo não conta.'
										: isDe
											? 'Samstag und Sonntag müssen beide gemeinsame freie Tage sein und beide im gewählten Zeitraum liegen. Ein Samstag am Ende des Intervalls ohne den zugehörigen Sonntag zählt nicht.'
											: 'Saturday and Sunday must both be commonly free and both must fall inside the selected period. A Saturday at the end of the range without its Sunday does not count.'}
								</dd>
							</div>
							{!isPt && !isDe ? (
								<div>
									<dt className="font-medium text-slate-900">
										Can FIFO partners compare on-site and home swings?
									</dt>
									<dd>
										Yes. Recreate or import each fly-in fly-out roster cycle as
										Schedule A and B. Common free days are fully free civil dates
										only — home-swing roster positions still count as free only when
										no work interval overlaps that date. Travel days are not
										inferred. Open the{' '}
										<HardNavLink
											href="/shift-work/fifo"
											className="font-medium text-sky-800 underline-offset-2 hover:underline"
										>
											FIFO roster hub
										</HardNavLink>{' '}
										for on-site / home swing vocabulary and 2027 roster examples.
									</dd>
								</div>
							) : null}
						</dl>
					</section>

					<section className="space-y-2" aria-labelledby="dot-method">
						<h2
							id="dot-method"
							className="text-xl font-semibold text-slate-900"
						>
							{isPt ? PT_BR_DOT_SSR.methodTitle : isDe ? DE_DOT_SSR.methodTitle : 'Methodology'}
						</h2>
						<p>
							{isPt ? 'Veja a ' : isDe ? 'Siehe die ' : 'See '}
							<HardNavLink
								href={methodHref}
								className="font-medium text-sky-800 underline-offset-2 hover:underline"
							>
								{isPt ? 'metodologia de escalas' : isDe ? 'Methodik Schichtarbeit' : 'Shift Work methodology'}
							</HardNavLink>{' '}
							{isPt
								? 'para aritmética de ciclo, horas nominais versus decorridas e premissas de fuso. A comparação usa o mesmo motor; quando dois intervalos livres compartilhados têm o mesmo comprimento, o mais cedo é preferido.'
								: isDe
									? 'für Zyklusarithmetik, nominale versus verstrichene Stunden und Sommerzeit-Annahmen. Der Vergleich nutzt denselben Motor; bei gleich langen gemeinsamen Pausen wird die frühere bevorzugt.'
									: 'for cycle arithmetic, nominal vs elapsed hours, and DST assumptions. Comparison uses the same engine; when two shared breaks are the same length, the earlier one is preferred.'}
						</p>
					</section>

					<ImplementedShiftWorkLinks
						locale={locale}
						heading={isPt ? 'Páginas relacionadas' : isDe ? 'Verwandte Seiten' : 'Related pages'}
						ids={[
							'SW-002',
							...((isPt || isDe)
								? []
								: (['SW-FIFO-HUB', 'SW-FIFO-TOOL', 'SW-SCH-14-14'] as const)),
							'SW-COMPARE-SCHEDULES',
							'SW-METHODOLOGY',
							'SW-001',
						]}
					/>
				</article>
			</div>
		</>
	)
}
