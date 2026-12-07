import type { Metadata } from 'next'
import { generateShiftWorkPageMetadata } from '@/lib/shift-work/seo/generate-page-metadata'
import { notFound } from 'next/navigation'
import { ImplementedShiftWorkLinks } from '@/components/shift-work/seo/implemented-links'
import {
	ShiftWorkBreadcrumbs,
	ShiftWorkJsonLd,
} from '@/components/shift-work/seo/shift-work-page-chrome'
import { requireImplementedShiftWorkLocale } from '@/lib/shift-work/i18n/access'
import {
	PT_BR_METHODOLOGY_INTRO,
	PT_BR_METHODOLOGY_SECTIONS,
} from '@/lib/shift-work/seo/page-copy-pt-BR'
import {
	DE_METHODOLOGY_INTRO,
	DE_METHODOLOGY_SECTIONS,
} from '@/lib/shift-work/seo/page-copy-de'
import {
	methodologyReferencesHeading,
	SHIFT_WORK_METHODOLOGY_REFERENCES,
} from '@/lib/shift-work/seo/methodology-references'

type PageProps = {
	params: { locale: string }
}

export async function generateMetadata ({
	params,
}: PageProps): Promise<Metadata> {
	return generateShiftWorkPageMetadata('SW-METHODOLOGY', params.locale)
}

const EN_SECTIONS: readonly {
	title: string
	body: string
	list?: readonly string[]
}[] = [
	{
		title: 'Cycle arithmetic',
		body:
			'A schedule stores an ordered cycle of shift-definition ids. Cycle length is the number of positions. Position for a civil date is computed from the first day of cycle (anchor), cycle offset, and day distance using modulo arithmetic.',
	},
	{
		title: 'First day of cycle (anchor)',
		body:
			'The anchor date is the inclusive cycle origin. With offset 0, the anchor maps to cycle position 0. A non-zero offset skips that many positions from the origin before the pattern is read. The anchor is not always the first working day.',
	},
	{
		title: 'Assignment starts versus days with work',
		body:
			'An assignment start is the civil date where a duty begins. A cycle position without a new assignment is a slot where the repeating pattern does not start a new duty — it is not automatically a full day off if a long duty from an earlier day is still running. Days with work (occupied civil dates) are every civil day overlapped by the resolved work interval, including overnight carry-in. Full days off (fully free civil dates) have no work overlap. Statistics report assignment starts, days with work, and full days off separately.',
	},
	{
		title: 'Continuous elapsed rest versus nominal civil spacing',
		body:
			'Continuous elapsed rest is the actual time between resolved work-interval instants: from one duty end to the next duty start after timezone resolution. Nominal civil spacing describes the scheduled wall-clock or civil-time separation people usually name in everyday language (for example “about 96 hours off” in a 48/96 label). These quantities may differ across daylight-saving transitions. Pattern names such as 24/48, 48/96, and 24/72 refer to nominal civil spacing; they do not guarantee that continuous elapsed rest is always identical to that label in every timezone.',
	},
	{
		title: 'Nominal versus elapsed hours',
		body:
			'Nominal duration comes from the shift definition (scheduled length). Elapsed duration is the timezone-resolved interval length. Clipped elapsed minutes respect the reporting range bounds. Break minutes may be recorded on definitions; the current calculator does not subtract them from clipped elapsed hours.',
	},
	{
		title: 'Overnight and multi-day shifts',
		body:
			'Duties longer than the remaining portion of a civil day continue into following civil dates. Calendar cells can show assignment starts, carry-in occupancy, or fully free days. For 48/96-style examples, a nominal 48-hour duty with about 96 hours of nominal civil rest spacing still depends on civil-time and DST semantics for the exact calendar footprint and continuous elapsed rest.',
	},
	{
		title: 'Timezone and DST handling',
		body:
			'Each schedule has an IANA timezone. Interval resolution uses that zone so DST transitions can change elapsed length relative to nominal minutes. Fixed public examples on this site often use UTC for a stable reference and state that choice beside the tables.',
	},
	{
		title: 'Reporting boundaries',
		body:
			'Reporting ranges are inclusive civil-date windows with a reporting timezone. Public date bounds and internal expansion bounds follow the Architecture contracts (including lookback for carry-in). Nonexistent calendar dates are rejected.',
	},
	{
		title: 'Which patterns appear in the tools',
		body:
			'Only independently checked, releasable patterns are offered in the UI. Complex named rotations remain unavailable until they pass that check. Pattern pages always reference those releasable ids.',
	},
	{
		title: 'Calculation limitations',
		body: '',
		list: [
			'No payroll, overtime multipliers, or statutory leave engines.',
			'No claim that a generic pattern equals a specific agency roster.',
			'Annual example tables depend on the first day of cycle, offset, and timezone — they must not be quoted as universal constants.',
			'Schedules can be saved in the browser and restored from a JSON backup. PDF, print, ICS, and CSV exports are generated locally in the browser — personal schedules are not uploaded.',
		],
	},
	{
		title: 'How definitions are kept honest',
		body:
			'Calculation behavior is covered by automated tests. Formula or contract changes require a cited source or focused tests. Public page revision markers change only after meaningful content updates — not for artificial freshness.',
	},
]

export default function ShiftWorkMethodologyPage ({ params }: PageProps) {
	const locale = requireImplementedShiftWorkLocale('SW-METHODOLOGY', params.locale)
	if (!locale) {
		notFound()
	}

	const isPt = locale === 'pt-BR'
	const isDe = locale === 'de'
	const sections = isPt
		? PT_BR_METHODOLOGY_SECTIONS
		: isDe
			? DE_METHODOLOGY_SECTIONS
			: EN_SECTIONS
	const h1 = isPt
		? PT_BR_METHODOLOGY_INTRO.h1
		: isDe
			? DE_METHODOLOGY_INTRO.h1
			: 'Shift Work calculation methodology'
	const intro = isPt
		? PT_BR_METHODOLOGY_INTRO.intro
		: isDe
			? DE_METHODOLOGY_INTRO.intro
			: 'How First Calc models rotating shifts. This page describes the implemented calculation contracts — not marketing accuracy guarantees or professional certifications.'
	const referenceLocale = isPt ? 'pt-BR' : isDe ? 'de' : 'en'

	return (
		<>
			<ShiftWorkJsonLd pageId="SW-METHODOLOGY" variant="article" locale={locale} />
			<ShiftWorkBreadcrumbs pageId="SW-METHODOLOGY" locale={locale} />
			<article className="mx-auto max-w-3xl space-y-6 px-4 py-6">
				<header className="space-y-2">
					<h1 className="text-3xl font-semibold tracking-tight text-slate-900">
						{h1}
					</h1>
					<p className="text-base text-slate-700">{intro}</p>
				</header>

				{sections.map((section) => (
					<section key={section.title} className="space-y-2">
						<h2 className="text-xl font-semibold text-slate-900">
							{section.title}
						</h2>
						{section.body ? (
							<p className="text-sm text-slate-700">{section.body}</p>
						) : null}
						{section.list ? (
							<ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
								{section.list.map((item) => (
									<li key={item}>{item}</li>
								))}
							</ul>
						) : null}
					</section>
				))}

				<section className="space-y-2">
					<h2 className="text-xl font-semibold text-slate-900">
						{methodologyReferencesHeading(referenceLocale)}
					</h2>
					<ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
						{SHIFT_WORK_METHODOLOGY_REFERENCES.map((reference) => (
							<li key={reference.id}>
								<a
									href={reference.href}
									className="font-medium text-slate-900 underline"
									rel="noreferrer"
									target="_blank"
								>
									{reference.title[referenceLocale]}
								</a>
								{' — '}
								{reference.note[referenceLocale]}
							</li>
						))}
					</ul>
				</section>

				<ImplementedShiftWorkLinks
					locale={locale}
					heading={isPt ? 'Páginas relacionadas' : isDe ? 'Verwandte Seiten' : 'Related pages'}
					ids={[
						'SW-001',
						'SW-002',
						'SW-003',
						'SW-SCH-INDEX',
						'SW-SCH-4-4',
						'SW-SCH-24-48',
						...((locale === 'en' || locale === 'de') ? (['SW-SCH-48-96'] as const) : []),
					]}
				/>
			</article>
		</>
	)
}
