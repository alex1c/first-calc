import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { HardNavLink } from '@/components/hard-nav-link'
import { MorseBreadcrumbs } from '@/components/morse-code/morse-breadcrumbs'
import { MorseJsonLd } from '@/components/morse-code/morse-json-ld'
import { MorseAppPromo } from '@/components/morse-code/morse-app-promo'
import { MorseShare } from '@/components/morse-code/morse-share'
import { MorseSsrContent } from '@/components/morse-code/morse-ssr-content'
import { createT } from '@/lib/i18n'
import { loadMorsePageDictionaries } from '@/lib/morse-code/load-seo-dict'
import { generateMorsePageMetadata } from '@/lib/morse-code/metadata'
import {
	isMorseUiLocale,
	morseLocalePath,
} from '@/lib/morse-code/paths'
import { readSeoFaq } from '@/lib/morse-code/seo'

type PageProps = {
	params: { locale: string }
}

export async function generateMetadata ({
	params,
}: PageProps): Promise<Metadata> {
	return generateMorsePageMetadata('hub', params.locale)
}

export default async function MorseHubPage ({ params }: PageProps) {
	if (!isMorseUiLocale(params.locale)) {
		notFound()
	}
	const locale = params.locale
	const dict = await loadMorsePageDictionaries(locale)
	const t = createT(dict)

	return (
		<div className="container mx-auto px-4 py-8">
			<div className="mx-auto max-w-4xl">
				<MorseJsonLd
					pageId="MC-HUB"
					locale={locale}
					faqs={readSeoFaq(dict, 'hub')}
					dict={dict}
				/>
				<MorseBreadcrumbs locale={locale} page="hub" dict={dict} />
				<p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">
					{t('morse-code.ui.hub.eyebrow')}
				</p>
				<h1 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
					{t('morse-code.ui.hub.h1')}
				</h1>
				<p className="mt-3 text-lg text-slate-700">
					{t('morse-code.ui.hub.intro')}
				</p>
				<p className="mt-3 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600">
					{t('morse-code.ui.hub.privacyNote')}
				</p>

				<div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					<section className="rounded-lg border border-slate-200 bg-white p-5">
						<h2 className="text-xl font-semibold">
							{t('morse-code.ui.nav.translator')}
						</h2>
						<p className="mt-2 text-sm text-slate-600">
							{t('morse-code.ui.hub.translatorBlurb')}
						</p>
						<HardNavLink
							href={morseLocalePath(locale, 'translator')}
							className="mt-4 inline-flex rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
						>
							{t('morse-code.ui.hub.openTranslator')}
						</HardNavLink>
					</section>
					<section className="rounded-lg border border-slate-200 bg-white p-5">
						<h2 className="text-xl font-semibold">
							{t('morse-code.ui.nav.alphabet')}
						</h2>
						<p className="mt-2 text-sm text-slate-600">
							{t('morse-code.ui.hub.alphabetBlurb')}
						</p>
						<HardNavLink
							href={morseLocalePath(locale, 'alphabet')}
							className="mt-4 inline-flex rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
						>
							{t('morse-code.ui.hub.openAlphabet')}
						</HardNavLink>
					</section>
					<section className="rounded-lg border border-slate-200 bg-white p-5">
						<h2 className="text-xl font-semibold">
							{t('morse-code.ui.nav.audio')}
						</h2>
						<p className="mt-2 text-sm text-slate-600">
							{t('morse-code.ui.hub.audioBlurb')}
						</p>
						<HardNavLink
							href={morseLocalePath(locale, 'audioGenerator')}
							className="mt-4 inline-flex rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
						>
							{t('morse-code.ui.hub.openAudio')}
						</HardNavLink>
					</section>
					<section className="rounded-lg border border-slate-200 bg-white p-5">
						<h2 className="text-xl font-semibold">
							{t('morse-code.ui.nav.trainer')}
						</h2>
						<p className="mt-2 text-sm text-slate-600">
							{t('morse-code.ui.hub.trainerBlurb')}
						</p>
						<HardNavLink
							href={morseLocalePath(locale, 'trainer')}
							className="mt-4 inline-flex rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
						>
							{t('morse-code.ui.hub.openTrainer')}
						</HardNavLink>
					</section>
					<section className="rounded-lg border border-slate-200 bg-white p-5">
						<h2 className="text-xl font-semibold">
							{t('morse-code.ui.nav.practice')}
						</h2>
						<p className="mt-2 text-sm text-slate-600">
							{t('morse-code.ui.hub.practiceBlurb')}
						</p>
						<HardNavLink
							href={morseLocalePath(locale, 'practice')}
							className="mt-4 inline-flex rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
						>
							{t('morse-code.ui.hub.openPractice')}
						</HardNavLink>
					</section>
					<section className="rounded-lg border border-slate-200 bg-white p-5">
						<h2 className="text-xl font-semibold">
							{t('morse-code.ui.nav.koch')}
						</h2>
						<p className="mt-2 text-sm text-slate-600">
							{t('morse-code.ui.hub.kochBlurb')}
						</p>
						<HardNavLink
							href={morseLocalePath(locale, 'kochTrainer')}
							className="mt-4 inline-flex rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
						>
							{t('morse-code.ui.hub.openKoch')}
						</HardNavLink>
					</section>
					<section className="rounded-lg border border-slate-200 bg-white p-5">
						<h2 className="text-xl font-semibold">
							{t('morse-code.ui.nav.farnsworth')}
						</h2>
						<p className="mt-2 text-sm text-slate-600">
							{t('morse-code.ui.hub.farnsworthBlurb')}
						</p>
						<HardNavLink
							href={morseLocalePath(locale, 'farnsworthTrainer')}
							className="mt-4 inline-flex rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
						>
							{t('morse-code.ui.hub.openFarnsworth')}
						</HardNavLink>
					</section>
				</div>

				<div className="mt-6">
					<MorseShare locale={locale} page="hub" dict={dict} />
				</div>

				<MorseAppPromo locale={locale} placement="hub" dict={dict} />

				<MorseSsrContent pageId="MC-HUB" locale={locale} dict={dict} />
			</div>
		</div>
	)
}
