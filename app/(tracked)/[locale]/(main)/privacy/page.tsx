import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { locales, type Locale } from '@/lib/i18n'
import { PageContainer } from '@/components/layout/page-container'

export const metadata: Metadata = {
	title: 'Privacy Policy – First Calc',
	description:
		'Learn how First Calc handles local calculator data, analytics, advertising, and third-party providers.',
}

interface PrivacyPageProps {
	params: { locale: Locale }
}

/**
 * Site privacy policy (Phase 7C.1 readiness update).
 *
 * Reflects current product behavior: tracked pages may load Yandex Metrika and
 * Yandex Autoplacement; Shift Work privacy routes currently load neither.
 * Does not claim that third-party scripts cannot read same-origin localStorage.
 */
export default function PrivacyPage({ params }: PrivacyPageProps) {
	const { locale } = params
	if (!locales.includes(locale)) {
		notFound()
	}

	return (
		<PageContainer>
			<h1 className="text-4xl font-bold text-gray-900 mb-6">Privacy Policy</h1>
			<div className="space-y-6 text-gray-700 leading-relaxed">
				<p>
					First Calc provides free calculators and planning tools. We aim to
					collect as little personal information as possible and to describe
					actual product behavior clearly.
				</p>

				<section>
					<h2 className="text-2xl font-semibold text-gray-900 mb-2">
						Local calculator and schedule processing
					</h2>
					<p>
						Calculator and Shift Work schedule inputs are processed in your
						browser for the purpose of showing results. We do not require an
						account to use these tools. Personal schedule configurations are
						intended to stay on your device unless you export or share them
						yourself.
					</p>
				</section>

				<section>
					<h2 className="text-2xl font-semibold text-gray-900 mb-2">
						LocalStorage and device storage
					</h2>
					<p>
						Some tools may save settings or schedules in browser storage such as
						LocalStorage so your work can persist between visits. Clearing site
						data in your browser can erase that information. If third-party
						scripts are loaded on the same website origin, those scripts may be
						able to read same-origin browser storage. First Calc uses a separate
						privacy document tree for Shift Work tools so advertising and
						analytics scripts are not loaded on those pages while Shift Work
						vendor collection remains disabled.
					</p>
				</section>

				<section>
					<h2 className="text-2xl font-semibold text-gray-900 mb-2">
						Analytics
					</h2>
					<p>
						On general First Calc pages, we may use Yandex Metrika to understand
						aggregate site usage. Shift Work interactive tool pages currently do
						<strong> not </strong>
						load Yandex Metrika while Shift Work analytics remain disabled. We
						do not intend to send personal schedule contents, custom shift
						labels, or exported schedule files as analytics event parameters.
					</p>
				</section>

				<section>
					<h2 className="text-2xl font-semibold text-gray-900 mb-2">
						Advertising and third-party providers
					</h2>
					<p>
						On general First Calc pages, we may display advertising through the
						Yandex Advertising Network (including Autoplacement). Shift Work
						interactive tool pages currently do
						<strong> not </strong>
						load advertising scripts while Shift Work advertising remains
						disabled. Other advertising or measurement partners may be added
						later; this policy will be updated to match before activation.
						Please also review the privacy documentation of those providers.
					</p>
				</section>

				<section>
					<h2 className="text-2xl font-semibold text-gray-900 mb-2">
						Consent and controls
					</h2>
					<p>
						Where required by law or by a provider policy (for example for users
						in the EEA, UK, Switzerland, or Brazil), we intend to obtain
						appropriate consent before enabling non-essential advertising or
						analytics cookies and similar technologies. You can also use browser
						controls to clear site data and block third-party cookies. A
						dedicated consent interface may be expanded as advertising and
						analytics activation decisions are finalized.
					</p>
				</section>

				<section>
					<h2 className="text-2xl font-semibold text-gray-900 mb-2">
						Data retention
					</h2>
					<p>
						Browser-local schedules remain until you clear them or overwrite
						them. Aggregate analytics retained by providers follow those
						providers&apos; retention practices. First Calc does not operate a
						custom analytics database for Shift Work product events at this time.
					</p>
				</section>

				<section>
					<h2 className="text-2xl font-semibold text-gray-900 mb-2">
						Export and sharing
					</h2>
					<p>
						Export and share features are initiated by you. Public tool links do
						not encode personal schedule configurations. If you choose to share
						a personal result, preview and confirm before sending. Exported
						files (for example PDF, ICS, CSV, or backups) leave your browser only
						when you download or share them.
					</p>
				</section>

				<section>
					<h2 className="text-2xl font-semibold text-gray-900 mb-2">
						Third-party links
					</h2>
					<p>
						Some calculators or articles may reference third-party resources,
						including app store listings. We are not responsible for the content
						or privacy practices of external sites.
					</p>
				</section>

				<section>
					<h2 className="text-2xl font-semibold text-gray-900 mb-2">Contact</h2>
					<p>
						If you have questions about this policy, please reach out through the
						contact options listed in the footer. We respond to privacy inquiries
						as quickly as possible.
					</p>
				</section>
			</div>
		</PageContainer>
	)
}
