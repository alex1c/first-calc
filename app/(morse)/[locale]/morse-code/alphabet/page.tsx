import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { MorseAlphabet } from '@/components/morse-code/morse-alphabet'
import { MorseAppPromo } from '@/components/morse-code/morse-app-promo'
import { MorseBreadcrumbs } from '@/components/morse-code/morse-breadcrumbs'
import { MorseJsonLd } from '@/components/morse-code/morse-json-ld'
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
	return generateMorsePageMetadata('alphabet', params.locale)
}

export default async function MorseAlphabetPage ({ params }: PageProps) {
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
					pageId="MC-AB"
					locale={locale}
					faqs={readSeoFaq(dict, 'alphabet')}
					dict={dict}
				/>
				<MorseBreadcrumbs locale={locale} page="alphabet" dict={dict} />
				<h1 className="text-3xl font-bold text-slate-900">
					{t('morse-code.ui.alphabet.h1')}
				</h1>
				<p className="mt-3 mb-6 text-slate-700">
					{t('morse-code.ui.alphabet.intro')}
				</p>
				<MorseAlphabet locale={locale} dict={dict} />
				<MorseAppPromo locale={locale} placement="tool" dict={dict} />
				<MorseSsrContent pageId="MC-AB" locale={locale} dict={dict} />
			</div>
		</div>
	)
}
