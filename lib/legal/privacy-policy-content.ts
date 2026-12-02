/**
 * Localized Privacy Policy body copy (Phase 7E.3).
 *
 * EN is the approved source of truth. de and pt-BR match that behaviour.
 * Other site locales intentionally fall back to EN until separately localized.
 * This is product disclosure, not a legal certification.
 */

import {
	isRoutingLocale,
	type RoutingLocale,
} from '@/lib/i18n'

export interface PrivacyPolicySection {
	heading: string
	paragraphs: string[]
}

export interface PrivacyPolicyContent {
	metaTitle: string
	metaDescription: string
	title: string
	intro: string
	sections: PrivacyPolicySection[]
}

const EN: PrivacyPolicyContent = {
	metaTitle: 'Privacy Policy – First Calc',
	metaDescription:
		'How First Calc handles local and server calculations, LocalStorage, consent, analytics, and advertising.',
	title: 'Privacy Policy',
	intro:
		'First Calc provides free calculators and planning tools. This policy describes actual product behaviour. It is not a legal certification.',
	sections: [
		{
			heading: 'Local Shift Work calculations',
			paragraphs: [
				'Shift Work Tools calculate schedules in your browser. Personal schedule configurations are intended to stay on your device unless you export or share them. Shift Work pages currently do not load Yandex Metrika or advertising scripts while Shift Work analytics and advertising activation flags remain disabled — even if you grant optional consent for general pages.',
			],
		},
		{
			heading: 'Server-side calculations on other tools',
			paragraphs: [
				'Many other First Calc calculators send the numbers you enter to First Calc servers to return a result for that request. Those inputs are used to compute the result you asked for. They are not treated as a personal account profile.',
			],
		},
		{
			heading: 'LocalStorage and device storage',
			paragraphs: [
				'Some tools may save settings, consent preferences, or Shift Work schedules in browser storage such as LocalStorage. Clearing site data can erase that information. Consent withdrawal turns off optional analytics and advertising preferences; it does not automatically delete your saved schedules or other essential application data.',
				'If third-party scripts are loaded on the same website origin (for example on general tracked pages after you grant consent), those scripts may be able to read same-origin browser storage. Consent is not technical isolation from same-origin scripts.',
			],
		},
		{
			heading: 'Consent preferences',
			paragraphs: [
				'First Calc uses a first-party Consent Manager with the same opt-in rules in every country. Essential functionality works without accepting optional categories. Analytics and advertising are separate optional choices, denied by default until you enable them. You can accept all, reject all, or set granular preferences, and you can change or withdraw those choices later through Cookie preferences in the footer.',
			],
		},
		{
			heading: 'Analytics (Yandex Metrika)',
			paragraphs: [
				'On general First Calc pages, Yandex Metrika may load only after you grant analytics consent. The tracked configuration may include features such as page views and, where enabled in the counter settings, Webvisor or similar session tools on those general pages. Shift Work interactive pages do not load Metrika while Shift Work analytics remain disabled. We do not intend to send personal schedule contents as analytics event parameters.',
			],
		},
		{
			heading: 'Advertising providers',
			paragraphs: [
				'On general First Calc pages, the Yandex Advertising Network (including Autoplacement) may load only after you grant advertising consent. Shift Work interactive pages do not load advertising scripts while Shift Work advertising remains disabled. Future providers such as Google AdSense may require additional certified consent integration before activation; they are not enabled by this policy alone.',
			],
		},
		{
			heading: 'Consent withdrawal',
			paragraphs: [
				'You can withdraw optional analytics or advertising consent from Cookie preferences. When vendor scripts were already running, First Calc persists your denial and reloads the page to stop relying on those runtimes. Removing script tags alone is not treated as a reliable stop.',
			],
		},
		{
			heading: 'Export and sharing',
			paragraphs: [
				'Export and share features are initiated by you. Public tool links do not encode personal schedule configurations. Personal result sharing requires confirmation. Exported files leave your browser only when you download or share them.',
			],
		},
		{
			heading: 'Retention',
			paragraphs: [
				'Browser-local schedules and consent preferences remain until you clear or overwrite them. Aggregate analytics retained by Yandex follow Yandex retention practices. First Calc does not operate a custom analytics database for Shift Work product events while collection is disabled.',
			],
		},
		{
			heading: 'Third-party links',
			paragraphs: [
				'Some pages may link to third-party resources, including app stores. We are not responsible for their privacy practices.',
			],
		},
		{
			heading: 'Contact',
			paragraphs: [
				'If you have questions about this policy, use the contact options in the footer.',
			],
		},
	],
}

const DE: PrivacyPolicyContent = {
	metaTitle: 'Datenschutz – First Calc',
	metaDescription:
		'Wie First Calc lokale und serverseitige Berechnungen, LocalStorage, Einwilligung, Analyse und Werbung handhabt.',
	title: 'Datenschutz',
	intro:
		'First Calc bietet kostenlose Rechner und Planungs-Tools. Diese Richtlinie beschreibt das tatsächliche Produktverhalten. Sie ist keine rechtliche Zertifizierung.',
	sections: [
		{
			heading: 'Lokale Schichtplan-Berechnungen',
			paragraphs: [
				'Die Shift-Work-Tools berechnen Pläne in Ihrem Browser. Persönliche Schichtkonfigurationen sollen auf Ihrem Gerät bleiben, sofern Sie sie nicht exportieren oder teilen. Shift-Work-Seiten laden derzeit keine Yandex Metrika- oder Werbeskripte, solange die Aktivierungsflags für Shift-Work-Analyse und -Werbung deaktiviert sind — auch wenn Sie optionale Einwilligungen für allgemeine Seiten erteilen.',
			],
		},
		{
			heading: 'Serverseitige Berechnungen bei anderen Tools',
			paragraphs: [
				'Viele andere First-Calc-Rechner senden die eingegebenen Zahlen an First-Calc-Server, um für diese Anfrage ein Ergebnis zurückzugeben. Diese Eingaben dienen der Berechnung des gewünschten Ergebnisses. Sie werden nicht als persönliches Kontoprofil behandelt.',
			],
		},
		{
			heading: 'LocalStorage und Gerätespeicher',
			paragraphs: [
				'Einige Tools können Einstellungen, Einwilligungspräferenzen oder Schichtpläne im Browserspeicher (z. B. LocalStorage) speichern. Das Löschen von Website-Daten kann diese Informationen entfernen. Ein Widerruf der Einwilligung schaltet optionale Analyse- und Werbepräferenzen aus; gespeicherte Schichtpläne oder andere wesentliche Anwendungsdaten werden dadurch nicht automatisch gelöscht.',
				'Wenn Drittanbieter-Skripte auf derselben Website-Origin geladen werden (z. B. auf allgemeinen getrackten Seiten nach Ihrer Einwilligung), können diese Skripte denselben Origin-Speicher lesen. Einwilligung ist keine technische Isolation gegenüber Same-Origin-Skripten.',
			],
		},
		{
			heading: 'Einwilligungspräferenzen',
			paragraphs: [
				'First Calc verwendet einen eigenen Consent Manager mit denselben Opt-in-Regeln in jedem Land. Wesentliche Funktionen funktionieren ohne Annahme optionaler Kategorien. Analyse und Werbung sind getrennte optionale Wahlmöglichkeiten und standardmäßig abgelehnt, bis Sie sie aktivieren. Sie können alles annehmen, alles ablehnen oder granulare Einstellungen wählen und diese später über die Cookie-Einstellungen in der Fußzeile ändern oder widerrufen.',
			],
		},
		{
			heading: 'Analyse (Yandex Metrika)',
			paragraphs: [
				'Auf allgemeinen First-Calc-Seiten kann Yandex Metrika erst nach Ihrer Analyse-Einwilligung geladen werden. Die getrackte Konfiguration kann Seitenaufrufe und — sofern in den Zählereinstellungen aktiviert — Webvisor oder ähnliche Sitzungswerkzeuge auf diesen allgemeinen Seiten umfassen. Interaktive Shift-Work-Seiten laden keine Metrika, solange die Shift-Work-Analyse deaktiviert bleibt. Persönliche Schichtplaninhalte sollen nicht als Analytics-Ereignisparameter gesendet werden.',
			],
		},
		{
			heading: 'Werbeanbieter',
			paragraphs: [
				'Auf allgemeinen First-Calc-Seiten kann das Yandex Advertising Network (einschließlich Autoplacement) erst nach Ihrer Werbe-Einwilligung geladen werden. Interaktive Shift-Work-Seiten laden keine Werbeskripte, solange Shift-Work-Werbung deaktiviert bleibt. Zukünftige Anbieter wie Google AdSense können vor der Aktivierung eine zusätzliche zertifizierte Consent-Integration erfordern; sie werden durch diese Richtlinie allein nicht freigeschaltet.',
			],
		},
		{
			heading: 'Widerruf der Einwilligung',
			paragraphs: [
				'Sie können optionale Analyse- oder Werbe-Einwilligungen über die Cookie-Einstellungen widerrufen. Wenn Vendor-Skripte bereits liefen, speichert First Calc Ihre Ablehnung und lädt die Seite neu, statt sich auf diese Laufzeiten zu verlassen. Das Entfernen von Script-Tags allein gilt nicht als zuverlässiger Stopp.',
			],
		},
		{
			heading: 'Export und Teilen',
			paragraphs: [
				'Export- und Teilen-Funktionen werden von Ihnen gestartet. Öffentliche Tool-Links kodieren keine persönlichen Schichtkonfigurationen. Das Teilen persönlicher Ergebnisse erfordert eine Bestätigung. Exportierte Dateien verlassen Ihren Browser nur, wenn Sie sie herunterladen oder teilen.',
			],
		},
		{
			heading: 'Aufbewahrung',
			paragraphs: [
				'Lokal gespeicherte Pläne und Einwilligungspräferenzen bleiben, bis Sie sie löschen oder überschreiben. Von Yandex gespeicherte Aggregat-Analysen folgen den Aufbewahrungspraktiken von Yandex. First Calc betreibt keine eigene Analytics-Datenbank für Shift-Work-Produktereignisse, solange die Erfassung deaktiviert ist.',
			],
		},
		{
			heading: 'Links zu Dritten',
			paragraphs: [
				'Einige Seiten können auf Drittanbieter-Ressourcen verlinken, einschließlich App-Stores. Für deren Datenschutzpraktiken sind wir nicht verantwortlich.',
			],
		},
		{
			heading: 'Kontakt',
			paragraphs: [
				'Bei Fragen zu dieser Richtlinie nutzen Sie die Kontaktmöglichkeiten in der Fußzeile.',
			],
		},
	],
}

const PT_BR: PrivacyPolicyContent = {
	metaTitle: 'Política de Privacidade – First Calc',
	metaDescription:
		'Como o First Calc trata cálculos locais e no servidor, LocalStorage, consentimento, análises e publicidade.',
	title: 'Política de Privacidade',
	intro:
		'O First Calc oferece calculadoras e ferramentas de planejamento gratuitas. Esta política descreve o comportamento real do produto. Não é uma certificação jurídica.',
	sections: [
		{
			heading: 'Cálculos locais do Shift Work',
			paragraphs: [
				'As ferramentas Shift Work calculam escalas no seu navegador. As configurações pessoais de escala devem permanecer no seu dispositivo, salvo se você exportar ou compartilhar. As páginas Shift Work atualmente não carregam Yandex Metrika nem scripts de publicidade enquanto as flags de ativação de análises e publicidade do Shift Work permanecem desativadas — mesmo se você conceder consentimento opcional para páginas gerais.',
			],
		},
		{
			heading: 'Cálculos no servidor em outras ferramentas',
			paragraphs: [
				'Muitas outras calculadoras do First Calc enviam os números informados aos servidores do First Calc para devolver um resultado daquela solicitação. Essas entradas são usadas para calcular o resultado pedido. Elas não são tratadas como um perfil de conta pessoal.',
			],
		},
		{
			heading: 'LocalStorage e armazenamento no dispositivo',
			paragraphs: [
				'Algumas ferramentas podem salvar configurações, preferências de consentimento ou escalas Shift Work no armazenamento do navegador, como LocalStorage. Limpar os dados do site pode apagar essas informações. A retirada do consentimento desativa preferências opcionais de análises e publicidade; não exclui automaticamente suas escalas salvas nem outros dados essenciais do aplicativo.',
				'Se scripts de terceiros forem carregados na mesma origem do site (por exemplo, em páginas gerais rastreadas após o seu consentimento), esses scripts podem ler o armazenamento da mesma origem. Consentimento não é isolamento técnico em relação a scripts da mesma origem.',
			],
		},
		{
			heading: 'Preferências de consentimento',
			paragraphs: [
				'O First Calc usa um Consent Manager próprio, com as mesmas regras de opt-in em todos os países. A funcionalidade essencial funciona sem aceitar categorias opcionais. Análises e publicidade são escolhas opcionais separadas, negadas por padrão até você ativá-las. Você pode aceitar tudo, recusar tudo ou definir preferências granulares, e alterar ou retirar essas escolhas depois em Preferências de cookies no rodapé.',
			],
		},
		{
			heading: 'Análises (Yandex Metrika)',
			paragraphs: [
				'Nas páginas gerais do First Calc, a Yandex Metrika só pode carregar depois do consentimento de análises. A configuração rastreada pode incluir visualizações de página e, quando habilitado nas configurações do contador, Webvisor ou ferramentas semelhantes de sessão nessas páginas gerais. As páginas interativas do Shift Work não carregam Metrika enquanto as análises do Shift Work permanecerem desativadas. Não pretendemos enviar conteúdos pessoais de escala como parâmetros de eventos de analytics.',
			],
		},
		{
			heading: 'Provedores de publicidade',
			paragraphs: [
				'Nas páginas gerais do First Calc, a Rede de Publicidade Yandex (incluindo Autoplacement) só pode carregar depois do consentimento de publicidade. As páginas interativas do Shift Work não carregam scripts de publicidade enquanto a publicidade do Shift Work permanecer desativada. Provedores futuros como o Google AdSense podem exigir integração adicional de consentimento certificado antes da ativação; eles não são habilitados só por esta política.',
			],
		},
		{
			heading: 'Retirada do consentimento',
			paragraphs: [
				'Você pode retirar o consentimento opcional de análises ou publicidade em Preferências de cookies. Quando scripts de fornecedores já estavam em execução, o First Calc persiste a negativa e recarrega a página para não depender desses runtimes. Remover tags de script sozinho não é tratado como interrupção confiável.',
			],
		},
		{
			heading: 'Exportação e compartilhamento',
			paragraphs: [
				'Os recursos de exportação e compartilhamento são iniciados por você. Links públicos de ferramentas não codificam configurações pessoais de escala. O compartilhamento de resultados pessoais exige confirmação. Arquivos exportados saem do seu navegador apenas quando você os baixa ou compartilha.',
			],
		},
		{
			heading: 'Retenção',
			paragraphs: [
				'Escalas e preferências de consentimento locais no navegador permanecem até você limpá-las ou substituí-las. Análises agregadas retidas pela Yandex seguem as práticas de retenção da Yandex. O First Calc não opera um banco de analytics próprio para eventos de produto do Shift Work enquanto a coleta estiver desativada.',
			],
		},
		{
			heading: 'Links de terceiros',
			paragraphs: [
				'Algumas páginas podem vincular recursos de terceiros, inclusive lojas de aplicativos. Não somos responsáveis pelas práticas de privacidade deles.',
			],
		},
		{
			heading: 'Contato',
			paragraphs: [
				'Se tiver dúvidas sobre esta política, use as opções de contato no rodapé.',
			],
		},
	],
}

const BY_LOCALE: Partial<Record<RoutingLocale, PrivacyPolicyContent>> = {
	en: EN,
	de: DE,
	'pt-BR': PT_BR,
}

/**
 * Resolve privacy policy copy for a routing locale.
 * Unsupported locales fall back to the approved English disclosure.
 */
export function resolvePrivacyPolicyContent (
	locale: string,
): PrivacyPolicyContent {
	if (isRoutingLocale(locale) && BY_LOCALE[locale]) {
		return BY_LOCALE[locale] as PrivacyPolicyContent
	}
	return EN
}
