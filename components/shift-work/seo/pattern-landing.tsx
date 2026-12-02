/**
 * Shared SSR + interactive shell for verified pattern landings (3E.2A / 6D).
 */

import { ShiftCalendarApp } from '@/components/shift-work/shift-calendar-app'
import {
	CycleTable,
	EngineStatsPanel,
	PatternKeyFacts,
} from '@/components/shift-work/seo/engine-stats-panel'
import { ImplementedShiftWorkLinks } from '@/components/shift-work/seo/implemented-links'
import {
	ShiftWorkBreadcrumbs,
	ShiftWorkJsonLd,
} from '@/components/shift-work/seo/shift-work-page-chrome'
import type { RoutingLocale } from '@/lib/i18n'
import { loadShiftWorkUiDictionary } from '@/lib/shift-work/load-shift-work-ui-dict'
import {
	type PatternLandingCopy,
} from '@/lib/shift-work/seo/pattern-page-copy'
import { PUBLIC_EXAMPLE } from '@/lib/shift-work/seo/public-examples'
import { PT_BR_PUBLIC_EXAMPLE_TIMEZONE } from '@/lib/shift-work/seo/page-copy-pt-BR'
import {
	DE_PUBLIC_EXAMPLE_TIMEZONE,
	stripMarketLocalePrefix,
} from '@/lib/shift-work/seo/page-copy-de'
import { resolveShiftWorkLocalePath } from '@/lib/shift-work/i18n/routes'
import { requireShiftWorkSeoPage } from '@/lib/shift-work/seo'

export type { PatternLandingCopy }

export async function PatternLanding ({
	copy,
	locale = 'en',
}: {
	copy: PatternLandingCopy
	locale?: RoutingLocale
}) {
	const initialDict = await loadShiftWorkUiDictionary(locale)
	const timezone =
		locale === 'pt-BR'
			? PT_BR_PUBLIC_EXAMPLE_TIMEZONE
			: locale === 'de'
				? DE_PUBLIC_EXAMPLE_TIMEZONE
				: PUBLIC_EXAMPLE.timezone
	const page = requireShiftWorkSeoPage(copy.pageId)
	const sharePath =
		stripMarketLocalePrefix(resolveShiftWorkLocalePath(page, locale)) ||
		copy.slugPath

	const chrome =
		locale === 'pt-BR'
			? {
					planningAid:
						'Usa o mesmo calendário da ferramenta principal de Escala de Trabalho. É um auxílio de planejamento, não a escala oficial de um empregador. As escalas ficam neste navegador com backup JSON, e você pode baixar PDF, ICS e CSV localmente.',
					interactive: 'Calendário interativo',
					dutyTitle: 'Inícios de plantão, dias com trabalho e horas',
					useCases: 'Casos práticos de uso',
					limits: 'Premissas e limitações',
					faq: 'Perguntas e respostas',
					related: 'Páginas relacionadas',
				}
			: locale === 'de'
				? {
						planningAid:
							'Nutzt denselben Kalender wie das Haupt-Tool für Schichtarbeit. Das ist eine Planungshilfe, kein offizieller Dienstplan. Schichtpläne bleiben in diesem Browser mit JSON-Backup; PDF, ICS und CSV erzeugen Sie lokal.',
						interactive: 'Interaktiver Kalender',
						dutyTitle: 'Schichtbeginne, besetzte Tage und Stunden',
						useCases: 'Praktische Anwendungsfälle',
						limits: 'Annahmen und Grenzen',
						faq: 'Fragen und Antworten',
						related: 'Verwandte Seiten',
					}
				: {
						planningAid:
							'Uses the same calendar as the main Shift Work tool. This is a planning aid, not an official department roster. Schedules save in this browser with JSON backup, and you can download PDF, ICS, and CSV locally.',
						interactive: 'Interactive calendar',
						dutyTitle: 'Assignment starts, days with work, and hours',
						useCases: 'Practical use cases',
						limits: 'Assumptions and limitations',
						faq: 'Questions and answers',
						related: 'Related pages',
					}

	return (
		<>
			<ShiftWorkJsonLd pageId={copy.pageId} variant="tool" locale={locale} />
			<ShiftWorkBreadcrumbs pageId={copy.pageId} locale={locale} />
			<article className="mx-auto max-w-6xl space-y-6 px-4 pb-12 pt-2">
				<header className="max-w-3xl space-y-2">
					<h1 className="text-3xl font-semibold tracking-tight text-slate-900">
						{copy.h1}
					</h1>
					<p className="text-base text-slate-700">{copy.definition}</p>
					<p className="text-sm text-slate-600">{chrome.planningAid}</p>
				</header>

				<PatternKeyFacts presetId={copy.presetId} />

				<section aria-label={chrome.interactive} className="space-y-2">
					<h2 className="text-xl font-semibold text-slate-900">
						{chrome.interactive}
					</h2>
					<ShiftCalendarApp
						initialPresetId={copy.presetId}
						initialAnchorDate={PUBLIC_EXAMPLE.anchorDate}
						initialTimezone={timezone}
						initialYear={PUBLIC_EXAMPLE.year}
						initialView="year"
						sharePath={sharePath.startsWith('/shift-work') ? sharePath : copy.slugPath}
						showPageHeader={false}
						initialDict={initialDict}
						locale={locale}
					/>
				</section>

				<CycleTable presetId={copy.presetId} />
				<EngineStatsPanel presetId={copy.presetId} />

				{copy.dutyNotes && copy.dutyNotes.length > 0 && (
					<section className="space-y-2" aria-labelledby="duty-notes">
						<h2 id="duty-notes" className="text-xl font-semibold text-slate-900">
							{chrome.dutyTitle}
						</h2>
						<ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
							{copy.dutyNotes.map((item) => (
								<li key={item}>{item}</li>
							))}
						</ul>
					</section>
				)}

				<section className="space-y-2" aria-labelledby="use-cases">
					<h2 id="use-cases" className="text-xl font-semibold text-slate-900">
						{chrome.useCases}
					</h2>
					<ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
						{copy.useCases.map((item) => (
							<li key={item}>{item}</li>
						))}
					</ul>
				</section>

				<section className="space-y-2" aria-labelledby="limits">
					<h2 id="limits" className="text-xl font-semibold text-slate-900">
						{chrome.limits}
					</h2>
					<ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
						{copy.limitations.map((item) => (
							<li key={item}>{item}</li>
						))}
					</ul>
				</section>

				{copy.faqs.length > 0 && (
					<section className="space-y-3" aria-labelledby="faq">
						<h2 id="faq" className="text-xl font-semibold text-slate-900">
							{chrome.faq}
						</h2>
						{copy.faqs.map((item) => (
							<div key={item.question} className="space-y-1">
								<h3 className="text-base font-semibold text-slate-900">
									{item.question}
								</h3>
								<p className="text-sm text-slate-700">{item.answer}</p>
							</div>
						))}
					</section>
				)}

				<ImplementedShiftWorkLinks
					ids={copy.relatedIds}
					heading={chrome.related}
					locale={locale}
				/>
			</article>
		</>
	)
}
