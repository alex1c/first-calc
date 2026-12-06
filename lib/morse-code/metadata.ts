/**
 * W2 Morse metadata. Pages stay noindex until the W4/W5 release gate.
 * Hreflang lists only EN and RU because those are the implemented pages.
 */

import type { Metadata } from 'next'
import { createT } from '@/lib/i18n'
import { localeUrl } from '@/lib/site-url'
import { loadMorseUiDictionary } from '@/lib/morse-code/load-ui-dict'
import {
	isMorseUiLocale,
	MORSE_PATHS,
	type MorsePageId,
	type MorseUiLocale,
} from '@/lib/morse-code/paths'

const TITLE_KEYS: Record<MorsePageId, string> = {
	hub: 'morse-code.ui.meta.hubTitle',
	translator: 'morse-code.ui.meta.translatorTitle',
	alphabet: 'morse-code.ui.meta.alphabetTitle',
	audioGenerator: 'morse-code.ui.meta.audioTitle',
}

const DESCRIPTION_KEYS: Record<MorsePageId, string> = {
	hub: 'morse-code.ui.meta.hubDescription',
	translator: 'morse-code.ui.meta.translatorDescription',
	alphabet: 'morse-code.ui.meta.alphabetDescription',
	audioGenerator: 'morse-code.ui.meta.audioDescription',
}

export async function generateMorsePageMetadata (
	page: MorsePageId,
	localeParam: string,
): Promise<Metadata> {
	if (!isMorseUiLocale(localeParam)) {
		return { robots: { index: false, follow: false } }
	}
	const locale: MorseUiLocale = localeParam
	const dict = await loadMorseUiDictionary(locale)
	const t = createT(dict)
	const pathname = MORSE_PATHS[page]
	const canonical = localeUrl(locale, pathname)

	return {
		title: t(TITLE_KEYS[page]),
		description: t(DESCRIPTION_KEYS[page]),
		robots: { index: false, follow: false },
		alternates: {
			canonical,
			languages: {
				en: localeUrl('en', pathname),
				ru: localeUrl('ru', pathname),
				'x-default': localeUrl('en', pathname),
			},
		},
	}
}
