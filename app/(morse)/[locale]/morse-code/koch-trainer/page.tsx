import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { MorseAppPromo } from '@/components/morse-code/morse-app-promo'
import { MorseBreadcrumbs } from '@/components/morse-code/morse-breadcrumbs'
import { MorseJsonLd } from '@/components/morse-code/morse-json-ld'
import { MorseKochTrainer } from '@/components/morse-code/morse-koch-trainer'
import { MorseShare } from '@/components/morse-code/morse-share'
import { MorseSsrContent } from '@/components/morse-code/morse-ssr-content'
import { createT } from '@/lib/i18n'
import { loadMorsePageDictionaries } from '@/lib/morse-code/load-seo-dict'
import { generateMorsePageMetadata } from '@/lib/morse-code/metadata'
import { isMorseUiLocale } from '@/lib/morse-code/paths'
import { readSeoFaq } from '@/lib/morse-code/seo'

type PageProps = {
	params: { locale: string }
}

export async function generateMetadata ({
	params,
}: PageProps): Promise<Metadata> {
	return generateMorsePageMetadata('kochTrainer', params.locale)
}

export default async function MorseKochTrainerPage ({ params }: PageProps) {
	if (!isMorseUiLocale(params.locale)) {
		notFound()
	}
	const locale = params.locale
	const dict = await loadMorsePageDictionaries(locale)
	const t = createT(dict)

	return (
		<div className="container mx-auto px-4 py-8">
			<div className="mx-auto max-w-5xl">
				<MorseJsonLd
					pageId="MC-KOCH"
					locale={locale}
					faqs={readSeoFaq(dict, 'koch')}
					dict={dict}
				/>
				<MorseBreadcrumbs
					locale={locale}
					page="kochTrainer"
					dict={dict}
				/>
				<h1 className="text-3xl font-bold text-slate-900">
					{t('morse-code.ui.koch.h1')}
				</h1>
				<p className="mt-3 mb-6 text-slate-700">
					{t('morse-code.ui.koch.intro')}
				</p>
				<MorseKochTrainer locale={locale} dict={dict} />
				<div className="mt-6">
					<MorseShare locale={locale} page="kochTrainer" dict={dict} />
				</div>
				<MorseAppPromo locale={locale} placement="tool" dict={dict} />
				<MorseSsrContent pageId="MC-KOCH" locale={locale} dict={dict} />
			</div>
		</div>
	)
}
