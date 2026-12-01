import type { Metadata } from 'next'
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
import { buildShiftWorkMetadataById } from '@/lib/shift-work/seo'
import { loadShiftWorkUiDictionary } from '@/lib/shift-work/load-shift-work-ui-dict'

type PageProps = {
	params: { locale: string }
}

export const metadata: Metadata = buildShiftWorkMetadataById(
	'en',
	'SW-DAYS-OFF-TOGETHER',
)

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
	const stretchLabel = stretch
		? `${stretch.lengthDays} days (${stretch.from}–${stretch.to})`
		: 'none'
	const freePreview = demo.commonFree.slice(0, 8).join(', ')

	return (
		<>
			<ShiftWorkJsonLd pageId="SW-DAYS-OFF-TOGETHER" variant="tool" />
			<ShiftWorkBreadcrumbs pageId="SW-DAYS-OFF-TOGETHER" />
			<div className="space-y-8 pb-10 pt-2">
				<section className="mx-auto max-w-6xl space-y-2 px-4">
					<p className="text-sm text-slate-600">
						Find days when both people are free. A day counts as commonly free
						only when neither schedule has any work that day in the reporting
						timezone — including overnight work that started the day before.
					</p>
				</section>

				<DaysOffTogetherApp initialDict={initialDict} />

				<article className="mx-auto max-w-6xl space-y-6 px-4 text-sm text-slate-700">
					<section className="space-y-2" aria-labelledby="dot-definition">
						<h2
							id="dot-definition"
							className="text-xl font-semibold text-slate-900"
						>
							What is a common free day?
						</h2>
						<p>
							A calendar date is commonly free when both Schedule A and Schedule
							B have no work overlapping that day in the reporting timezone.
							Partial free hours are not guessed from unpositioned breaks.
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
							Overnight shifts and timezones
						</h2>
						<p>
							Overnight and multi-day duties can cover calendar dates after the
							shift starts. Comparison uses the same interval engine as the
							calendar, then checks occupancy in one shared reporting timezone —
							which may differ from either person’s schedule timezone.
						</p>
					</section>

					<section className="space-y-2" aria-labelledby="dot-faq">
						<h2
							id="dot-faq"
							className="text-xl font-semibold text-slate-900"
						>
							Questions
						</h2>
						<dl className="space-y-3">
							<div>
								<dt className="font-medium text-slate-900">
									Is this the same as Compare Schedules?
								</dt>
								<dd>
									No.{' '}
									<HardNavLink
										href="/shift-work/compare-schedules"
										className="font-medium text-sky-800 underline-offset-2 hover:underline"
									>
										Compare Schedules
									</HardNavLink>{' '}
									shows shared public examples for verified patterns. Days Off
									Together compares two personal schedules you set up here.
								</dd>
							</div>
							<div>
								<dt className="font-medium text-slate-900">
									Does importing my saved schedule overwrite it?
								</dt>
								<dd>
									No. “Use saved schedule copy” loads a deep copy into Schedule A
									or B for this session only. Your main saved calendar workspace
									is not replaced by comparison edits.
								</dd>
							</div>
							<div>
								<dt className="font-medium text-slate-900">
									What is a full weekend together?
								</dt>
								<dd>
									Saturday and Sunday must both be commonly free and both must
									fall inside the selected period. A Saturday at the end of the
									range without its Sunday does not count.
								</dd>
							</div>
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
						</dl>
					</section>

					<section className="space-y-2" aria-labelledby="dot-method">
						<h2
							id="dot-method"
							className="text-xl font-semibold text-slate-900"
						>
							Methodology
						</h2>
						<p>
							See{' '}
							<HardNavLink
								href="/shift-work/methodology"
								className="font-medium text-sky-800 underline-offset-2 hover:underline"
							>
								Shift Work methodology
							</HardNavLink>{' '}
							for cycle arithmetic, nominal vs elapsed hours, and DST assumptions.
							Comparison uses the same engine; when two shared breaks are the same
							length, the earlier one is preferred.
						</p>
					</section>

					<ImplementedShiftWorkLinks
						ids={[
							'SW-002',
							'SW-FIFO-HUB',
							'SW-FIFO-TOOL',
							'SW-SCH-14-14',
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
