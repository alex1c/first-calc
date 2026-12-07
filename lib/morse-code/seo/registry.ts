/**
 * Morse Code SEO page registry (Phase W4).
 *
 * Single source of metadata, hreflang coverage, and sitemap eligibility.
 * Pages stay implemented/noindex until W4.1 localization and the W5 gate.
 */

import {
	MORSE_PATHS,
	MORSE_TARGET_LOCALES,
	MORSE_UI_LOCALES,
} from '@/lib/morse-code/paths'
import type {
	MorseReleaseStatus,
	MorseSeoPage,
	MorseSeoPageId,
} from './types'

const SHIPPED = MORSE_UI_LOCALES

/** W4.1 target locales that must not be advertised until genuinely localized. */
export const MORSE_W41_PLANNED_LOCALES = MORSE_TARGET_LOCALES.filter(
	(locale) => !(SHIPPED as readonly string[]).includes(locale),
)

export const MORSE_SEO_PAGES: readonly MorseSeoPage[] = [
	{
		id: 'MC-HUB',
		pageId: 'hub',
		route: MORSE_PATHS.hub,
		pageType: 'hub',
		primaryIntent: 'Discover Morse translator, alphabet, and audio tools',
		availableLocales: SHIPPED,
		plannedLocales: MORSE_W41_PLANNED_LOCALES,
		releaseStatus: 'implemented',
		indexabilityPolicy: 'after-release-gate',
		titleKey: 'morse-code.seo.hub.title',
		descriptionKey: 'morse-code.seo.hub.description',
		titleFallback: 'Morse Code Tools | First Calc',
		descriptionFallback:
			'Translate text and Morse code, browse alphabets, and play Morse audio in your browser.',
		localizedTitleFallback: {
			en: 'Morse Code Tools | First Calc',
			ru: 'Азбука Морзе — инструменты | First Calc',
			de: 'Morsecode-Werkzeuge | First Calc',
			es: 'Herramientas de código Morse | First Calc',
			'pt-BR': 'Ferramentas de código Morse | First Calc',
		},
		localizedDescriptionFallback: {
			en: 'Translate text and Morse code, browse alphabets, and play Morse audio in your browser.',
			ru: 'Переводите текст и код Морзе, изучайте алфавиты и воспроизводите звук Морзе в браузере.',
			de: 'Text und Morsecode umwandeln, Alphabete nachschlagen und Morse-Audio im Browser abspielen.',
			es: 'Convierta texto y código Morse, consulte alfabetos y reproduzca audio Morse en el navegador.',
			'pt-BR': 'Converta texto e código Morse, consulte alfabetos e reproduza áudio Morse no navegador.',
		},
		relatedPageIds: ['MC-TR', 'MC-AB', 'MC-AU'],
		breadcrumbLabelFallback: 'Morse Code',
		localizedBreadcrumbLabel: {
			en: 'Morse Code',
			ru: 'Азбука Морзе',
			de: 'Morsecode',
			es: 'Código Morse',
			'pt-BR': 'Código Morse',
		},
		privacySurface: 'morse',
		notes:
			'Vendor-free (morse) root. Indexing waits for W4.1 + W5. Sitemap/IndexNow stay empty in W4.',
	},
	{
		id: 'MC-TR',
		pageId: 'translator',
		route: MORSE_PATHS.translator,
		pageType: 'tool',
		primaryIntent: 'Convert text to Morse and Morse to text',
		availableLocales: SHIPPED,
		plannedLocales: MORSE_W41_PLANNED_LOCALES,
		releaseStatus: 'implemented',
		indexabilityPolicy: 'after-release-gate',
		titleKey: 'morse-code.seo.translator.title',
		descriptionKey: 'morse-code.seo.translator.description',
		titleFallback: 'Morse Code Translator | First Calc',
		descriptionFallback:
			'Convert text to Morse and Morse to text with explicit Latin or Russian alphabet selection.',
		localizedTitleFallback: {
			en: 'Morse Code Translator | First Calc',
			ru: 'Переводчик азбуки Морзе | First Calc',
			de: 'Morsecode-Übersetzer | First Calc',
			es: 'Traductor de código Morse | First Calc',
			'pt-BR': 'Tradutor de código Morse | First Calc',
		},
		localizedDescriptionFallback: {
			en: 'Convert text to Morse and Morse to text with explicit Latin or Russian alphabet selection.',
			ru: 'Преобразование текста в код Морзе и обратно с явным выбором латинского или русского алфавита.',
			de: 'Text in Morse und Morse in Text umwandeln – mit ausdrücklicher Wahl von Latein oder Russisch.',
			es: 'Convierta texto a Morse y Morse a texto con selección explícita del alfabeto latino o ruso.',
			'pt-BR': 'Converta texto em Morse e Morse em texto com escolha explícita do alfabeto latino ou russo.',
		},
		relatedPageIds: ['MC-HUB', 'MC-AB', 'MC-AU'],
		breadcrumbParentId: 'MC-HUB',
		breadcrumbLabelFallback: 'Translator',
		localizedBreadcrumbLabel: {
			en: 'Translator',
			ru: 'Переводчик',
			de: 'Übersetzer',
			es: 'Traductor',
			'pt-BR': 'Tradutor',
		},
		privacySurface: 'morse',
	},
	{
		id: 'MC-AB',
		pageId: 'alphabet',
		route: MORSE_PATHS.alphabet,
		pageType: 'tool',
		primaryIntent: 'Browse Latin and Russian Morse alphabet tables',
		availableLocales: SHIPPED,
		plannedLocales: MORSE_W41_PLANNED_LOCALES,
		releaseStatus: 'implemented',
		indexabilityPolicy: 'after-release-gate',
		titleKey: 'morse-code.seo.alphabet.title',
		descriptionKey: 'morse-code.seo.alphabet.description',
		titleFallback: 'Morse Code Alphabet | First Calc',
		descriptionFallback:
			'Interactive Latin, Russian, digit, and punctuation Morse tables with search and copy.',
		localizedTitleFallback: {
			en: 'Morse Code Alphabet | First Calc',
			ru: 'Алфавит азбуки Морзе | First Calc',
			de: 'Morsealphabet | First Calc',
			es: 'Alfabeto Morse | First Calc',
			'pt-BR': 'Alfabeto Morse | First Calc',
		},
		localizedDescriptionFallback: {
			en: 'Interactive Latin, Russian, digit, and punctuation Morse tables with search and copy.',
			ru: 'Интерактивные таблицы латинских и русских букв, цифр и знаков с поиском и копированием.',
			de: 'Interaktive Tabellen für lateinische und russische Zeichen, Ziffern und Satzzeichen mit Suche und Kopieren.',
			es: 'Tablas interactivas de letras latinas, rusas, cifras y signos con búsqueda y copia.',
			'pt-BR': 'Tabelas interativas de letras latinas, russas, dígitos e pontuação com busca e cópia.',
		},
		relatedPageIds: ['MC-HUB', 'MC-TR', 'MC-AU'],
		breadcrumbParentId: 'MC-HUB',
		breadcrumbLabelFallback: 'Alphabet',
		localizedBreadcrumbLabel: {
			en: 'Alphabet',
			ru: 'Алфавит',
			de: 'Alphabet',
			es: 'Alfabeto',
			'pt-BR': 'Alfabeto',
		},
		privacySurface: 'morse',
	},
	{
		id: 'MC-AU',
		pageId: 'audioGenerator',
		route: MORSE_PATHS.audioGenerator,
		pageType: 'tool',
		primaryIntent: 'Play encoded Morse as timed tones and export WAV',
		availableLocales: SHIPPED,
		plannedLocales: MORSE_W41_PLANNED_LOCALES,
		releaseStatus: 'implemented',
		indexabilityPolicy: 'after-release-gate',
		titleKey: 'morse-code.seo.audio.title',
		descriptionKey: 'morse-code.seo.audio.description',
		titleFallback: 'Morse Code Audio Generator | First Calc',
		descriptionFallback:
			'Play text or Morse as timed tones and download a WAV file in the browser.',
		localizedTitleFallback: {
			en: 'Morse Code Audio Generator | First Calc',
			ru: 'Генератор звука азбуки Морзе | First Calc',
			de: 'Morsecode-Audiogenerator | First Calc',
			es: 'Generador de audio Morse | First Calc',
			'pt-BR': 'Gerador de áudio Morse | First Calc',
		},
		localizedDescriptionFallback: {
			en: 'Play text or Morse as timed tones and download a WAV file in the browser.',
			ru: 'Воспроизводите текст или код Морзе тонами и скачивайте WAV-файл в браузере.',
			de: 'Text oder Morse als getaktete Töne abspielen und eine WAV-Datei im Browser speichern.',
			es: 'Reproduzca texto o Morse como tonos temporizados y descargue un archivo WAV en el navegador.',
			'pt-BR': 'Reproduza texto ou Morse como tons temporizados e baixe um arquivo WAV no navegador.',
		},
		relatedPageIds: ['MC-HUB', 'MC-TR', 'MC-AB'],
		breadcrumbParentId: 'MC-HUB',
		breadcrumbLabelFallback: 'Audio generator',
		localizedBreadcrumbLabel: {
			en: 'Audio generator',
			ru: 'Генератор звука',
			de: 'Audiogenerator',
			es: 'Generador de audio',
			'pt-BR': 'Gerador de áudio',
		},
		privacySurface: 'morse',
		notes: 'Farnsworth / effective WPM claims stay deferred to W7.',
	},
]

const BY_ID = new Map<MorseSeoPageId, MorseSeoPage>(
	MORSE_SEO_PAGES.map((page) => [page.id, page]),
)

const BY_PAGE_ID = new Map(
	MORSE_SEO_PAGES.map((page) => [page.pageId, page]),
)

export function getMorseSeoPage (
	id: MorseSeoPageId,
): MorseSeoPage | undefined {
	return BY_ID.get(id)
}

export function requireMorseSeoPage (id: MorseSeoPageId): MorseSeoPage {
	const page = getMorseSeoPage(id)
	if (!page) {
		throw new Error(`Unknown Morse SEO page id: ${id}`)
	}
	return page
}

export function getMorseSeoPageByPageId (
	pageId: MorseSeoPage['pageId'],
): MorseSeoPage | undefined {
	return BY_PAGE_ID.get(pageId)
}

export function requireMorseSeoPageByPageId (
	pageId: MorseSeoPage['pageId'],
): MorseSeoPage {
	const page = getMorseSeoPageByPageId(pageId)
	if (!page) {
		throw new Error(`Unknown Morse page id: ${pageId}`)
	}
	return page
}

export function listMorsePagesByReleaseStatus (
	status: MorseReleaseStatus,
): MorseSeoPage[] {
	return MORSE_SEO_PAGES.filter((page) => page.releaseStatus === status)
}

export function listMorseShippedPages (): MorseSeoPage[] {
	return MORSE_SEO_PAGES.filter(
		(page) =>
			page.releaseStatus === 'implemented' ||
			page.releaseStatus === 'release-approved',
	)
}

/**
 * Pages eligible for sitemap emission.
 * Requires release-approved status after the W4.1/W5 public gate.
 */
export function isMorseSitemapEligible (page: MorseSeoPage): boolean {
	if (page.releaseStatus !== 'release-approved') return false
	if (page.indexabilityPolicy === 'never') return false
	return page.availableLocales.length > 0
}

export function listSitemapEligibleMorsePages (): MorseSeoPage[] {
	return MORSE_SEO_PAGES.filter((page) => isMorseSitemapEligible(page))
}

/**
 * Effective robots index flag for metadata generation.
 * Unreleased Morse pages stay noindex until W5.
 */
export function isMorseIndexable (page: MorseSeoPage): boolean {
	if (page.indexabilityPolicy === 'never') return false
	if (page.releaseStatus !== 'release-approved') return false
	return page.indexabilityPolicy === 'after-release-gate'
}
