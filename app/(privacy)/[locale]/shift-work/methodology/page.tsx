import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ImplementedShiftWorkLinks } from '@/components/shift-work/seo/implemented-links'
import {
	ShiftWorkBreadcrumbs,
	ShiftWorkJsonLd,
} from '@/components/shift-work/seo/shift-work-page-chrome'
import { requireImplementedShiftWorkLocale } from '@/lib/shift-work/i18n/access'
import { buildShiftWorkMetadataById } from '@/lib/shift-work/seo'

type PageProps = {
	params: { locale: string }
}

export const metadata: Metadata = buildShiftWorkMetadataById(
	'en',
	'SW-METHODOLOGY',
)

export default function ShiftWorkMethodologyPage ({ params }: PageProps) {
	const locale = requireImplementedShiftWorkLocale('SW-METHODOLOGY', params.locale)
	if (!locale) {
		notFound()
	}

	return (
		<>
			<ShiftWorkJsonLd pageId="SW-METHODOLOGY" variant="article" />
			<ShiftWorkBreadcrumbs pageId="SW-METHODOLOGY" />
			<article className="mx-auto max-w-3xl space-y-6 px-4 py-6">
				<header className="space-y-2">
					<h1 className="text-3xl font-semibold tracking-tight text-slate-900">
						Shift Work calculation methodology
					</h1>
					<p className="text-base text-slate-700">
						How First Calc models rotating shifts. This page describes the
						implemented calculation contracts — not marketing accuracy guarantees
						or professional certifications.
					</p>
				</header>

				<section className="space-y-2">
					<h2 className="text-xl font-semibold text-slate-900">
						Cycle arithmetic
					</h2>
					<p className="text-sm text-slate-700">
						A schedule stores an ordered cycle of shift-definition ids. Cycle
						length is the number of positions. Position for a civil date is
						computed from the first day of cycle (anchor), cycle offset, and day
						distance using modulo arithmetic.
					</p>
				</section>

				<section className="space-y-2">
					<h2 className="text-xl font-semibold text-slate-900">
						First day of cycle (anchor)
					</h2>
					<p className="text-sm text-slate-700">
						The anchor date is the inclusive cycle origin. With offset 0, the
						anchor maps to cycle position 0. A non-zero offset skips that many
						positions from the origin before the pattern is read. The anchor is
						not always the first working day.
					</p>
				</section>

				<section className="space-y-2">
					<h2 className="text-xl font-semibold text-slate-900">
						Assignment starts versus days with work
					</h2>
					<p className="text-sm text-slate-700">
						An <strong>assignment start</strong> is the civil date where a duty
						begins. A <strong>cycle position without a new assignment</strong> is
						a slot where the repeating pattern does not start a new duty — it is
						not automatically a full day off if a long duty from an earlier day is
						still running. <strong>Days with work</strong> (occupied civil dates)
						are every civil day overlapped by the resolved work interval, including
						overnight carry-in. <strong>Full days off</strong> (fully free civil
						dates) have no work overlap. Statistics report assignment starts, days
						with work, and full days off separately.
					</p>
				</section>

				<section className="space-y-2">
					<h2 className="text-xl font-semibold text-slate-900">
						Continuous elapsed rest versus nominal civil spacing
					</h2>
					<p className="text-sm text-slate-700">
						<strong>Continuous elapsed rest</strong> is the actual time between
						resolved work-interval instants: from one duty end to the next duty
						start after timezone resolution. <strong>Nominal civil spacing</strong>{' '}
						describes the scheduled wall-clock or civil-time separation people
						usually name in everyday language (for example “about 96 hours off” in
						a 48/96 label). These quantities may differ across daylight-saving
						transitions. Pattern names such as 24/48, 48/96, and 24/72 refer to
						nominal civil spacing; they do not guarantee that continuous elapsed
						rest is always identical to that label in every timezone.
					</p>
				</section>

				<section className="space-y-2">
					<h2 className="text-xl font-semibold text-slate-900">
						Nominal versus elapsed hours
					</h2>
					<p className="text-sm text-slate-700">
						Nominal duration comes from the shift definition (scheduled length).
						Elapsed duration is the timezone-resolved interval length. Clipped
						elapsed minutes respect the reporting range bounds. Break minutes may
						be recorded on definitions; the current calculator does not subtract
						them from clipped elapsed hours.
					</p>
				</section>

				<section className="space-y-2">
					<h2 className="text-xl font-semibold text-slate-900">
						Overnight and multi-day shifts
					</h2>
					<p className="text-sm text-slate-700">
						Duties longer than the remaining portion of a civil day continue into
						following civil dates. Calendar cells can show assignment starts,
						carry-in occupancy, or fully free days. For 48/96-style examples, a
						nominal 48-hour duty with about 96 hours of nominal civil rest spacing
						still depends on civil-time and DST semantics for the exact calendar
						footprint and continuous elapsed rest.
					</p>
				</section>

				<section className="space-y-2">
					<h2 className="text-xl font-semibold text-slate-900">
						Timezone and DST handling
					</h2>
					<p className="text-sm text-slate-700">
						Each schedule has an IANA timezone. Interval resolution uses that zone
						so DST transitions can change elapsed length relative to nominal
						minutes. Fixed public examples on this site often use UTC for a stable
						reference and state that choice beside the tables.
					</p>
				</section>

				<section className="space-y-2">
					<h2 className="text-xl font-semibold text-slate-900">
						Reporting boundaries
					</h2>
					<p className="text-sm text-slate-700">
						Reporting ranges are inclusive civil-date windows with a reporting
						timezone. Public date bounds and internal expansion bounds follow the
						Architecture contracts (including lookback for carry-in). Nonexistent
						calendar dates are rejected.
					</p>
				</section>

				<section className="space-y-2">
					<h2 className="text-xl font-semibold text-slate-900">
						Which patterns appear in the tools
					</h2>
					<p className="text-sm text-slate-700">
						Only independently checked, releasable patterns are offered in the UI.
						Complex named rotations remain unavailable until they pass that check.
						Pattern pages always reference those releasable ids.
					</p>
				</section>

				<section className="space-y-2">
					<h2 className="text-xl font-semibold text-slate-900">
						Calculation limitations
					</h2>
					<ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
						<li>No payroll, overtime multipliers, or statutory leave engines.</li>
						<li>
							No claim that a generic pattern equals a specific agency roster.
						</li>
						<li>
							Annual example tables depend on the first day of cycle, offset, and
							timezone — they must not be quoted as universal constants.
						</li>
						<li>
							Schedules can be saved in the browser and restored from a JSON
							backup. PDF, print, ICS, and CSV exports are generated locally in
							the browser — personal schedules are not uploaded.
						</li>
					</ul>
				</section>

				<section className="space-y-2">
					<h2 className="text-xl font-semibold text-slate-900">
						How definitions are kept honest
					</h2>
					<p className="text-sm text-slate-700">
						Calculation behavior is covered by automated tests. Formula or contract
						changes require a cited source or focused tests. Public page revision
						markers change only after meaningful content updates — not for
						artificial freshness.
					</p>
				</section>

				<ImplementedShiftWorkLinks
					ids={[
						'SW-001',
						'SW-002',
						'SW-003',
						'SW-SCH-INDEX',
						'SW-SCH-4-4',
						'SW-SCH-24-48',
						'SW-SCH-48-96',
					]}
				/>
			</article>
		</>
	)
}
