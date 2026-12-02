/**
 * Localized app-promo copy helpers.
 *
 * Prefer dictionary namespaces when available; fall back to built-in
 * EN / pt-BR / de strings so SSR pages without the apps namespace still work.
 */

import type { AppStoreId } from '@/lib/apps/types'
import type { Dictionary } from '@/lib/i18n'

export interface AppPromoCopy {
	title: string
	description: string
	availabilityNote: string
	storeLabel: Record<'rustore' | 'google_play', string>
}

const FALLBACK: Record<'en' | 'pt-BR' | 'de', AppPromoCopy> = {
	en: {
		title: 'Android Shift Calendar app',
		description:
			'Prefer planning on your phone? An Android companion app is available on RuStore.',
		availabilityNote:
			'RuStore listing only. The mobile app UI is currently Russian. This is not a Google Play listing.',
		storeLabel: {
			rustore: 'Open on RuStore',
			google_play: 'Open on Google Play',
		},
	},
	'pt-BR': {
		title: 'Aplicativo Android de calendário de escalas',
		description:
			'Prefere planejar no celular? Há um aplicativo Android companion disponível na RuStore.',
		availabilityNote:
			'Listagem apenas na RuStore. A interface do aplicativo está em russo. Isto não é uma listagem do Google Play.',
		storeLabel: {
			rustore: 'Abrir na RuStore',
			google_play: 'Abrir no Google Play',
		},
	},
	de: {
		title: 'Android-Schichtkalender-App',
		description:
			'Lieber am Telefon planen? Eine Android-Begleit-App ist im RuStore verfügbar.',
		availabilityNote:
			'Nur RuStore-Eintrag. Die App-Oberfläche ist derzeit auf Russisch. Dies ist kein Google-Play-Eintrag.',
		storeLabel: {
			rustore: 'Im RuStore öffnen',
			google_play: 'Bei Google Play öffnen',
		},
	},
}

function readString (
	dict: Dictionary | undefined,
	path: string[],
): string | undefined {
	if (!dict) {
		return undefined
	}
	let cursor: unknown = dict
	for (const part of path) {
		if (!cursor || typeof cursor !== 'object') {
			return undefined
		}
		cursor = (cursor as Record<string, unknown>)[part]
	}
	return typeof cursor === 'string' ? cursor : undefined
}

export function resolveAppPromoCopy (
	locale: string,
	dict?: Dictionary,
	appId = 'shift-calendar',
): AppPromoCopy {
	const fallback =
		locale === 'pt-BR'
			? FALLBACK['pt-BR']
			: locale === 'de'
				? FALLBACK.de
				: FALLBACK.en

	const title =
		readString(dict, ['apps', appId, 'title']) ??
		readString(dict, [appId, 'title']) ??
		fallback.title
	const description =
		readString(dict, ['apps', appId, 'description']) ??
		readString(dict, [appId, 'description']) ??
		fallback.description
	const availabilityNote =
		readString(dict, ['apps', appId, 'availabilityNote']) ??
		readString(dict, [appId, 'availabilityNote']) ??
		fallback.availabilityNote
	const rustore =
		readString(dict, ['apps', appId, 'storeLabel', 'rustore']) ??
		readString(dict, [appId, 'storeLabel', 'rustore']) ??
		fallback.storeLabel.rustore
	const googlePlay =
		readString(dict, ['apps', appId, 'storeLabel', 'google_play']) ??
		readString(dict, [appId, 'storeLabel', 'google_play']) ??
		fallback.storeLabel.google_play

	return {
		title,
		description,
		availabilityNote,
		storeLabel: {
			rustore,
			google_play: googlePlay,
		},
	}
}

export function storeLabelFor (
	copy: AppPromoCopy,
	store: AppStoreId,
): string {
	if (store === 'rustore') {
		return copy.storeLabel.rustore
	}
	if (store === 'google_play') {
		return copy.storeLabel.google_play
	}
	return store
}
