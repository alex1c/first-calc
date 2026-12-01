import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { HardNavLink } from '@/components/hard-nav-link'
import { ShiftCalendarApp } from '@/components/shift-work/shift-calendar-app'
import { ImplementedShiftWorkLinks } from '@/components/shift-work/seo/implemented-links'
import {
	ShiftWorkBreadcrumbs,
	ShiftWorkJsonLd,
} from '@/components/shift-work/seo/shift-work-page-chrome'
import { requireImplementedShiftWorkLocale } from '@/lib/shift-work/i18n/access'
import { buildShiftWorkMetadataById } from '@/lib/shift-work/seo'
import { loadShiftWorkUiDictionary } from '@/lib/shift-work/load-shift-work-ui-dict'

type PageProps = {
	params: { locale: string }
}

export const metadata: Metadata = buildShiftWorkMetadataById('en', 'SW-002')

export default async function ShiftWorkCalendarPage ({ params }: PageProps) {
	const locale = requireImplementedShiftWorkLocale('SW-002', params.locale)
	if (!locale) {
		notFound()
	}

	const initialDict = await loadShiftWorkUiDictionary(locale)

	return (
		<>
			<ShiftWorkJsonLd pageId="SW-002" variant="tool" />
			<ShiftWorkBreadcrumbs pageId="SW-002" />
			<div className="space-y-6 pb-10">
				<section className="mx-auto max-w-6xl space-y-2 px-4 pt-2">
					<p className="text-sm text-slate-600">
						Build a rotating pattern, inspect days with work and full days off,
						apply overrides, and look up any date. Share copies the public tool
						URL only — never your personal configuration.
					</p>
					<ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
						<li>
							Choose a verified pattern or customize a cycle. Unverified named
							rotations (Panama, Pitman, DuPont) are not offered.
						</li>
						<li>
							The first day of cycle and cycle offset control where the pattern
							begins — year totals change when they change.
						</li>
						<li>
							Overnight and multi-day duties can occupy calendar dates after the
							assignment start date.
						</li>
						<li>
							Schedules save in this browser with JSON backup. You can also
							download PDF, print, ICS, and CSV locally — nothing is uploaded.
							See{' '}
							<HardNavLink
								href="/shift-work/methodology"
								className="font-medium text-sky-800 underline-offset-2 hover:underline"
							>
								methodology
							</HardNavLink>{' '}
							for calculation definitions.
						</li>
					</ul>
				</section>

				<ShiftCalendarApp
					sharePath="/shift-work/calendar"
					initialDict={initialDict}
				/>

				<section className="mx-auto max-w-6xl space-y-4 px-4">
					<ImplementedShiftWorkLinks
						ids={[
							'SW-001',
							'SW-003',
							'SW-SCH-INDEX',
							'SW-SCH-4-4',
							'SW-METHODOLOGY',
						]}
					/>
				</section>
			</div>
		</>
	)
}
