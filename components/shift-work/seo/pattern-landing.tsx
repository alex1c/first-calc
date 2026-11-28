/**
 * Shared SSR + interactive shell for verified pattern landings (3E.2A / 3E.2A.1).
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
import { PUBLIC_EXAMPLE } from '@/lib/shift-work/seo/public-examples'
import type { ShiftWorkPageId } from '@/lib/shift-work/seo'

export type PatternLandingCopy = {
	pageId: ShiftWorkPageId
	presetId: string
	slugPath: string
	h1: string
	definition: string
	useCases: readonly string[]
	limitations: readonly string[]
	faqs: readonly { question: string; answer: string }[]
	relatedIds: readonly ShiftWorkPageId[]
	dutyNotes?: readonly string[]
}

export function PatternLanding ({ copy }: { copy: PatternLandingCopy }) {
	return (
		<>
			<ShiftWorkJsonLd pageId={copy.pageId} variant="tool" />
			<ShiftWorkBreadcrumbs pageId={copy.pageId} />
			<article className="mx-auto max-w-6xl space-y-6 px-4 pb-12 pt-2">
				<header className="max-w-3xl space-y-2">
					<h1 className="text-3xl font-semibold tracking-tight text-slate-900">
						{copy.h1}
					</h1>
					<p className="text-base text-slate-700">{copy.definition}</p>
					<p className="text-sm text-slate-600">
						Uses the same calendar as the main Shift Work tool. This is a planning
						aid, not an official department roster. Saving, PDF, calendar export,
						and CSV are not available yet.
					</p>
				</header>

				<PatternKeyFacts presetId={copy.presetId} />

				<section aria-label="Interactive calendar" className="space-y-2">
					<h2 className="text-xl font-semibold text-slate-900">
						Interactive calendar
					</h2>
					<ShiftCalendarApp
						initialPresetId={copy.presetId}
						initialAnchorDate={PUBLIC_EXAMPLE.anchorDate}
						initialTimezone={PUBLIC_EXAMPLE.timezone}
						initialYear={PUBLIC_EXAMPLE.year}
						initialView="year"
						sharePath={copy.slugPath}
						showPageHeader={false}
					/>
				</section>

				<CycleTable presetId={copy.presetId} />
				<EngineStatsPanel presetId={copy.presetId} />

				{copy.dutyNotes && copy.dutyNotes.length > 0 && (
					<section className="space-y-2" aria-labelledby="duty-notes">
						<h2 id="duty-notes" className="text-xl font-semibold text-slate-900">
							Assignment starts, days with work, and hours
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
						Practical use cases
					</h2>
					<ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
						{copy.useCases.map((item) => (
							<li key={item}>{item}</li>
						))}
					</ul>
				</section>

				<section className="space-y-2" aria-labelledby="limits">
					<h2 id="limits" className="text-xl font-semibold text-slate-900">
						Assumptions and limitations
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
							Questions and answers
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

				<ImplementedShiftWorkLinks ids={copy.relatedIds} />
			</article>
		</>
	)
}
