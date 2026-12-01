import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { HardNavLink } from '@/components/hard-nav-link'
import {
	ShiftWorkBreadcrumbs,
	ShiftWorkJsonLd,
} from '@/components/shift-work/seo/shift-work-page-chrome'
import { requireImplementedShiftWorkLocale } from '@/lib/shift-work/i18n/access'
import { buildShiftWorkMetadataById } from '@/lib/shift-work/seo'

type PageProps = {
	params: { locale: string }
}

export const metadata: Metadata = buildShiftWorkMetadataById('en', 'SW-001')

const POPULAR = [
	{
		href: '/shift-work/schedules/4-on-4-off',
		title: '4 on 4 off',
		blurb:
			'Eight-day rotation: four work days, then four days off. Common for planning life around a repeating block.',
	},
	{
		href: '/shift-work/schedules/24-48',
		title: '24/48',
		blurb:
			'Nominal 24-hour duty followed by two cycle positions without a new start — useful for overnight occupancy examples.',
	},
	{
		href: '/shift-work/schedules/48-96',
		title: '48/96',
		blurb:
			'Nominal 48-hour duty with about 96 hours of nominal civil rest spacing; continuous elapsed rest can differ across DST.',
	},
] as const

export default function ShiftWorkHubPage ({ params }: PageProps) {
	const locale = requireImplementedShiftWorkLocale('SW-001', params.locale)
	if (!locale) {
		notFound()
	}

	return (
		<>
			<ShiftWorkJsonLd pageId="SW-001" variant="tool" />
			<ShiftWorkBreadcrumbs pageId="SW-001" />
			<article className="mx-auto max-w-3xl space-y-6 px-4 py-6">
				<header className="space-y-2">
					<p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
						First Calc
					</p>
					<h1 className="text-3xl font-semibold tracking-tight text-slate-900">
						Shift Work Tools
					</h1>
					<p className="text-lg text-slate-700">
						Plan your life around your shifts — private, browser-first calendars
						built on verified rotating patterns.
					</p>
				</header>

				<section
					className="rounded-lg border border-slate-200 bg-white p-4"
					aria-labelledby="hub-primary-cta"
				>
					<h2 id="hub-primary-cta" className="sr-only">
						Open the shift calendar
					</h2>
					<p className="text-sm text-slate-600">
						Build a custom cycle, apply overrides, and look up any date.
					</p>
					<HardNavLink
						href="/shift-work/calendar"
						className="mt-3 inline-flex items-center justify-center rounded-md bg-sky-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-900"
					>
						Open shift calendar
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
						Shift Work Calendar 2027
					</h2>
					<p className="mt-1 text-sm text-slate-700">
						Year view for 2027 with a practical setup guide and a shared-example
						comparison of the patterns available today.
					</p>
					<HardNavLink
						href="/shift-work/calendar-2027"
						className="mt-3 inline-flex font-semibold text-sky-900 underline-offset-2 hover:underline"
					>
						Open Calendar 2027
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
						Firefighter shift calendar
					</h2>
					<p className="mt-1 text-sm text-slate-700">
						Plan verified 24/48, 48/96, and 24/72 duty examples with crew /
						platoon offsets. Professional planning aid — not an official
						department roster.
					</p>
					<HardNavLink
						href="/shift-work/firefighter"
						className="mt-3 inline-flex font-semibold text-sky-900 underline-offset-2 hover:underline"
					>
						Open firefighter tools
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
						Nurse shift calendar
					</h2>
					<p className="mt-1 text-sm text-slate-700">
						Plan 8-hour and 12-hour day, evening, and night examples with
						overnight occupancy. Professional planning aid — not an employer
						roster or clinical advice tool.
					</p>
					<HardNavLink
						href="/shift-work/nurse"
						className="mt-3 inline-flex font-semibold text-teal-900 underline-offset-2 hover:underline"
					>
						Open nurse tools
					</HardNavLink>
				</section>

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
						href="/shift-work/fifo"
						className="mt-3 inline-flex font-semibold text-teal-900 underline-offset-2 hover:underline"
					>
						Open FIFO tools
					</HardNavLink>
				</section>

				<section className="space-y-3" aria-labelledby="hub-popular">
					<h2
						id="hub-popular"
						className="text-xl font-semibold text-slate-900"
					>
						Popular shift schedules
					</h2>
					<ul className="space-y-3">
						{POPULAR.map((item) => (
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

				<section className="space-y-2" aria-labelledby="hub-catalog">
					<h2
						id="hub-catalog"
						className="text-xl font-semibold text-slate-900"
					>
						Schedule catalog
					</h2>
					<p className="text-sm text-slate-700">
						Browse every verified pattern that currently has a dedicated page, or
						compare shared 2027 example figures across patterns.
					</p>
					<div className="flex flex-wrap gap-x-4 gap-y-2">
						<HardNavLink
							href="/shift-work/schedules"
							className="inline-flex font-semibold text-sky-900 underline-offset-2 hover:underline"
						>
							View all schedules
						</HardNavLink>
						<HardNavLink
							href="/shift-work/compare-schedules"
							className="inline-flex font-semibold text-sky-900 underline-offset-2 hover:underline"
						>
							Compare schedules
						</HardNavLink>
					</div>
				</section>

				<section className="space-y-2" aria-labelledby="hub-method">
					<h2
						id="hub-method"
						className="text-xl font-semibold text-slate-900"
					>
						Methodology and privacy
					</h2>
					<p className="text-sm text-slate-700">
						This section runs without third-party analytics or ads. Personal
						schedules stay in your browser. Read how cycle arithmetic, hours, and
						timezones are calculated before comparing year totals.
					</p>
					<HardNavLink
						href="/shift-work/methodology"
						className="inline-flex font-semibold text-sky-900 underline-offset-2 hover:underline"
					>
						Read methodology
					</HardNavLink>
				</section>

				<section className="space-y-2" aria-labelledby="hub-how">
					<h2 id="hub-how" className="text-lg font-semibold text-slate-900">
						How to use these tools
					</h2>
					<ol className="list-decimal space-y-1 pl-5 text-sm text-slate-700">
						<li>Open the main calendar or a pattern page.</li>
						<li>Set the first day of cycle and timezone.</li>
						<li>
							Review days with work and full days off in month or year view; use
							date lookup to answer “Am I working that day?”
						</li>
						<li>
							Year totals change when the first day of cycle, offset, or timezone
							changes — see methodology for the definitions.
						</li>
					</ol>
				</section>
			</article>
		</>
	)
}
