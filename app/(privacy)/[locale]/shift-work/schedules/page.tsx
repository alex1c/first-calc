import type { Metadata } from 'next'
import { generateShiftWorkPageMetadata } from '@/lib/shift-work/seo/generate-page-metadata'
import { notFound } from 'next/navigation'
import { HardNavLink } from '@/components/hard-nav-link'
import {
	ShiftWorkBreadcrumbs,
	ShiftWorkJsonLd,
} from '@/components/shift-work/seo/shift-work-page-chrome'
import { requireImplementedShiftWorkLocale } from '@/lib/shift-work/i18n/access'
import { resolveShiftWorkLocalePath } from '@/lib/shift-work/i18n/routes'
import {
	listShiftWorkShippedPages,
	requireShiftWorkSeoPage,
	resolveShiftWorkBreadcrumbLabel,
} from '@/lib/shift-work/seo'
import { getPtBrPatternLandingCopy } from '@/lib/shift-work/seo/page-copy-pt-BR'
import { getDePatternLandingCopy } from '@/lib/shift-work/seo/page-copy-de'

type PageProps = {
	params: { locale: string }
}

export async function generateMetadata ({
	params,
}: PageProps): Promise<Metadata> {
	return generateShiftWorkPageMetadata('SW-SCH-INDEX', params.locale)
}

export default function ShiftWorkSchedulesIndexPage ({ params }: PageProps) {
	const locale = requireImplementedShiftWorkLocale('SW-SCH-INDEX', params.locale)
	if (!locale) {
		notFound()
	}

	// Enumerate shipped patterns (release-approved after indexing gate).
	const patterns = listShiftWorkShippedPages().filter(
		(page) =>
			page.pageType === 'schedule-pattern' &&
			page.availableLocales.includes(locale),
	)

	const isPt = locale === 'pt-BR'
	const isDe = locale === 'de'

	return (
		<>
			<ShiftWorkJsonLd pageId="SW-SCH-INDEX" variant="article" locale={locale} />
			<ShiftWorkBreadcrumbs pageId="SW-SCH-INDEX" locale={locale} />
			<article className="mx-auto max-w-3xl space-y-6 px-4 py-6">
				<header className="space-y-2">
					<h1 className="text-3xl font-semibold tracking-tight text-slate-900">
						{isPt
							? 'Catálogo de escalas'
							: isDe
								? 'Katalog der Schichtpläne'
								: 'Shift schedules'}
					</h1>
					<p className="text-base text-slate-700">
						{isPt
							? 'Navegue por padrões rotativos verificados com calendário interativo e estatísticas anuais de exemplo. Rotações industriais nomeadas ainda não verificadas ficam de fora de propósito.'
							: isDe
								? 'Durchsuchen Sie geprüfte rotierende Muster mit interaktivem Kalender und Beispieljahresstatistiken. Noch nicht unabhängig geprüfte benannte Industrirotationen bleiben bewusst außen vor.'
								: 'Browse verified rotating patterns that include an interactive calendar and example year statistics. Named industrial rotations that are not yet independently checked are left out on purpose.'}
					</p>
				</header>

				<ul className="space-y-3">
					{patterns.map((page) => {
						const slug = page.route.split('/').pop() || ''
						const ptCopy = isPt ? getPtBrPatternLandingCopy(slug) : null
						const deCopy = isDe ? getDePatternLandingCopy(slug) : null
						const title =
							ptCopy?.h1 ||
							deCopy?.h1 ||
							resolveShiftWorkBreadcrumbLabel(page, locale)
						const description =
							ptCopy?.definition ||
							deCopy?.definition ||
							page.localizedDescriptionFallback?.[locale] ||
							page.descriptionFallback
						return (
							<li
								key={page.id}
								className="rounded-lg border border-slate-200 bg-white p-4"
							>
								<HardNavLink
									href={resolveShiftWorkLocalePath(page, locale)}
									className="text-base font-semibold text-sky-900 hover:underline"
								>
									{title}
								</HardNavLink>
								<p className="mt-1 text-sm text-slate-600">{description}</p>
							</li>
						)
					})}
				</ul>

				<p className="text-sm text-slate-600">
					{isPt ? (
						<>
							Precisa de um ciclo personalizado? Use o{' '}
							<HardNavLink
								href={resolveShiftWorkLocalePath(
									requireShiftWorkSeoPage('SW-002'),
									locale,
								)}
								className="font-medium text-sky-800 underline-offset-2 hover:underline"
							>
								calendário principal
							</HardNavLink>
							. Compare figuras de exemplo de 2027 em{' '}
							<HardNavLink
								href={resolveShiftWorkLocalePath(
									requireShiftWorkSeoPage('SW-COMPARE-SCHEDULES'),
									locale,
								)}
								className="font-medium text-sky-800 underline-offset-2 hover:underline"
							>
								comparar escalas
							</HardNavLink>
							. Leia a{' '}
							<HardNavLink
								href={resolveShiftWorkLocalePath(
									requireShiftWorkSeoPage('SW-METHODOLOGY'),
									locale,
								)}
								className="font-medium text-sky-800 underline-offset-2 hover:underline"
							>
								metodologia
							</HardNavLink>{' '}
							antes de tratar totais anuais como universais.
						</>
					) : isDe ? (
						<>
							Brauchen Sie einen eigenen Zyklus? Nutzen Sie den{' '}
							<HardNavLink
								href={resolveShiftWorkLocalePath(
									requireShiftWorkSeoPage('SW-002'),
									locale,
								)}
								className="font-medium text-sky-800 underline-offset-2 hover:underline"
							>
								Haupt-Schichtkalender
							</HardNavLink>
							. Vergleichen Sie gemeinsame Beispielzahlen für 2027 unter{' '}
							<HardNavLink
								href={resolveShiftWorkLocalePath(
									requireShiftWorkSeoPage('SW-COMPARE-SCHEDULES'),
									locale,
								)}
								className="font-medium text-sky-800 underline-offset-2 hover:underline"
							>
								Schichtpläne vergleichen
							</HardNavLink>
							. Lesen Sie die{' '}
							<HardNavLink
								href={resolveShiftWorkLocalePath(
									requireShiftWorkSeoPage('SW-METHODOLOGY'),
									locale,
								)}
								className="font-medium text-sky-800 underline-offset-2 hover:underline"
							>
								Methodik
							</HardNavLink>
							, bevor Sie Jahreswerte als universell behandeln.
						</>
					) : (
						<>
							Need a custom cycle? Use the{' '}
							<HardNavLink
								href={resolveShiftWorkLocalePath(
									requireShiftWorkSeoPage('SW-002'),
									locale,
								)}
								className="font-medium text-sky-800 underline-offset-2 hover:underline"
							>
								main calendar
							</HardNavLink>
							. Compare shared 2027 example figures on{' '}
							<HardNavLink
								href={resolveShiftWorkLocalePath(
									requireShiftWorkSeoPage('SW-COMPARE-SCHEDULES'),
									locale,
								)}
								className="font-medium text-sky-800 underline-offset-2 hover:underline"
							>
								compare schedules
							</HardNavLink>
							. Read the{' '}
							<HardNavLink
								href={resolveShiftWorkLocalePath(
									requireShiftWorkSeoPage('SW-METHODOLOGY'),
									locale,
								)}
								className="font-medium text-sky-800 underline-offset-2 hover:underline"
							>
								methodology
							</HardNavLink>{' '}
							before treating year totals as universal.
						</>
					)}
				</p>
			</article>
		</>
	)
}
