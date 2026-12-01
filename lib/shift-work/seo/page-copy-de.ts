/**
 * German SSR editorial copy for Phase 6E selected pages.
 *
 * Natural German Schichtarbeit terminology (Schichtkalender, Schichtplan,
 * Wechselschicht, Früh-/Spät-/Nachtschicht). Avoids ArbZG / Tarifvertrag
 * compliance claims. Kontischicht remains unpublished.
 */

import type { PatternLandingCopy } from '@/lib/shift-work/seo/pattern-page-copy'
import { PATTERN_PAGE_COPY } from '@/lib/shift-work/seo/pattern-page-copy'

const PATTERN_DE: Record<string, Partial<PatternLandingCopy>> = {
	'2-on-2-off': {
		h1: 'Schichtkalender 2 an / 2 frei',
		definition:
			'Ein Schichtplan 2 an / 2 frei ist ein rotierender 4-Tage-Zyklus mit zwei aufeinanderfolgenden Schichtbeginnen und zwei Positionen ohne neuen Beginn. Im geprüften First-Calc-Beispiel sind die Arbeitstage 12-Stunden-Schichten ab 08:00, sofern nicht angepasst.',
	},
	'3-on-3-off': {
		h1: 'Schichtkalender 3 an / 3 frei',
		definition:
			'Ein Schichtplan 3 an / 3 frei ist ein rotierender 6-Tage-Zyklus mit drei aufeinanderfolgenden Schichtbeginnen und drei Positionen ohne neuen Beginn — nützlich für blockweise Freizeitplanung.',
	},
	'4-on-4-off': {
		h1: 'Schichtkalender 4 an / 4 frei',
		definition:
			'Ein Schichtplan 4 an / 4 frei (manchmal als Wechselschicht 4/4 bezeichnet) ist ein 8-Tage-Zyklus mit vier Schichtbeginnen und vier Positionen ohne neuen Beginn. Er hilft, das Leben um einen wiederkehrenden Arbeits-/Freizeitblock zu planen.',
	},
	'5-on-2-off': {
		h1: 'Schichtkalender 5 an / 2 frei',
		definition:
			'Ein Schichtplan 5 an / 2 frei ist ein 7-Tage-Zyklus mit fünf Schichtbeginnen und zwei Positionen ohne neuen Beginn. Er erinnert an eine arbeitsintensive Woche, bleibt aber ein freier Zyklus — nicht zwangsläufig Montag bis Freitag im bürgerlichen Kalender.',
	},
	'7-on-7-off': {
		h1: 'Schichtkalender 7 an / 7 frei',
		definition:
			'Ein Schichtplan 7 an / 7 frei teilt eine 14-Tage-Spanne in eine Woche mit Schichtbeginnen und eine Woche ohne neue Beginne — nützlich für Wechselschicht-Wochenplanung.',
	},
	'24-48': {
		h1: 'Schichtkalender 24/48',
		definition:
			'Ein Schichtplan im Stil 24/48 beschreibt eine 24-Stunden-Schicht mit etwa 48 Stunden nominalem bürgerlichem Ruheabstand. Das geprüfte First-Calc-Beispiel nutzt einen Dreitagezyklus. Nachtfortsetzung und Zeitzone bestimmen, welche Kalenderdaten Arbeit tragen. Das ist kein offizieller Feuerwehr-Dienstplan.',
	},
	'48-96': {
		h1: 'Schichtkalender 48/96',
		definition:
			'Ein Schichtplan im Stil 48/96 beschreibt eine nominale 48-Stunden-Schicht mit etwa 96 Stunden nominalem bürgerlichem Ruheabstand. Nachtfortsetzung und Zeitzone bestimmen die genaue Kalenderbelegung. Das ist kein offizieller Feuerwehr-Dienstplan und kein Kontischicht-System.',
	},
}

export function getDePatternLandingCopy (
	slug: string,
): PatternLandingCopy | null {
	const base = PATTERN_PAGE_COPY[slug]
	const overlay = PATTERN_DE[slug]
	if (!base || !overlay) return null
	return {
		...base,
		...overlay,
		useCases: [
			'Freie Tage und Termine entlang des Schichtzyklus planen',
			'Vollständig freie Tage in einem Jahresbeispiel mit festem Zyklusbeginn zählen',
			'Das Arbeits- und Freizeitmuster für Familie oder Partner erklären',
		],
		limitations: [
			'Arbeitsorte können andere Dauern, Uhrzeiten oder Versätze nutzen.',
			'Dies ist keine Beratung zu Arbeitszeitgesetz, Überstunden oder Tarifverträgen.',
			'Die Jahresstatistik dieser Seite gilt nur für das feste öffentliche Beispiel.',
			'Die Überlappung mit Wochenenden hängt vom ersten Tag des Zyklus ab.',
		],
		faqs: [
			{
				question: `Ist jeder ${overlay.h1?.replace('Schichtkalender ', '') || slug}-Plan identisch?`,
				answer:
					'Nein. Beginnzeiten, Schichtdauer und Versätze variieren. First Calc veröffentlicht nur diesen expliziten geprüften Zyklus.',
			},
			...(overlay.faqs || []),
		],
	}
}

export const DE_HUB_COPY = {
	eyebrow: 'First Calc',
	h1: 'Schichtarbeit-Tools',
	intro:
		'Planen Sie Ihr Leben um die Schicht herum — private Schichtkalender im Browser auf Basis geprüfter rotierender Muster.',
	openCalendar: 'Schichtkalender öffnen',
	openCalendarHelp:
		'Eigenen Zyklus anlegen, Tagesänderungen setzen und jedes Datum abfragen.',
	methodologyTitle: 'Methodik',
	methodologyBlurb:
		'Wie wir Schichtbeginne, besetzte Kalenderdaten, vollständig freie Tage sowie nominale und verstrichene Stunden modellieren.',
} as const

export const DE_METHODOLOGY_INTRO = {
	h1: 'Methodik Schichtarbeit',
	intro:
		'Wie First Calc rotierende Schichtpläne modelliert. Diese Seite beschreibt die implementierten Berechnungskontrakte — keine Marketinggarantien und keine berufliche Zertifizierung.',
} as const

/** Full German methodology body (Phase 6E). */
export const DE_METHODOLOGY_SECTIONS: readonly {
	title: string
	body: string
	list?: readonly string[]
}[] = [
	{
		title: 'Zyklusarithmetik',
		body:
			'Ein Schichtplan speichert einen geordneten Zyklus aus Schichtdefinitions-IDs. Die Zykluslänge ist die Anzahl der Positionen. Die Position eines bürgerlichen Datums ergibt sich aus dem ersten Zyklustag (Anker), dem Zyklusversatz und dem Tagesabstand mit Modularithmetik.',
	},
	{
		title: 'Erster Tag des Zyklus (Anker)',
		body:
			'Das Ankerdatum ist der inklusive Ursprung des Zyklus. Bei Versatz 0 mappt der Anker auf Position 0. Ein anderer Versatz überspringt diese Anzahl Positionen ab dem Ursprung, bevor das Muster gelesen wird. Der Anker ist nicht immer der erste Arbeitstag.',
	},
	{
		title: 'Schichtbeginn versus besetzte Kalenderdaten',
		body:
			'Ein Schichtbeginn ist das bürgerliche Datum, an dem die Schicht startet. Eine Zyklusposition ohne neuen Beginn ist ein Slot, in dem das wiederholte Muster keine neue Schicht startet — und kein automatisch vollständig freier Tag, wenn eine lange Schicht vom Vortag noch läuft. Besetzte Kalenderdaten sind alle bürgerlichen Tage, die das aufgelöste Arbeitsintervall überlappt, einschließlich nächtlicher Fortsetzung. Vollständig freie Tage haben keine Arbeitsüberlappung. Statistiken melden Beginne, besetzte Tage und vollständig freie Tage getrennt.',
	},
	{
		title: 'Verstrichene Ruhezeit versus nominaler bürgerlicher Abstand',
		body:
			'Verstrichene Ruhezeit ist die reale Zeit zwischen aufgelösten Intervall-Zeitpunkten: vom Ende einer Schicht bis zum Beginn der nächsten nach Zeitzonenauflösung. Nominaler bürgerlicher Abstand beschreibt die Uhr- oder Kalendertrennung, die Menschen alltäglich benennen (z. B. „etwa 96 Stunden frei“ bei 48/96). Diese Größen können bei Sommerzeitübergängen abweichen. Namen wie 24/48, 48/96 und 24/72 beziehen sich auf den nominalen bürgerlichen Abstand; sie garantieren nicht, dass die verstrichene Ruhezeit in jeder Zeitzone dem Label entspricht.',
	},
	{
		title: 'Nominale versus verstrichene Stunden',
		body:
			'Die nominale Dauer kommt aus der Schichtdefinition (geplante Länge). Die verstrichene Dauer ist die Länge des aufgelösten Intervalls in der Zeitzone. Abgeschnittene verstrichene Minuten respektieren die Berichtsgrenzen. Pauseminuten können in Definitionen stehen; der aktuelle Rechner zieht sie nicht von den abgeschnittenen verstrichenen Stunden ab.',
	},
	{
		title: 'Nacht- und Mehrtages-Schichten',
		body:
			'Schichten, die länger sind als der Rest eines bürgerlichen Tages, setzen sich auf Folgetagen fort. Kalenderzellen können Schichtbeginn, Belegung durch Fortsetzung oder vollständig freie Tage zeigen. Bei Beispielen im Stil 48/96 hängt eine nominale 48-Stunden-Schicht mit etwa 96 Stunden nominalem Ruheabstand weiterhin von bürgerlicher Zeit und Sommerzeit für den genauen Kalenderfußabdruck und die verstrichene Ruhezeit ab.',
	},
	{
		title: 'Zeitzone und Sommerzeit',
		body:
			'Jeder Schichtplan hat eine IANA-Zeitzone. Die Intervallauflösung nutzt diese Zone, sodass Sommerzeitübergänge die verstrichene Dauer gegenüber nominalen Minuten ändern können. Öffentliche Beispiele auf dieser Website nutzen häufig UTC als stabile Referenz und weisen das neben den Tabellen aus. Öffentliche deutschsprachige Beispiele können Europe/Berlin nutzen, wenn die Seite das dokumentiert.',
	},
	{
		title: 'Grenzen des Berichtszeitraums',
		body:
			'Berichtszeiträume sind inklusive Fenster aus bürgerlichen Daten mit einer Berichtszeitzone. Öffentliche Datumsgrenzen und interne Expansion folgen den Architekturkontrakten (einschließlich Lookback für Fortsetzung). Nicht existierende Kalenderdaten werden abgelehnt.',
	},
	{
		title: 'Welche Muster in den Tools erscheinen',
		body:
			'Nur geprüfte, freigabefähige Muster werden in der Oberfläche angeboten. Komplexe benannte Rotationen bleiben unzugänglich, bis sie diese Prüfung bestehen. Schichtplan-Seiten verweisen immer auf diese freigabefähigen IDs. Ungeprüfte Systeme wie Kontischicht oder komplexe betriebliche Dauerlaufsysteme werden nicht als Presets veröffentlicht.',
	},
	{
		title: 'Berechnungsgrenzen',
		body: '',
		list: [
			'Keine Lohn-, Überstunden-Multiplikatoren oder gesetzliche Urlaubsmotoren.',
			'Kein Anspruch, dass ein generisches Muster dem offiziellen Dienstplan einer Organisation entspricht.',
			'Jährliche Beispieltabellen hängen vom ersten Zyklustag, Versatz und Zeitzone ab — nicht als universelle Konstanten zitieren.',
			'Schichtpläne können im Browser gespeichert und aus einem JSON-Backup wiederhergestellt werden. PDF, Druck, ICS und CSV werden lokal erzeugt — persönliche Pläne werden nicht hochgeladen.',
			'Dies ist keine Beratung zu ArbZG, Überstunden oder Tarifvertrags-Compliance.',
		],
	},
	{
		title: 'Wie Definitionen ehrlich bleiben',
		body:
			'Das Berechnungsverhalten ist durch automatisierte Tests abgedeckt. Formel- oder Vertragsänderungen erfordern eine zitierte Quelle oder fokussierte Tests. Revisionsmarker öffentlicher Seiten ändern sich nur nach inhaltlich bedeutsamen Updates — nicht für künstliche Frische.',
	},
]

export const DE_DOT_SSR = {
	lede:
		'Finden Sie Tage, an denen beide Personen frei haben. Ein Tag zählt nur dann als gemeinsamer freier Tag, wenn keine der beiden Schichtpläne an diesem Tag Arbeit in der Berichtszeitzone hat — einschließlich Nachtarbeit, die am Vortag begonnen hat.',
	definitionTitle: 'Was ist ein gemeinsamer freier Tag?',
	definitionBody:
		'Ein bürgerliches Datum ist ein gemeinsamer freier Tag, wenn Schichtplan A und Schichtplan B an diesem Tag in der gemeinsamen Berichtszeitzone keine Arbeitsüberlappung haben. Teilweise freie Stunden werden aus nicht positionierten Intervallen nicht geschätzt.',
	exampleTitle: 'Reproduzierbares Beispiel',
	overnightTitle: 'Nachtschichten und Zeitzonen',
	overnightBody:
		'Nacht- und Mehrtages-Schichten können bürgerliche Daten nach dem Beginn belegen. Der Vergleich nutzt denselben Intervallmotor wie der Kalender und prüft die Belegung in einer gemeinsamen Berichtszeitzone — die von der Zeitzone jedes Plans abweichen kann.',
	questionsTitle: 'Fragen',
	methodTitle: 'Methodik',
} as const

/** Documented public-example timezone for German SSR examples. */
export const DE_PUBLIC_EXAMPLE_TIMEZONE = 'Europe/Berlin'

/**
 * Strip market locale prefixes from resolved locale paths when building
 * sharePath props that the client re-prefixes from the active locale.
 */
export function stripMarketLocalePrefix (pathname: string): string {
	return pathname.replace(/^\/(pt-BR|de)/, '') || '/'
}

/**
 * Public SSR example timezone for market pages; EN keeps the shared default.
 */
export function publicExampleTimezoneForLocale (
	locale: string,
	englishDefault: string,
): string {
	if (locale === 'pt-BR') return 'America/Sao_Paulo'
	if (locale === 'de') return DE_PUBLIC_EXAMPLE_TIMEZONE
	return englishDefault
}
