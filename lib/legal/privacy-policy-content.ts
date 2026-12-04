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
				'Shift Work Tools calculate schedules in your browser. Personal schedule configurations are intended to stay on your device unless you export or share them. Shift Work advertising scripts stay off while Shift Work advertising remains disabled. Basic Metrika on Shift Work pages follows the active analytics policy (prior opt-in fallback vs Option B sitewide minimal analytics); see the Analytics section.',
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
				'First Calc uses a first-party Consent Manager with the same controls in every country. Essential functionality works without accepting advertising. Advertising remains optional and denied by default until you enable it. Depending on the active analytics policy (see Analytics), basic traffic measurement may either require prior opt-in or may run until you opt out. You can accept all, reject analytics and ads, or set granular preferences, and you can change or withdraw those choices later through Cookie preferences in the footer. This description is not a claim of universal GDPR, ePrivacy, or LGPD compliance.',
			],
		},
		{
			heading: 'Analytics (Yandex Metrika)',
			paragraphs: [
				'First Calc uses Yandex Metrika (counter 48325316) for basic traffic measurement: pageviews, visits, sources, and device/browser statistics. Our application initialization disables Webvisor (session replay), click maps, automatic outbound-link tracking, and ecommerce data collection. Automatic goals and form analysis are controlled in the Metrika dashboard and must be kept off for the minimal profile. We do not intend to send calculator inputs, schedule configurations, notes, personal results, or saved workspace contents as analytics parameters. Hit URLs are limited to origin and path (no query or hash).',
				'Policy modes: (1) Prior opt-in fallback — Metrika loads on general pages only after analytics consent; Shift Work pages do not load Metrika while sitewide minimal analytics remains inactive. (2) Option B sitewide minimal analytics — when explicitly activated by the site owner, Metrika may load on public pages including Shift Work Tools without prior analytics consent, but an explicit saved analytics refusal is respected and stops further collection. Analytics are only sent from the production hostname allowlist (first-calc.com), not from localhost, CI, or preview hosts.',
				'Residual risk: disabling Webvisor is not the same as isolating third-party scripts from same-origin browser storage. Once Metrika runs on this origin, the vendor script may be able to read same-origin LocalStorage. Restricted mode and IP masking are Metrika account settings; they do not make analytics anonymous or cookieless.',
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
				'First Calc verwendet einen eigenen Consent Manager mit denselben Steuerungen in jedem Land. Werbung bleibt optional und standardmäßig aus, bis Sie sie aktivieren. Je nach aktiver Analyse-Policy kann die grundlegende Reichweitenmessung entweder vorherige Einwilligung erfordern oder bis zum Opt-out laufen. Dies ist keine Aussage über universelle DSGVO-/ePrivacy-/LGPD-Konformität.',
			],
		},
		{
			heading: 'Analyse (Yandex Metrika)',
			paragraphs: [
				'First Calc nutzt Yandex Metrika (Zähler 48325316) für grundlegende Reichweitenmessung. In der Anwendungs-Initialisierung sind Webvisor, Klickkarte, automatische Outbound-Link-Verfolgung und Ecommerce deaktiviert. Persönliche Schichtplan- oder Rechnereingaben sollen nicht als Event-Parameter gesendet werden. Treffer-URLs sind auf Origin und Pfad beschränkt.',
				'Modi: Prior-Opt-in-Fallback oder Option B (siteweite Minimal-Analyse) nach Freigabe durch den Betreiber. Explizite Analyse-Ablehnung wird respektiert. Auslieferung nur von der Produktions-Hostname-Allowlist.',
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
				'O First Calc usa um Consent Manager próprio, com os mesmos controlos em todos os países. A publicidade permanece opcional e negada por padrão até você ativá-la. Conforme a política de análises ativa, a medição básica de tráfego pode exigir opt-in prévio ou pode funcionar até você optar por sair. Isto não é uma alegação de conformidade universal com GDPR, ePrivacy ou LGPD.',
			],
		},
		{
			heading: 'Análises (Yandex Metrika)',
			paragraphs: [
				'O First Calc usa a Yandex Metrika (contador 48325316) para medição básica de tráfego. Na inicialização da aplicação, Webvisor, mapa de cliques, rastreamento automático de links externos e ecommerce estão desativados. Não pretendemos enviar entradas de calculadoras, escalas, notas ou resultados pessoais como parâmetros de eventos. URLs de hit ficam limitadas a origem e caminho.',
				'Modos: fallback de opt-in prévio ou Opção B (análises mínimas em todo o site) após ativação explícita pelo operador. Uma recusa explícita de análises é respeitada. Entrega apenas a partir da allowlist de hostname de produção.',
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
