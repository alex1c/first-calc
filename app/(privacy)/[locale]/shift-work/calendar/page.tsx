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
import { resolveShiftWorkLocalePath } from '@/lib/shift-work/i18n/routes'
import { generateShiftWorkPageMetadata } from '@/lib/shift-work/seo/generate-page-metadata'
import { loadShiftWorkUiDictionary } from '@/lib/shift-work/load-shift-work-ui-dict'
import { requireShiftWorkSeoPage } from '@/lib/shift-work/seo'
import { PT_BR_PUBLIC_EXAMPLE_TIMEZONE } from '@/lib/shift-work/seo/page-copy-pt-BR'

type PageProps = {
	params: { locale: string }
}

export async function generateMetadata ({
	params,
}: PageProps): Promise<Metadata> {
	return generateShiftWorkPageMetadata('SW-002', params.locale)
}

export default async function ShiftWorkCalendarPage ({ params }: PageProps) {
	const locale = requireImplementedShiftWorkLocale('SW-002', params.locale)
	if (!locale) {
		notFound()
	}

	const initialDict = await loadShiftWorkUiDictionary(locale)
	const methodologyHref = resolveShiftWorkLocalePath(
		requireShiftWorkSeoPage('SW-METHODOLOGY'),
		locale,
	)
	const sharePath = resolveShiftWorkLocalePath(
		requireShiftWorkSeoPage('SW-002'),
		locale,
	).replace(/^\/pt-BR/, '') || '/shift-work/calendar'

	const intro =
		locale === 'pt-BR'
			? {
					lede:
						'Monte um padrão rotativo, inspecione dias com trabalho e dias de folga completa, aplique alterações e consulte qualquer data. Compartilhar copia apenas a URL pública da ferramenta — nunca sua configuração pessoal.',
					items: [
						'Escolha um padrão verificado ou personalize um ciclo. Rotações nomeadas não verificadas (Panama, Pitman, DuPont) não são oferecidas.',
						'O primeiro dia do ciclo e o deslocamento controlam onde o padrão começa — totais anuais mudam quando eles mudam.',
						'Plantões noturnos e de vários dias podem ocupar datas civis depois da data de início.',
						'As escalas ficam neste navegador com backup JSON. Você também pode baixar PDF, imprimir, ICS e CSV localmente — nada é enviado.',
					],
					methodLink: 'metodologia',
				}
			: {
					lede:
						'Build a rotating pattern, inspect days with work and full days off, apply overrides, and look up any date. Share copies the public tool URL only — never your personal configuration.',
					items: [
						'Choose a verified pattern or customize a cycle. Unverified named rotations (Panama, Pitman, DuPont) are not offered.',
						'The first day of cycle and cycle offset control where the pattern begins — year totals change when they change.',
						'Overnight and multi-day duties can occupy calendar dates after the assignment start date.',
						'Schedules save in this browser with JSON backup. You can also download PDF, print, ICS, and CSV locally — nothing is uploaded.',
					],
					methodLink: 'methodology',
				}

	return (
		<>
			<ShiftWorkJsonLd pageId="SW-002" variant="tool" locale={locale} />
			<ShiftWorkBreadcrumbs pageId="SW-002" locale={locale} />
			<div className="space-y-6 pb-10">
				<section className="mx-auto max-w-6xl space-y-2 px-4 pt-2">
					<p className="text-sm text-slate-600">{intro.lede}</p>
					<ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
						{intro.items.map((item) => (
							<li key={item}>{item}</li>
						))}
						<li>
							{locale === 'pt-BR' ? 'Veja a ' : 'See '}
							<HardNavLink
								href={methodologyHref}
								className="font-medium text-sky-800 underline-offset-2 hover:underline"
							>
								{intro.methodLink}
							</HardNavLink>
							{locale === 'pt-BR'
								? ' para definições de cálculo.'
								: ' for calculation definitions.'}
						</li>
					</ul>
				</section>

				<ShiftCalendarApp
					sharePath={sharePath}
					initialDict={initialDict}
					locale={locale}
					initialTimezone={
						locale === 'pt-BR' ? PT_BR_PUBLIC_EXAMPLE_TIMEZONE : undefined
					}
				/>

				<section className="mx-auto max-w-6xl space-y-4 px-4">
					<ImplementedShiftWorkLinks
						locale={locale}
						heading={
							locale === 'pt-BR' ? 'Páginas relacionadas' : 'Related pages'
						}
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
