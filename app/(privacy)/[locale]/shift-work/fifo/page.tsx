/**
 * FIFO profession hub (Phase 4D).
 *
 * Australian-oriented FIFO planning entry for site-on / home R&R blocks —
 * distinct from generic /schedules/{pattern} pages and not an award calculator.
 */

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { HardNavLink } from '@/components/hard-nav-link'
import { ImplementedShiftWorkLinks } from '@/components/shift-work/seo/implemented-links'
import { FifoTemplateYearTable } from '@/components/shift-work/seo/fifo-template-year-table'
import { FifoRosterComparisonTable } from '@/components/shift-work/seo/fifo-roster-comparison-table'
import {
	ShiftWorkBreadcrumbs,
	ShiftWorkJsonLd,
} from '@/components/shift-work/seo/shift-work-page-chrome'
import { requireImplementedShiftWorkLocale } from '@/lib/shift-work/i18n/access'
import { FIFO_TEMPLATES } from '@/lib/shift-work/fifo'
import { buildShiftWorkMetadataById } from '@/lib/shift-work/seo'

type PageProps = {
	params: { locale: string }
}

export const metadata: Metadata = buildShiftWorkMetadataById('en', 'SW-FIFO-HUB')

const PATTERN_LINKS = [
	{
		href: '/shift-work/schedules/7-on-7-off',
		title: '7 on / 7 off pattern page',
		blurb:
			'Even-time weeks on / weeks off spacing — one-week on-site swing and one-week home swing as a verified civil on/off catalog example.',
	},
	{
		href: '/shift-work/schedules/14-on-14-off',
		title: '14 on / 14 off pattern page',
		blurb:
			'Common 2:2 FIFO roster cycle length (two weeks on-site, two weeks home) kept as a broader verified on/off pattern page.',
	},
	{
		href: '/shift-work/schedules/21-on-21-off',
		title: '21 on / 21 off pattern page',
		blurb: 'Longer even-time roster cycle for extended on-site and home swings.',
	},
	{
		href: '/shift-work/schedules/28-on-28-off',
		title: '28 on / 28 off pattern page',
		blurb: 'Fifty-six-day even-time catalog example for very long fly-in fly-out style swings.',
	},
] as const

export default function FifoHubPage ({ params }: PageProps) {
	const locale = requireImplementedShiftWorkLocale('SW-FIFO-HUB', params.locale)
	if (!locale) {
		notFound()
	}

	return (
		<>
			<ShiftWorkJsonLd pageId="SW-FIFO-HUB" variant="article" />
			<ShiftWorkBreadcrumbs pageId="SW-FIFO-HUB" />
			<article className="mx-auto max-w-3xl space-y-8 px-4 py-6">
				<header className="space-y-2">
					<p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
						First Calc · Profession tools
					</p>
					<h1 className="text-3xl font-semibold tracking-tight text-slate-900">
						FIFO roster calendar
					</h1>
					<p className="text-lg text-slate-700">
						Plan personal life around Australian fly-in fly-out roster cycles —
						on-site swings, home swings, and weeks on / weeks off spacing —
						while keeping broader international even-time search intent. This is
						a private planning aid — not an employer roster, Fair Work Award
						calculator, travel itinerary, or fatigue assessment.
					</p>
				</header>

				<section className="space-y-2" aria-labelledby="fifo-hub-terms">
					<h2
						id="fifo-hub-terms"
						className="text-xl font-semibold text-slate-900"
					>
						FIFO roster terms used here
					</h2>
					<dl className="space-y-2 text-sm text-slate-700">
						<div>
							<dt className="font-medium text-slate-900">FIFO roster</dt>
							<dd>
								A repeating fly-in fly-out roster cycle with rostered on-site
								and home / R&R positions. Employer awards and camp rules vary.
							</dd>
						</div>
						<div>
							<dt className="font-medium text-slate-900">On-site swing</dt>
							<dd>
								The consecutive on-site roster positions in a cycle. Presence
								on-site is not treated as continuous working time — each on-site
								day uses a configurable work interval (12 hours by default).
							</dd>
						</div>
						<div>
							<dt className="font-medium text-slate-900">Home swing</dt>
							<dd>
								The consecutive home / R&R roster positions. First Calc does not
								infer travel days or claim physical presence at home.
							</dd>
						</div>
						<div>
							<dt className="font-medium text-slate-900">Roster cycle</dt>
							<dd>
								The full on-site plus home pattern length (for example 14/14 is
								a 28-day even-time cycle). Assignment starts, occupied civil
								dates, and fully free dates are counted separately.
							</dd>
						</div>
					</dl>
				</section>

				<section
					className="rounded-lg border border-teal-200 bg-teal-50/60 p-4"
					aria-labelledby="fifo-hub-cta"
				>
					<h2
						id="fifo-hub-cta"
						className="text-lg font-semibold text-slate-900"
					>
						Open the FIFO roster calendar
					</h2>
					<p className="mt-1 text-sm text-slate-700">
						Choose a roster pattern, set the cycle start date and timezone, then
						review on-site work intervals, home / R&R positions, and working-hours
						summaries in month or year view.
					</p>
					<HardNavLink
						href="/shift-work/fifo/calendar"
						className="mt-3 inline-flex items-center justify-center rounded-md bg-teal-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-900"
					>
						Open FIFO calendar
					</HardNavLink>
				</section>

				<section className="space-y-3" aria-labelledby="fifo-hub-templates">
					<h2
						id="fifo-hub-templates"
						className="text-xl font-semibold text-slate-900"
					>
						Roster patterns
					</h2>
					<p className="text-sm text-slate-700">
						These are editable planning examples for personal use. Employer
						ratios, travel-day treatment, and camp rules vary. On-site days use a
						configurable working interval (12 hours by default) — never equated
						with 24 hours of continuous work. Home / R&R days are roster
						positions without modeled travel.
					</p>
					<ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
						{FIFO_TEMPLATES.map((template) => (
							<li key={template.id}>
								<span className="font-semibold text-slate-900">
									{template.label}.
								</span>{' '}
								{template.summary}
								{template.catalogMirrored
									? ' Also available as a standard on/off pattern page.'
									: ' Planning example only — not a universal employer roster.'}
							</li>
						))}
					</ul>
				</section>

				<section className="space-y-4" aria-labelledby="fifo-hub-examples">
					<h2
						id="fifo-hub-examples"
						className="text-xl font-semibold text-slate-900"
					>
						Reproducible roster examples
					</h2>
					<p className="text-sm text-slate-700">
						Engine-derived 2027 figures under shared public-example assumptions.
						Compare supported roster cycles first, then open a detailed table for
						one template. Interactive settings on the calendar tool can differ.
						8/6 and 14/7 remain editable planning templates only — not verified
						catalog presets.
					</p>
					<FifoRosterComparisonTable />
					{FIFO_TEMPLATES.map((template) => (
						<FifoTemplateYearTable
							key={template.id}
							templateId={template.id}
						/>
					))}
				</section>

				<section className="space-y-3" aria-labelledby="fifo-hub-faq">
					<h2
						id="fifo-hub-faq"
						className="text-xl font-semibold text-slate-900"
					>
						Questions
					</h2>
					<dl className="space-y-3 text-sm text-slate-700">
						<div>
							<dt className="font-medium text-slate-900">
								What is an Australian FIFO roster in this tool?
							</dt>
							<dd>
								A personal planning model of on-site and home swings with
								configurable hours per on-site day. It is not payroll, Fair Work
								compliance, or a fatigue guarantee.
							</dd>
						</div>
						<div>
							<dt className="font-medium text-slate-900">
								Why are 8/6 and 14/7 not catalog presets?
							</dt>
							<dd>
								They ship as editable FIFO templates for industry planning
								examples. Verified releasable catalog presets require additional
								owner approval after source verification.
							</dd>
						</div>
						<div>
							<dt className="font-medium text-slate-900">
								How do I find shared free days with a partner?
							</dt>
							<dd>
								Use Days Off Together with two personal schedules (including FIFO
								roster copies). A day is commonly free only when neither schedule
								has work occupancy that civil date.
							</dd>
						</div>
					</dl>
				</section>

				<section className="space-y-3" aria-labelledby="fifo-hub-sources">
					<h2
						id="fifo-hub-sources"
						className="text-xl font-semibold text-slate-900"
					>
						Sources and applicability limits
					</h2>
					<p className="text-sm text-slate-700">
						Cited Australian government and industry documents describe FIFO
						practice and award boundaries. They are used here for context and
						caution language only — First Calc does not encode Fair Work
						compliance, payroll, travel booking, or fatigue safety scoring.
					</p>
					<ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
						<li>
							Queensland Parliament FIFO inquiry report (context on rostered
							on-site then home R&R practices):{' '}
							<a
								href="https://documents.parliament.qld.gov.au/committees/IPNRC/2015/FIFO/02-rpt-009-09Oct2015.pdf"
								className="font-medium text-teal-800 underline-offset-2 hover:underline"
								rel="noopener noreferrer"
								target="_blank"
							>
								Queensland FIFO inquiry PDF
							</a>
						</li>
						<li>
							Fair Work Mining Industry Award 2020 MA000011 §13 (employer work
							cycle obligations — not a First Calc calculator):{' '}
							<a
								href="https://awards.fairwork.gov.au/MA000011.html"
								className="font-medium text-teal-800 underline-offset-2 hover:underline"
								rel="noopener noreferrer"
								target="_blank"
							>
								awards.fairwork.gov.au MA000011
							</a>
						</li>
						<li>
							Industry roster-ratio explanations (employer-specific; not a
							national standard):{' '}
							<a
								href="https://fifoworks.com.au/guides/fifo-rosters-explained"
								className="font-medium text-teal-800 underline-offset-2 hover:underline"
								rel="noopener noreferrer"
								target="_blank"
							>
								FIFOWorks roster guide
							</a>
						</li>
						<li>
							Employer FAQ examples (for example Fortescue FIFO careers
							context):{' '}
							<a
								href="https://careers.fortescue.com/en/why-work-at-fortescue/fifo-at-fortescue"
								className="font-medium text-teal-800 underline-offset-2 hover:underline"
								rel="noopener noreferrer"
								target="_blank"
							>
								Fortescue FIFO careers FAQ
							</a>
						</li>
					</ul>
					<p className="text-sm text-slate-600">
						Travel days may be paid or unpaid and may or may not count as work
						for an employer. This tool does not infer travel dates or claim you
						are physically at home when travel circumstances are unknown.
					</p>
				</section>

				<section className="space-y-3" aria-labelledby="fifo-hub-patterns">
					<h2
						id="fifo-hub-patterns"
						className="text-xl font-semibold text-slate-900"
					>
						Related verified pattern pages
					</h2>
					<p className="text-sm text-slate-700">
						Generic catalog pages define civil on/off spacing. This hub owns
						FIFO site/home vocabulary, configurable on-site hours, and
						profession caveats.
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
						'SW-FIFO-TOOL',
						'SW-SCH-7-7',
						'SW-SCH-14-14',
						'SW-SCH-21-21',
						'SW-SCH-28-28',
						'SW-DAYS-OFF-TOGETHER',
						'SW-003',
						'SW-001',
						'SW-METHODOLOGY',
					]}
				/>
			</article>
		</>
	)
}
