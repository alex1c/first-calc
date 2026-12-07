/**
 * Morse Code SEO page registry (Phase W4).
 *
 * Single source of metadata, hreflang coverage, and sitemap eligibility.
 * Pages stay implemented/noindex until W4.1 localization and the W5 gate.
 */

import { MORSE_PATHS } from '@/lib/morse-code/paths'
import type {
	MorseReleaseStatus,
	MorseSeoPage,
	MorseSeoPageId,
} from './types'

/** W4.1 target locales that must not be advertised until genuinely localized. */
export const MORSE_W41_PLANNED_LOCALES = [
	'de',
	'es',
	'fr',
	'pt-BR',
	'it',
	'pl',
	'tr',
	'id',
] as const

const EN_RU = ['en', 'ru'] as const

export const MORSE_SEO_PAGES: readonly MorseSeoPage[] = [
	{
		id: 'MC-HUB',
		pageId: 'hub',
		route: MORSE_PATHS.hub,
		pageType: 'hub',
		primaryIntent: 'Discover Morse translator, alphabet, and audio tools',
		availableLocales: EN_RU,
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
		},
		localizedDescriptionFallback: {
			en: 'Translate text and Morse code, browse alphabets, and play Morse audio in your browser.',
			ru: 'Переводите текст и код Морзе, изучайте алфавиты и воспроизводите звук Морзе в браузере.',
		},
		relatedPageIds: ['MC-TR', 'MC-AB', 'MC-AU'],
		breadcrumbLabelFallback: 'Morse Code',
		localizedBreadcrumbLabel: {
			en: 'Morse Code',
			ru: 'Азбука Морзе',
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
		availableLocales: EN_RU,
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
		},
		localizedDescriptionFallback: {
			en: 'Convert text to Morse and Morse to text with explicit Latin or Russian alphabet selection.',
			ru: 'Преобразование текста в код Морзе и обратно с явным выбором латинского или русского алфавита.',
		},
		relatedPageIds: ['MC-HUB', 'MC-AB', 'MC-AU'],
		breadcrumbParentId: 'MC-HUB',
		breadcrumbLabelFallback: 'Translator',
		localizedBreadcrumbLabel: {
			en: 'Translator',
			ru: 'Переводчик',
		},
		privacySurface: 'morse',
	},
	{
		id: 'MC-AB',
		pageId: 'alphabet',
		route: MORSE_PATHS.alphabet,
		pageType: 'tool',
		primaryIntent: 'Browse Latin and Russian Morse alphabet tables',
		availableLocales: EN_RU,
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
		},
		localizedDescriptionFallback: {
			en: 'Interactive Latin, Russian, digit, and punctuation Morse tables with search and copy.',
			ru: 'Интерактивные таблицы латинских и русских букв, цифр и знаков с поиском и копированием.',
		},
		relatedPageIds: ['MC-HUB', 'MC-TR', 'MC-AU'],
		breadcrumbParentId: 'MC-HUB',
		breadcrumbLabelFallback: 'Alphabet',
		localizedBreadcrumbLabel: {
			en: 'Alphabet',
			ru: 'Алфавит',
		},
		privacySurface: 'morse',
	},
	{
		id: 'MC-AU',
		pageId: 'audioGenerator',
		route: MORSE_PATHS.audioGenerator,
		pageType: 'tool',
		primaryIntent: 'Play encoded Morse as timed tones and export WAV',
		availableLocales: EN_RU,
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
		},
		localizedDescriptionFallback: {
			en: 'Play text or Morse as timed tones and download a WAV file in the browser.',
			ru: 'Воспроизводите текст или код Морзе тонами и скачивайте WAV-файл в браузере.',
		},
		relatedPageIds: ['MC-HUB', 'MC-TR', 'MC-AB'],
		breadcrumbParentId: 'MC-HUB',
		breadcrumbLabelFallback: 'Audio generator',
		localizedBreadcrumbLabel: {
			en: 'Audio generator',
			ru: 'Генератор звука',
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
