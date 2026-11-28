import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { HardNavLink } from '@/components/hard-nav-link'
import { createT, loadNamespaces, type Locale } from '@/lib/i18n'
import { locales } from '@/lib/i18n'

type PageProps = {
	params: { locale: string }
}

export const metadata: Metadata = {
	title: 'Shift Work Tools | First Calc',
	description:
		'Plan rotating shift patterns and calendars. Privacy-isolated — no third-party analytics on this page.',
	robots: { index: false, follow: false },
}

export default async function ShiftWorkHubPage ({ params }: PageProps) {
	if (params.locale !== 'en' || !locales.includes(params.locale as Locale)) {
		notFound()
	}
	const dict = await loadNamespaces('en', ['shift-work/ui', 'navigation'])
	const t = createT(dict)

	return (
		<div className="mx-auto max-w-3xl px-4 py-10">
			<p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
				First Calc
			</p>
			<h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
				{t('shift-work/ui.hub.title')}
			</h1>
			<p className="mt-3 text-base text-slate-600">
				{t('shift-work/ui.hub.subtitle')}
			</p>
			<p className="mt-4 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">
				{t('shift-work/ui.hub.privacyNote')}
			</p>
			<div className="mt-8">
				<HardNavLink
					href="/shift-work/calendar"
					className="inline-flex rounded-md bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
				>
					{t('shift-work/ui.hub.openCalendar')}
				</HardNavLink>
			</div>
		</div>
	)
}
