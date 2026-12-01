import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { HardNavLink } from '@/components/hard-nav-link'
import {
	ShiftWorkBreadcrumbs,
	ShiftWorkJsonLd,
} from '@/components/shift-work/seo/shift-work-page-chrome'
import { requireImplementedShiftWorkLocale } from '@/lib/shift-work/i18n/access'
import {
	buildShiftWorkMetadataById,
	listShiftWorkPagesByReleaseStatus,
} from '@/lib/shift-work/seo'

type PageProps = {
	params: { locale: string }
}

export const metadata: Metadata = buildShiftWorkMetadataById('en', 'SW-SCH-INDEX')

export default function ShiftWorkSchedulesIndexPage ({ params }: PageProps) {
	const locale = requireImplementedShiftWorkLocale('SW-SCH-INDEX', params.locale)
	if (!locale) {
		notFound()
	}

	const patterns = listShiftWorkPagesByReleaseStatus('implemented').filter(
		(page) => page.pageType === 'schedule-pattern',
	)

	return (
		<>
			<ShiftWorkJsonLd pageId="SW-SCH-INDEX" variant="article" />
			<ShiftWorkBreadcrumbs pageId="SW-SCH-INDEX" />
			<article className="mx-auto max-w-3xl space-y-6 px-4 py-6">
				<header className="space-y-2">
					<h1 className="text-3xl font-semibold tracking-tight text-slate-900">
						Shift schedules
					</h1>
					<p className="text-base text-slate-700">
						Browse verified rotating patterns that include an interactive calendar
						and example year statistics. Named industrial rotations that are not
						yet independently checked are left out on purpose.
					</p>
				</header>

				<ul className="space-y-3">
					{patterns.map((page) => (
						<li
							key={page.id}
							className="rounded-lg border border-slate-200 bg-white p-4"
						>
							<HardNavLink
								href={page.route}
								className="text-base font-semibold text-sky-900 hover:underline"
							>
								{page.breadcrumbLabelFallback}
							</HardNavLink>
							<p className="mt-1 text-sm text-slate-600">
								{page.descriptionFallback}
							</p>
						</li>
					))}
				</ul>

				<p className="text-sm text-slate-600">
					Need a custom cycle? Use the{' '}
					<HardNavLink
						href="/shift-work/calendar"
						className="font-medium text-sky-800 underline-offset-2 hover:underline"
					>
						main calendar
					</HardNavLink>
					. Compare shared 2027 example figures on{' '}
					<HardNavLink
						href="/shift-work/compare-schedules"
						className="font-medium text-sky-800 underline-offset-2 hover:underline"
					>
						compare schedules
					</HardNavLink>
					. Read the{' '}
					<HardNavLink
						href="/shift-work/methodology"
						className="font-medium text-sky-800 underline-offset-2 hover:underline"
					>
						methodology
					</HardNavLink>{' '}
					before treating year totals as universal.
				</p>
			</article>
		</>
	)
}
