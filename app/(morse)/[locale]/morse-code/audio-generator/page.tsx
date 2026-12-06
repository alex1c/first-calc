import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { MorseAudioGenerator } from '@/components/morse-code/morse-audio-generator'
import { MorseBreadcrumbs } from '@/components/morse-code/morse-breadcrumbs'
import { createT } from '@/lib/i18n'
import { loadMorseUiDictionary } from '@/lib/morse-code/load-ui-dict'
import { generateMorsePageMetadata } from '@/lib/morse-code/metadata'
import { isMorseUiLocale } from '@/lib/morse-code/paths'

type PageProps = {
	params: { locale: string }
}

export async function generateMetadata ({
	params,
}: PageProps): Promise<Metadata> {
	return generateMorsePageMetadata('audioGenerator', params.locale)
}

export default async function MorseAudioGeneratorPage ({ params }: PageProps) {
	if (!isMorseUiLocale(params.locale)) {
		notFound()
	}
	const locale = params.locale
	const dict = await loadMorseUiDictionary(locale)
	const t = createT(dict)

	return (
		<div className="container mx-auto px-4 py-8">
			<div className="mx-auto max-w-5xl">
				<MorseBreadcrumbs
					locale={locale}
					page="audioGenerator"
					dict={dict}
				/>
				<h1 className="text-3xl font-bold text-slate-900">
					{t('morse-code.ui.audio.h1')}
				</h1>
				<p className="mt-3 mb-6 text-slate-700">
					{t('morse-code.ui.audio.intro')}
				</p>
				<MorseAudioGenerator locale={locale} dict={dict} />
			</div>
		</div>
	)
}
