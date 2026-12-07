/**
 * Published methodology references for Shift Work calculation contracts.
 *
 * Only sources that the Architecture contract and implemented engine already
 * rely on are listed. No academic papers, certifications, or agency claims
 * are invented here.
 */

export interface MethodologyReference {
	id: string
	href: string
	title: Record<'en' | 'pt-BR' | 'de', string>
	note: Record<'en' | 'pt-BR' | 'de', string>
}

/**
 * Verified public references supporting the live methodology page:
 * - IANA Time Zone Database: schedule timezone identifiers and DST rules
 * - ICU / ECMA-402 Intl.DateTimeFormat: platform timezone resolution
 * - ISO 8601: civil date representation used by public bounds and exports
 * - RFC 5545: ICS calendar export format
 */
export const SHIFT_WORK_METHODOLOGY_REFERENCES: readonly MethodologyReference[] = [
	{
		id: 'iana-tz',
		href: 'https://www.iana.org/time-zones',
		title: {
			en: 'IANA Time Zone Database',
			'pt-BR': 'Base de fusos horários da IANA',
			de: 'IANA-Zeitzonendatenbank',
		},
		note: {
			en: 'Schedule timezone identifiers and daylight-saving transition rules used by interval resolution.',
			'pt-BR': 'Identificadores de fuso da escala e regras de horário de verão usadas na resolução de intervalos.',
			de: 'Zeitzonenkennungen des Schichtplans und Sommerzeitregeln für die Intervallauflösung.',
		},
	},
	{
		id: 'ecma-402',
		href: 'https://tc39.es/ecma402/',
		title: {
			en: 'ECMA-402 / Intl.DateTimeFormat',
			'pt-BR': 'ECMA-402 / Intl.DateTimeFormat',
			de: 'ECMA-402 / Intl.DateTimeFormat',
		},
		note: {
			en: 'Platform ICU timezone conversion used by the web engine through Intl.DateTimeFormat.',
			'pt-BR': 'Conversão de fuso ICU da plataforma usada pelo motor web via Intl.DateTimeFormat.',
			de: 'ICU-Zeitzonenkonvertierung der Plattform über Intl.DateTimeFormat.',
		},
	},
	{
		id: 'iso-8601',
		href: 'https://www.iso.org/iso-8601-date-and-time-format.html',
		title: {
			en: 'ISO 8601 date and time format',
			'pt-BR': 'Formato de data e hora ISO 8601',
			de: 'ISO-8601-Datums- und Zeitformat',
		},
		note: {
			en: 'Civil date and instant representation used by reporting bounds, CSV columns, and UTC export timestamps.',
			'pt-BR': 'Representação de datas civis e instantes usada em limites de relatório, colunas CSV e carimbos UTC de exportação.',
			de: 'Darstellung bürgerlicher Daten und Zeitpunkte für Berichtsgrenzen, CSV-Spalten und UTC-Exportzeitstempel.',
		},
	},
	{
		id: 'rfc-5545',
		href: 'https://www.rfc-editor.org/rfc/rfc5545',
		title: {
			en: 'RFC 5545 iCalendar',
			'pt-BR': 'RFC 5545 iCalendar',
			de: 'RFC 5545 iCalendar',
		},
		note: {
			en: 'ICS export contract: UTC instants, exclusive DTEND, CRLF, UTF-8, and 75-octet line folding.',
			'pt-BR': 'Contrato de exportação ICS: instantes UTC, DTEND exclusivo, CRLF, UTF-8 e dobra de linha em 75 octetos.',
			de: 'ICS-Exportvertrag: UTC-Zeitpunkte, exklusives DTEND, CRLF, UTF-8 und Zeilenfaltung bei 75 Oktetten.',
		},
	},
]

/** Localized heading for the methodology sources section. */
export function methodologyReferencesHeading (
	locale: 'en' | 'pt-BR' | 'de',
): string {
	if (locale === 'pt-BR') return 'Fontes'
	if (locale === 'de') return 'Quellen'
	return 'Sources'
}
