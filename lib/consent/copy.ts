/**
 * Consent UI copy with English fallback for all routing locales.
 *
 * Phase 9A.1: when Option B (sitewide minimal analytics) is enabled, banner
 * and analytics copy describe opt-out semantics. Advertising stays opt-in.
 */

import type { Dictionary } from '@/lib/i18n'
import { isSitewideMinimalAnalyticsEnabled } from '@/lib/analytics/policy'

export interface ConsentCopy {
	bannerTitle: string
	bannerBody: string
	acceptAll: string
	rejectAll: string
	customize: string
	preferencesTitle: string
	preferencesBody: string
	essentialTitle: string
	essentialBody: string
	essentialAlwaysOn: string
	analyticsTitle: string
	analyticsBody: string
	advertisingTitle: string
	advertisingBody: string
	save: string
	close: string
	footerLink: string
	dialogLabel: string
}

const EN: ConsentCopy = {
	bannerTitle: 'Privacy preferences',
	bannerBody:
		'We use optional analytics and advertising technologies on general First Calc pages only after you choose. Essential calculator features always work. You can change your mind anytime.',
	acceptAll: 'Accept all',
	rejectAll: 'Reject all',
	customize: 'Customize',
	preferencesTitle: 'Cookie and privacy preferences',
	preferencesBody:
		'Essential storage keeps the site working. Optional analytics and advertising are off until you enable them. The same choice applies in every country.',
	essentialTitle: 'Essential',
	essentialBody:
		'Required for basic site operation and local calculator or schedule storage. Always on.',
	essentialAlwaysOn: 'Always on',
	analyticsTitle: 'Analytics',
	analyticsBody:
		'Helps us understand aggregate usage via Yandex Metrika on general pages when enabled.',
	advertisingTitle: 'Advertising',
	advertisingBody:
		'Allows Yandex Advertising Network ads on general pages when enabled.',
	save: 'Save preferences',
	close: 'Close',
	footerLink: 'Cookie preferences',
	dialogLabel: 'Privacy preference dialog',
}

/** Option B copy — basic Metrika may run until the visitor opts out. */
const EN_OPTION_B: ConsentCopy = {
	...EN,
	bannerBody:
		'First Calc measures basic site traffic with Yandex Metrika (pageviews and sources) across public pages, including Shift Work Tools. Webvisor and click maps are off in our tag configuration. Advertising stays off until you opt in. You can opt out of analytics anytime.',
	preferencesBody:
		'Essential storage keeps the site working. Basic traffic analytics may run until you opt out. Advertising remains off until you enable it. The same controls apply in every country. This is not a claim of universal GDPR/ePrivacy/LGPD compliance.',
	analyticsTitle: 'Basic traffic analytics',
	analyticsBody:
		'Yandex Metrika pageviews and traffic sources on public First Calc pages, including Shift Work Tools. Session replay and click maps are disabled in our initialization. Uncheck to opt out; we respect a saved refusal.',
	rejectAll: 'Reject analytics & ads',
}

const BY_LOCALE: Record<string, ConsentCopy> = {
	en: EN,
	ru: {
		...EN,
		bannerTitle: 'Настройки конфиденциальности',
		bannerBody:
			'Дополнительная аналитика и реклама на обычных страницах First Calc включаются только после вашего выбора. Калькуляторы работают всегда. Решение можно изменить в любой момент.',
		acceptAll: 'Принять все',
		rejectAll: 'Отклонить все',
		customize: 'Настроить',
		preferencesTitle: 'Настройки cookie и конфиденциальности',
		preferencesBody:
			'Необходимые данные нужны для работы сайта. Аналитика и реклама выключены, пока вы их не включите. Одинаковые правила для всех стран.',
		essentialTitle: 'Необходимые',
		essentialBody:
			'Нужны для базовой работы сайта и локального хранения расчётов или графиков. Всегда включены.',
		essentialAlwaysOn: 'Всегда включены',
		analyticsTitle: 'Аналитика',
		analyticsBody:
			'Помогает понимать обезличенное использование через Яндекс Метрику на обычных страницах.',
		advertisingTitle: 'Реклама',
		advertisingBody:
			'Разрешает рекламу Рекламной сети Яндекса на обычных страницах.',
		save: 'Сохранить',
		close: 'Закрыть',
		footerLink: 'Настройки cookie',
		dialogLabel: 'Диалог настроек конфиденциальности',
	},
	es: {
		...EN,
		bannerTitle: 'Preferencias de privacidad',
		bannerBody:
			'Usamos analítica y publicidad opcionales en las páginas generales de First Calc solo después de su elección. Las calculadoras siempre funcionan. Puede cambiar de opinión en cualquier momento.',
		acceptAll: 'Aceptar todo',
		rejectAll: 'Rechazar todo',
		customize: 'Personalizar',
		preferencesTitle: 'Preferencias de cookies y privacidad',
		footerLink: 'Preferencias de cookies',
	},
	tr: {
		...EN,
		bannerTitle: 'Gizlilik tercihleri',
		bannerBody:
			'İsteğe bağlı analitik ve reklamları yalnızca seçiminizden sonra genel First Calc sayfalarında kullanırız. Hesap makineleri her zaman çalışır.',
		acceptAll: 'Tümünü kabul et',
		rejectAll: 'Tümünü reddet',
		customize: 'Özelleştir',
		footerLink: 'Çerez tercihleri',
	},
	hi: {
		...EN,
		bannerTitle: 'गोपनीयता प्राथमिकताएँ',
		bannerBody:
			'वैकल्पिक एनालिटिक्स और विज्ञापन केवल आपकी अनुमति के बाद सामान्य First Calc पृष्ठों पर चलते हैं। कैलकुलेटर हमेशा उपलब्ध रहते हैं।',
		acceptAll: 'सभी स्वीकार करें',
		rejectAll: 'सभी अस्वीकार करें',
		customize: 'अनुकूलित करें',
		footerLink: 'कुकी प्राथमिकताएँ',
	},
	'pt-BR': {
		...EN,
		bannerTitle: 'Preferências de privacidade',
		bannerBody:
			'Usamos análises e publicidade opcionais nas páginas gerais do First Calc somente após a sua escolha. As calculadoras funcionam sempre. Você pode mudar de ideia a qualquer momento.',
		acceptAll: 'Aceitar tudo',
		rejectAll: 'Recusar tudo',
		customize: 'Personalizar',
		preferencesTitle: 'Preferências de cookies e privacidade',
		essentialTitle: 'Essenciais',
		analyticsTitle: 'Análises',
		advertisingTitle: 'Publicidade',
		save: 'Salvar preferências',
		close: 'Fechar',
		footerLink: 'Preferências de cookies',
	},
	de: {
		...EN,
		bannerTitle: 'Datenschutz-Einstellungen',
		bannerBody:
			'Optionale Analyse und Werbung auf allgemeinen First-Calc-Seiten laden wir erst nach Ihrer Wahl. Rechner funktionieren immer. Sie können Ihre Wahl jederzeit ändern.',
		acceptAll: 'Alle akzeptieren',
		rejectAll: 'Alle ablehnen',
		customize: 'Anpassen',
		preferencesTitle: 'Cookie- und Datenschutz-Einstellungen',
		essentialTitle: 'Essenziell',
		analyticsTitle: 'Analyse',
		advertisingTitle: 'Werbung',
		save: 'Einstellungen speichern',
		close: 'Schließen',
		footerLink: 'Cookie-Einstellungen',
	},
}

function readDictString (
	dict: Dictionary | undefined,
	path: string[],
): string | undefined {
	if (!dict) return undefined
	let cursor: unknown = dict
	for (const part of path) {
		if (!cursor || typeof cursor !== 'object') return undefined
		cursor = (cursor as Record<string, unknown>)[part]
	}
	return typeof cursor === 'string' ? cursor : undefined
}

export function resolveConsentCopy (
	locale: string,
	dict?: Dictionary,
): ConsentCopy {
	const optionB = isSitewideMinimalAnalyticsEnabled()
	const localized = BY_LOCALE[locale] || EN
	const base = optionB
		? {
				...localized,
				bannerBody: EN_OPTION_B.bannerBody,
				preferencesBody: EN_OPTION_B.preferencesBody,
				analyticsTitle: EN_OPTION_B.analyticsTitle,
				analyticsBody: EN_OPTION_B.analyticsBody,
				rejectAll: EN_OPTION_B.rejectAll,
			}
		: localized
	const pick = (key: keyof ConsentCopy) =>
		readDictString(dict, ['consent', key]) ||
		readDictString(dict, [key]) ||
		base[key]

	return {
		bannerTitle: pick('bannerTitle'),
		bannerBody: pick('bannerBody'),
		acceptAll: pick('acceptAll'),
		rejectAll: pick('rejectAll'),
		customize: pick('customize'),
		preferencesTitle: pick('preferencesTitle'),
		preferencesBody: pick('preferencesBody'),
		essentialTitle: pick('essentialTitle'),
		essentialBody: pick('essentialBody'),
		essentialAlwaysOn: pick('essentialAlwaysOn'),
		analyticsTitle: pick('analyticsTitle'),
		analyticsBody: pick('analyticsBody'),
		advertisingTitle: pick('advertisingTitle'),
		advertisingBody: pick('advertisingBody'),
		save: pick('save'),
		close: pick('close'),
		footerLink: pick('footerLink'),
		dialogLabel: pick('dialogLabel'),
	}
}
