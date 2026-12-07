/**
 * Morse Code SEO page registry (Phase W4).
 *
 * Single source of metadata, hreflang coverage, and sitemap eligibility.
 * W5B marks the first four shipped pages release-approved. W6 release
 * promotes trainer and practice so indexing and sitemap can follow.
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
		releaseStatus: 'release-approved',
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
			fr: 'Outils de code Morse | First Calc',
			'pt-BR': 'Ferramentas de código Morse | First Calc',
			it: 'Strumenti del codice Morse | First Calc',
			pl: 'Narzędzia alfabetu Morse’a | First Calc',
			tr: 'Mors kodu araçları | First Calc',
			id: 'Alat kode Morse | First Calc',
		},
		localizedDescriptionFallback: {
			en: 'Translate text and Morse code, browse alphabets, and play Morse audio in your browser.',
			ru: 'Переводите текст и код Морзе, изучайте алфавиты и воспроизводите звук Морзе в браузере.',
			de: 'Text und Morsecode umwandeln, Alphabete nachschlagen und Morse-Audio im Browser abspielen.',
			es: 'Convierta texto y código Morse, consulte alfabetos y reproduzca audio Morse en el navegador.',
			fr: 'Convertissez texte et code Morse, consultez les alphabets et écoutez l’audio Morse dans le navigateur.',
			'pt-BR': 'Converta texto e código Morse, consulte alfabetos e reproduza áudio Morse no navegador.',
			it: 'Converti testo e codice Morse, consulta gli alfabeti e riproduci l’audio Morse nel browser.',
			pl: 'Zamieniaj tekst i kod Morse’a, przeglądaj alfabety i odtwarzaj dźwięk Morse’a w przeglądarce.',
			tr: 'Metin ve Mors kodunu çevirin, alfabelere bakın ve tarayıcıda Mors sesi çalın.',
			id: 'Ubah teks dan kode Morse, jelajahi alfabet, dan putar audio Morse di peramban.',
		},
		relatedPageIds: ['MC-TR', 'MC-AB', 'MC-AU', 'MC-TRN', 'MC-PR'],
		breadcrumbLabelFallback: 'Morse Code',
		localizedBreadcrumbLabel: {
			en: 'Morse Code',
			ru: 'Азбука Морзе',
			de: 'Morsecode',
			es: 'Código Morse',
			fr: 'Code Morse',
			'pt-BR': 'Código Morse',
			it: 'Codice Morse',
			pl: 'Alfabet Morse’a',
			tr: 'Mors kodu',
			id: 'Kode Morse',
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
		releaseStatus: 'release-approved',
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
			fr: 'Traducteur de code Morse | First Calc',
			'pt-BR': 'Tradutor de código Morse | First Calc',
			it: 'Traduttore di codice Morse | First Calc',
			pl: 'Tłumacz alfabetu Morse’a | First Calc',
			tr: 'Mors kodu çevirici | First Calc',
			id: 'Penerjemah kode Morse | First Calc',
		},
		localizedDescriptionFallback: {
			en: 'Convert text to Morse and Morse to text with explicit Latin or Russian alphabet selection.',
			ru: 'Преобразование текста в код Морзе и обратно с явным выбором латинского или русского алфавита.',
			de: 'Text in Morse und Morse in Text umwandeln – mit ausdrücklicher Wahl von Latein oder Russisch.',
			es: 'Convierta texto a Morse y Morse a texto con selección explícita del alfabeto latino o ruso.',
			fr: 'Convertissez le texte en Morse et le Morse en texte avec un choix explicite de l’alphabet latin ou russe.',
			'pt-BR': 'Converta texto em Morse e Morse em texto com escolha explícita do alfabeto latino ou russo.',
			it: 'Converti testo in Morse e Morse in testo con scelta esplicita dell’alfabeto latino o russo.',
			pl: 'Zamieniaj tekst na Morse’a i Morse’a na tekst z jawnym wyborem alfabetu łacińskiego lub rosyjskiego.',
			tr: 'Latin veya Kiril alfabeyi açıkça seçerek metni Mors’a, Mors’u metne çevirin.',
			id: 'Ubah teks ke Morse dan Morse ke teks dengan pilihan alfabet Latin atau Rusia yang eksplisit.',
		},
		relatedPageIds: ['MC-HUB', 'MC-AB', 'MC-AU', 'MC-TRN', 'MC-PR'],
		breadcrumbParentId: 'MC-HUB',
		breadcrumbLabelFallback: 'Translator',
		localizedBreadcrumbLabel: {
			en: 'Translator',
			ru: 'Переводчик',
			de: 'Übersetzer',
			es: 'Traductor',
			fr: 'Traducteur',
			'pt-BR': 'Tradutor',
			it: 'Traduttore',
			pl: 'Tłumacz',
			tr: 'Çevirici',
			id: 'Penerjemah',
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
		releaseStatus: 'release-approved',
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
			fr: 'Alphabet Morse | First Calc',
			'pt-BR': 'Alfabeto Morse | First Calc',
			it: 'Alfabeto Morse | First Calc',
			pl: 'Alfabet Morse’a | First Calc',
			tr: 'Mors alfabesi | First Calc',
			id: 'Alfabet Morse | First Calc',
		},
		localizedDescriptionFallback: {
			en: 'Interactive Latin, Russian, digit, and punctuation Morse tables with search and copy.',
			ru: 'Интерактивные таблицы латинских и русских букв, цифр и знаков с поиском и копированием.',
			de: 'Interaktive Tabellen für lateinische und russische Zeichen, Ziffern und Satzzeichen mit Suche und Kopieren.',
			es: 'Tablas interactivas de letras latinas, rusas, cifras y signos con búsqueda y copia.',
			fr: 'Tableaux interactifs des lettres latines, russes, chiffres et signes, avec recherche et copie.',
			'pt-BR': 'Tabelas interativas de letras latinas, russas, dígitos e pontuação com busca e cópia.',
			it: 'Tabelle interattive di lettere latine, russe, cifre e segni con ricerca e copia.',
			pl: 'Interaktywne tabele liter łacińskich, rosyjskich, cyfr i znaków z wyszukiwaniem i kopiowaniem.',
			tr: 'Latin, Rus, rakam ve noktalama için arama ve kopyalama özellikli etkileşimli tablolar.',
			id: 'Tabel interaktif huruf Latin, Rusia, angka, dan tanda baca dengan pencarian dan salin.',
		},
		relatedPageIds: ['MC-HUB', 'MC-TR', 'MC-AU', 'MC-TRN', 'MC-PR'],
		breadcrumbParentId: 'MC-HUB',
		breadcrumbLabelFallback: 'Alphabet',
		localizedBreadcrumbLabel: {
			en: 'Alphabet',
			ru: 'Алфавит',
			de: 'Alphabet',
			es: 'Alfabeto',
			fr: 'Alphabet',
			'pt-BR': 'Alfabeto',
			it: 'Alfabeto',
			pl: 'Alfabet',
			tr: 'Alfabe',
			id: 'Alfabet',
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
		releaseStatus: 'release-approved',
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
			fr: 'Générateur audio Morse | First Calc',
			'pt-BR': 'Gerador de áudio Morse | First Calc',
			it: 'Generatore audio Morse | First Calc',
			pl: 'Generator dźwięku Morse’a | First Calc',
			tr: 'Mors kodu ses üretici | First Calc',
			id: 'Generator audio Morse | First Calc',
		},
		localizedDescriptionFallback: {
			en: 'Play text or Morse as timed tones and download a WAV file in the browser.',
			ru: 'Воспроизводите текст или код Морзе тонами и скачивайте WAV-файл в браузере.',
			de: 'Text oder Morse als getaktete Töne abspielen und eine WAV-Datei im Browser speichern.',
			es: 'Reproduzca texto o Morse como tonos temporizados y descargue un archivo WAV en el navegador.',
			fr: 'Écoutez du texte ou du Morse en tonalités cadencées et téléchargez un fichier WAV dans le navigateur.',
			'pt-BR': 'Reproduza texto ou Morse como tons temporizados e baixe um arquivo WAV no navegador.',
			it: 'Riproduci testo o Morse come toni temporizzati e scarica un file WAV nel browser.',
			pl: 'Odtwarzaj tekst lub Morse’a jako rytmiczne tony i pobieraj plik WAV w przeglądarce.',
			tr: 'Metin veya Mors’u zamanlanmış tonlar olarak çalın ve tarayıcıda WAV dosyası indirin.',
			id: 'Putar teks atau Morse sebagai nada berwaktu dan unduh berkas WAV di peramban.',
		},
		relatedPageIds: ['MC-HUB', 'MC-TR', 'MC-AB', 'MC-TRN', 'MC-PR'],
		breadcrumbParentId: 'MC-HUB',
		breadcrumbLabelFallback: 'Audio generator',
		localizedBreadcrumbLabel: {
			en: 'Audio generator',
			ru: 'Генератор звука',
			de: 'Audiogenerator',
			es: 'Generador de audio',
			fr: 'Générateur audio',
			'pt-BR': 'Gerador de áudio',
			it: 'Generatore audio',
			pl: 'Generator dźwięku',
			tr: 'Ses üretici',
			id: 'Generator audio',
		},
		privacySurface: 'morse',
		notes: 'Farnsworth / effective WPM claims stay deferred to W7.',
	},
	{
		id: 'MC-TRN',
		pageId: 'trainer',
		route: MORSE_PATHS.trainer,
		pageType: 'tool',
		primaryIntent: 'Learn Morse characters by listening and choosing the heard symbol',
		availableLocales: SHIPPED,
		plannedLocales: MORSE_W41_PLANNED_LOCALES,
		releaseStatus: 'release-approved',
		indexabilityPolicy: 'after-release-gate',
		titleKey: 'morse-code.seo.trainer.title',
		descriptionKey: 'morse-code.seo.trainer.description',
		titleFallback: 'Morse Code Trainer | First Calc',
		descriptionFallback:
			'Learn International and Russian Morse characters with audio recognition, feedback, and local progress.',
		localizedTitleFallback: {
			en: 'Morse Code Trainer | First Calc',
			ru: 'Тренажёр азбуки Морзе | First Calc',
			de: 'Morsecode-Trainer | First Calc',
			es: 'Entrenador de código Morse | First Calc',
			fr: 'Entraîneur de code Morse | First Calc',
			'pt-BR': 'Treinador de código Morse | First Calc',
			it: 'Allenatore di codice Morse | First Calc',
			pl: 'Trener alfabetu Morse’a | First Calc',
			tr: 'Mors kodu eğitmeni | First Calc',
			id: 'Pelatih kode Morse | First Calc',
		},
		localizedDescriptionFallback: {
			en: 'Learn International and Russian Morse characters with audio recognition, feedback, and local progress.',
			ru: 'Изучайте международные и русские знаки Морзе: аудирование, мгновенная проверка и локальный прогресс.',
			de: 'Internationale und russische Morsezeichen mit Hörtraining, Rückmeldung und lokalem Fortschritt lernen.',
			es: 'Aprenda caracteres Morse internacionales y rusos con reconocimiento de audio, retroalimentación y progreso local.',
			fr: 'Apprenez les caractères Morse internationaux et russes avec écoute, retour immédiat et progression locale.',
			'pt-BR': 'Aprenda caracteres Morse internacionais e russos com reconhecimento de áudio, retorno imediato e progresso local.',
			it: 'Impara i caratteri Morse internazionali e russi con ascolto, feedback immediato e progressi locali.',
			pl: 'Ucz się międzynarodowych i rosyjskich znaków Morse’a ze słuchu, z natychmiastową informacją i lokalnym postępem.',
			tr: 'Uluslararası ve Rus Mors karakterlerini dinleyerek öğrenin; anında geri bildirim ve yerel ilerleme.',
			id: 'Pelajari karakter Morse Internasional dan Rusia dengan pengenalan audio, umpan balik, dan kemajuan lokal.',
		},
		relatedPageIds: ['MC-HUB', 'MC-PR', 'MC-AB', 'MC-AU'],
		breadcrumbParentId: 'MC-HUB',
		breadcrumbLabelFallback: 'Trainer',
		localizedBreadcrumbLabel: {
			en: 'Trainer',
			ru: 'Тренажёр',
			de: 'Trainer',
			es: 'Entrenador',
			fr: 'Entraîneur',
			'pt-BR': 'Treinador',
			it: 'Allenatore',
			pl: 'Trener',
			tr: 'Eğitmen',
			id: 'Pelatih',
		},
		privacySurface: 'morse',
		notes: 'W6 release. Indexable and sitemap-included with the other Morse tools.',
	},
	{
		id: 'MC-PR',
		pageId: 'practice',
		route: MORSE_PATHS.practice,
		pageType: 'tool',
		primaryIntent: 'Practice Morse letters, digits, groups, words, and phrases',
		availableLocales: SHIPPED,
		plannedLocales: MORSE_W41_PLANNED_LOCALES,
		releaseStatus: 'release-approved',
		indexabilityPolicy: 'after-release-gate',
		titleKey: 'morse-code.seo.practice.title',
		descriptionKey: 'morse-code.seo.practice.description',
		titleFallback: 'Morse Code Practice | First Calc',
		descriptionFallback:
			'Practice Morse letters, digits, mixed groups, words, and phrases with replay and local session stats.',
		localizedTitleFallback: {
			en: 'Morse Code Practice | First Calc',
			ru: 'Практика азбуки Морзе | First Calc',
			de: 'Morsecode-Übung | First Calc',
			es: 'Práctica de código Morse | First Calc',
			fr: 'Entraînement au code Morse | First Calc',
			'pt-BR': 'Prática de código Morse | First Calc',
			it: 'Esercizi di codice Morse | First Calc',
			pl: 'Ćwiczenia alfabetu Morse’a | First Calc',
			tr: 'Mors kodu alıştırması | First Calc',
			id: 'Latihan kode Morse | First Calc',
		},
		localizedDescriptionFallback: {
			en: 'Practice Morse letters, digits, mixed groups, words, and phrases with replay and local session stats.',
			ru: 'Тренируйте буквы, цифры, смешанные группы, слова и фразы Морзе с повтором и локальной статистикой сессии.',
			de: 'Morse-Buchstaben, Ziffern, gemischte Gruppen, Wörter und Phrasen mit Wiederholung und lokaler Sitzungsstatistik üben.',
			es: 'Practique letras, cifras, grupos mixtos, palabras y frases Morse con repetición y estadísticas locales de la sesión.',
			fr: 'Entraînez-vous aux lettres, chiffres, groupes mixtes, mots et phrases Morse avec relecture et statistiques locales.',
			'pt-BR': 'Pratique letras, dígitos, grupos mistos, palavras e frases Morse com repetição e estatísticas locais da sessão.',
			it: 'Esercitati su lettere, cifre, gruppi misti, parole e frasi Morse con replay e statistiche locali della sessione.',
			pl: 'Ćwicz litery, cyfry, grupy mieszane, słowa i frazy Morse’a z powtórką i lokalnymi statystykami sesji.',
			tr: 'Mors harfleri, rakamları, karışık grupları, sözcükleri ve ifadeleri tekrar ve yerel oturum istatistikleriyle çalışın.',
			id: 'Latih huruf, angka, kelompok campuran, kata, dan frasa Morse dengan putar ulang dan statistik sesi lokal.',
		},
		relatedPageIds: ['MC-HUB', 'MC-TRN', 'MC-TR', 'MC-AU'],
		breadcrumbParentId: 'MC-HUB',
		breadcrumbLabelFallback: 'Practice',
		localizedBreadcrumbLabel: {
			en: 'Practice',
			ru: 'Практика',
			de: 'Übung',
			es: 'Práctica',
			fr: 'Entraînement',
			'pt-BR': 'Prática',
			it: 'Esercizi',
			pl: 'Ćwiczenia',
			tr: 'Alıştırma',
			id: 'Latihan',
		},
		privacySurface: 'morse',
		notes: 'W6 release. Indexable and sitemap-included with the other Morse tools.',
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
