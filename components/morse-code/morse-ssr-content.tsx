/**
 * Server-rendered AEO/GEO body for Morse pages (Phase W4).
 * Interactive tools stay above this block. Tables come from the domain catalog.
 */

import { HardNavLink } from '@/components/hard-nav-link'
import type { Dictionary } from '@/lib/i18n'
import { createT } from '@/lib/i18n'
import {
	listDigitMorseRows,
	listLatinMorseRows,
	listMorseCollisionRows,
	listPunctuationMorseRows,
	listRussianMorseRows,
	morsePrivetExamplePattern,
	morseSosExamplePattern,
	morseTimingFacts,
	readSeoFaq,
	readSeoSections,
	requireMorseSeoPage,
	resolveMorseBreadcrumbLabel,
	type MorseSeoPageId,
} from '@/lib/morse-code/seo'
import { localePath } from '@/lib/site-url'
import type { MorseUiLocale } from '@/lib/morse-code/paths'

const SEO_PAGE_KEYS: Record<MorseSeoPageId, string> = {
	'MC-HUB': 'hub',
	'MC-TR': 'translator',
	'MC-AB': 'alphabet',
	'MC-AU': 'audio',
	'MC-TRN': 'trainer',
	'MC-PR': 'practice',
	'MC-KOCH': 'koch',
	'MC-FARN': 'farnsworth',
}

function interpolate (
	template: string,
	values: Record<string, string | number>,
): string {
	return template.replace(/\{(\w+)\}/g, (match, key: string) =>
		key in values ? String(values[key]) : match,
	)
}

function MorseTable ({
	caption,
	rows,
	charLabel,
	patternLabel,
}: {
	caption: string
	rows: readonly { id: string; character: string; pattern: string }[]
	charLabel: string
	patternLabel: string
}) {
	return (
		<table className="mt-3 w-full border-collapse text-left text-sm">
			<caption className="mb-2 text-left font-medium text-slate-800">
				{caption}
			</caption>
			<thead>
				<tr className="border-b border-slate-200">
					<th className="py-1 pr-4 font-semibold">{charLabel}</th>
					<th className="py-1 font-semibold">{patternLabel}</th>
				</tr>
			</thead>
			<tbody>
				{rows.map((row) => (
					<tr key={row.id} className="border-b border-slate-100">
						<td className="py-1 pr-4 font-mono">{row.character}</td>
						<td className="py-1 font-mono">{row.pattern}</td>
					</tr>
				))}
			</tbody>
		</table>
	)
}

export function MorseSsrContent ({
	pageId,
	locale,
	dict,
}: {
	pageId: MorseSeoPageId
	locale: MorseUiLocale
	dict: Dictionary
}) {
	const t = createT(dict)
	const pageKey = SEO_PAGE_KEYS[pageId]
	const definition = t(`morse-code.seo.${pageKey}.definition`)
	const sections = readSeoSections(dict, pageKey)
	const faqs = readSeoFaq(dict, pageKey)
	const sos = morseSosExamplePattern()
	const privet = morsePrivetExamplePattern()
	const timing = morseTimingFacts(20)
	const replacements = {
		pattern: sos,
		sos,
		privet,
		wpm: timing.characterWpm,
		unitMs: Number(timing.unitMs.toFixed(2)),
	}
	const exampleBody = interpolate(
		t(`morse-code.seo.${pageKey}.exampleBody`),
		replacements,
	)
	const timingBody = interpolate(
		t(`morse-code.seo.${pageKey}.timingBody`),
		replacements,
	)
	const related = requireMorseSeoPage(pageId).relatedPageIds
	const charLabel = t('morse-code.ui.alphabet.colChar')
	const patternLabel = t('morse-code.ui.alphabet.colPattern')
	const collisions = listMorseCollisionRows()

	return (
		<section
			className="mt-10 space-y-8 border-t border-slate-200 pt-8"
			data-morse-ssr-content={pageId}
		>
			<p className="text-slate-700">{definition}</p>

			{sections.map((section) => (
				<div key={section.heading}>
					<h2 className="text-xl font-semibold text-slate-900">
						{section.heading}
					</h2>
					<p className="mt-2 text-slate-700">{section.body}</p>
				</div>
			))}

			<div>
				<h2 className="text-xl font-semibold text-slate-900">
					{t(`morse-code.seo.${pageKey}.exampleHeading`)}
				</h2>
				<p className="mt-2 text-slate-700">{exampleBody}</p>
			</div>

			<div>
				<h2 className="text-xl font-semibold text-slate-900">
					{t(`morse-code.seo.${pageKey}.timingHeading`)}
				</h2>
				<p className="mt-2 text-slate-700">{timingBody}</p>
			</div>

			<div>
				<h2 className="text-xl font-semibold text-slate-900">
					{t(`morse-code.seo.${pageKey}.tablesHeading`)}
				</h2>
				{pageId === 'MC-AU' ? (
					<table className="mt-3 w-full border-collapse text-left text-sm">
						<caption className="mb-2 text-left font-medium text-slate-800">
							{t(`morse-code.seo.${pageKey}.tablesHeading`)}
						</caption>
						<thead>
							<tr className="border-b border-slate-200">
								<th className="py-1 pr-4 font-semibold">
									{t('morse-code.ui.ssr.timingElement')}
								</th>
								<th className="py-1 font-semibold">
									{t('morse-code.ui.ssr.timingUnits')}
								</th>
							</tr>
						</thead>
						<tbody>
							<tr className="border-b border-slate-100">
								<td className="py-1 pr-4">
									{t('morse-code.ui.ssr.dot')}
								</td>
								<td className="py-1">{timing.units.dot}</td>
							</tr>
							<tr className="border-b border-slate-100">
								<td className="py-1 pr-4">
									{t('morse-code.ui.ssr.dash')}
								</td>
								<td className="py-1">{timing.units.dash}</td>
							</tr>
							<tr className="border-b border-slate-100">
								<td className="py-1 pr-4">
									{t('morse-code.ui.ssr.intraGap')}
								</td>
								<td className="py-1">
									{timing.units.intraSymbolGap}
								</td>
							</tr>
							<tr className="border-b border-slate-100">
								<td className="py-1 pr-4">
									{t('morse-code.ui.ssr.letterGap')}
								</td>
								<td className="py-1">{timing.units.letterGap}</td>
							</tr>
							<tr>
								<td className="py-1 pr-4">
									{t('morse-code.ui.ssr.wordGap')}
								</td>
								<td className="py-1">{timing.units.wordGap}</td>
							</tr>
						</tbody>
					</table>
				) : null}
				{pageId !== 'MC-AU' ? (
					<>
						<MorseTable
							caption={t('morse-code.ui.ssr.latinLetters')}
							rows={listLatinMorseRows()}
							charLabel={charLabel}
							patternLabel={patternLabel}
						/>
						<MorseTable
							caption={t('morse-code.ui.ssr.russianLetters')}
							rows={listRussianMorseRows()}
							charLabel={charLabel}
							patternLabel={patternLabel}
						/>
						<MorseTable
							caption={t('morse-code.ui.ssr.digits')}
							rows={listDigitMorseRows()}
							charLabel={charLabel}
							patternLabel={patternLabel}
						/>
						<MorseTable
							caption={t('morse-code.ui.ssr.punctuation')}
							rows={listPunctuationMorseRows()}
							charLabel={charLabel}
							patternLabel={patternLabel}
						/>
					</>
				) : null}
				{pageId === 'MC-TR' || pageId === 'MC-HUB' ? (
					<table className="mt-6 w-full border-collapse text-left text-sm">
						<caption className="mb-2 text-left font-medium text-slate-800">
							{t('morse-code.ui.ssr.collisions')}
						</caption>
						<thead>
							<tr className="border-b border-slate-200">
								<th className="py-1 pr-4 font-semibold">
									{patternLabel}
								</th>
								<th className="py-1 pr-4 font-semibold">
									{t('morse-code.ui.ssr.latin')}
								</th>
								<th className="py-1 font-semibold">
									{t('morse-code.ui.ssr.russian')}
								</th>
							</tr>
						</thead>
						<tbody>
							{collisions.map((row) => (
								<tr
									key={row.pattern}
									className="border-b border-slate-100"
								>
									<td className="py-1 pr-4 font-mono">
										{row.pattern}
									</td>
									<td className="py-1 pr-4 font-mono">
										{row.latin}
									</td>
									<td className="py-1 font-mono">{row.ru}</td>
								</tr>
							))}
						</tbody>
					</table>
				) : null}
			</div>

			<div>
				<h2 className="text-xl font-semibold text-slate-900">
					{t('morse-code.ui.ssr.faqHeading')}
				</h2>
				<dl className="mt-3 space-y-4">
					{faqs.map((item) => (
						<div key={item.question}>
							<dt className="font-medium text-slate-900">
								{interpolate(item.question, replacements)}
							</dt>
							<dd className="mt-1 text-slate-700">
								{interpolate(item.answer, replacements)}
							</dd>
						</div>
					))}
				</dl>
			</div>

			<nav aria-label={t(`morse-code.seo.${pageKey}.relatedHeading`)}>
				<h2 className="text-xl font-semibold text-slate-900">
					{t(`morse-code.seo.${pageKey}.relatedHeading`)}
				</h2>
				<ul className="mt-3 list-disc space-y-1 pl-5">
					{related.map((id) => {
						const relatedPage = requireMorseSeoPage(id)
						return (
							<li key={id}>
								<HardNavLink
									href={localePath(locale, relatedPage.route)}
									className="text-slate-800 underline-offset-2 hover:underline"
								>
									{resolveMorseBreadcrumbLabel(
										relatedPage,
										locale,
									)}
								</HardNavLink>
							</li>
						)
					})}
				</ul>
			</nav>
		</section>
	)
}
