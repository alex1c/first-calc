import type { Metadata } from 'next'
import { generateShiftWorkPageMetadata } from '@/lib/shift-work/seo/generate-page-metadata'
import { notFound } from 'next/navigation'
import { HardNavLink } from '@/components/hard-nav-link'
import { ImplementedShiftWorkLinks } from '@/components/shift-work/seo/implemented-links'
import {
	ShiftWorkBreadcrumbs,
	ShiftWorkJsonLd,
} from '@/components/shift-work/seo/shift-work-page-chrome'
import { CompareSchedulesTables } from '@/components/shift-work/seo/year-comparison-table'
import { requireImplementedShiftWorkLocale } from '@/lib/shift-work/i18n/access'
import { resolveShiftWorkLocalePath } from '@/lib/shift-work/i18n/routes'
import { requireShiftWorkSeoPage } from '@/lib/shift-work/seo'
import { PUBLIC_EXAMPLE } from '@/lib/shift-work/seo/public-examples'
import { PT_BR_PUBLIC_EXAMPLE_TIMEZONE } from '@/lib/shift-work/seo/page-copy-pt-BR'
import { DE_PUBLIC_EXAMPLE_TIMEZONE } from '@/lib/shift-work/seo/page-copy-de'

type PageProps = {
	params: { locale: string }
}

export async function generateMetadata ({
	params,
}: PageProps): Promise<Metadata> {
	return generateShiftWorkPageMetadata('SW-COMPARE-SCHEDULES', params.locale)
}


export default function CompareSchedulesPage ({ params }: PageProps) {
	const locale = requireImplementedShiftWorkLocale('SW-COMPARE-SCHEDULES', params.locale)
	if (!locale) {
		notFound()
	}

	const isPt = locale === 'pt-BR'
	const isDe = locale === 'de'
	const exampleTz = isPt
		? PT_BR_PUBLIC_EXAMPLE_TIMEZONE
		: isDe
			? DE_PUBLIC_EXAMPLE_TIMEZONE
			: PUBLIC_EXAMPLE.timezone
	const dotHref = resolveShiftWorkLocalePath(
		requireShiftWorkSeoPage('SW-DAYS-OFF-TOGETHER'),
		locale,
	)

	return (
		<>
			<ShiftWorkJsonLd pageId="SW-COMPARE-SCHEDULES" variant="article" locale={locale} />
			<ShiftWorkBreadcrumbs pageId="SW-COMPARE-SCHEDULES" locale={locale} />
			<article className="mx-auto max-w-6xl space-y-6 px-4 py-6">
				<header className="max-w-3xl space-y-2">
					<h1 className="text-3xl font-semibold tracking-tight text-slate-900">
						{isPt
						? 'Comparar escalas de trabalho'
						: isDe
							? 'Schichtpläne vergleichen'
							: 'Compare shift schedules'}
					</h1>
					<p className="text-base text-slate-700">
						{isPt ? (
							<>
								Figuras lado a lado dos padrões verificados do First Calc com um
								exemplo público compartilhado. Esta página compara padrões padrão —
								não dois calendários pessoais. Para planejamento pessoal, use{' '}
								<HardNavLink
									href={dotHref}
									className="font-medium text-sky-800 underline-offset-2 hover:underline"
								>
									Folgas em comum
								</HardNavLink>
								.
							</>
						) : (
							<>
								Side-by-side figures for verified First Calc patterns using one shared
								public example. This page compares standard patterns — not two personal
								calendars. For personal planning, use{' '}
								<HardNavLink
									href={dotHref}
									className="font-medium text-sky-800 underline-offset-2 hover:underline"
								>
									Days Off Together
								</HardNavLink>
								.
							</>
						)}
					</p>
				</header>

				<section className="space-y-2" aria-labelledby="compare-assumptions">
					<h2
						id="compare-assumptions"
						className="text-xl font-semibold text-slate-900"
					>
						{isPt
							? 'Premissas do exemplo compartilhado'
							: 'Shared example assumptions'}
					</h2>
					<ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
						<li>
							{isPt ? 'Primeiro dia do ciclo: ' : isDe ? 'Erster Zyklustag: ' : 'First day of cycle: '}
							{PUBLIC_EXAMPLE.anchorDate}
						</li>
						<li>
							{isPt ? 'Fuso: ' : isDe ? 'Zeitzone: ' : 'Timezone: '}
							{exampleTz}
						</li>
						<li>
							{isPt ? 'Deslocamento do ciclo: ' : isDe ? 'Zyklusversatz: ' : 'Cycle offset: '}
							{PUBLIC_EXAMPLE.cycleOffset}
						</li>
						<li>
							Reporting window: {PUBLIC_EXAMPLE.reportingFrom} →{' '}
							{PUBLIC_EXAMPLE.reportingTo}
						</li>
						<li>
							Figures come from the verified domain engine. Changing the first day
							of cycle, offset, or timezone changes annual results.
						</li>
						<li>
							Different duty lengths are not ranked as equivalent. Average weekly
							hours use cycle arithmetic, not payroll rules.
						</li>
					</ul>
				</section>

				<CompareSchedulesTables />

				<section className="space-y-2" aria-labelledby="compare-howto">
					<h2
						id="compare-howto"
						className="text-xl font-semibold text-slate-900"
					>
						How to read this comparison
					</h2>
					<ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
						<li>
							<strong>Starts in 2027</strong> counts assignment starts inside the
							year window.
						</li>
						<li>
							<strong>Days with work</strong> counts civil dates overlapped by any
							work interval (can exceed starts for overnight or multi-day duties).
						</li>
						<li>
							<strong>Full days off</strong> counts civil dates with no work
							overlap.
						</li>
						<li>
							Open a pattern page for the interactive calendar, or the{' '}
							<HardNavLink
								href="/shift-work/calendar"
								className="font-medium text-sky-800 underline-offset-2 hover:underline"
							>
								main calendar
							</HardNavLink>{' '}
							to try your own first day of cycle.
						</li>
					</ul>
				</section>

				<ImplementedShiftWorkLinks
					locale={locale}
					heading={isPt ? 'Páginas relacionadas' : isDe ? 'Verwandte Seiten' : 'Related pages'}
					ids={[
						'SW-001',
						'SW-SCH-INDEX',
						'SW-002',
						'SW-003',
						'SW-METHODOLOGY',
					]}
				/>
			</article>
		</>
	)
}
