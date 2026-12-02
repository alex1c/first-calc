import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import {
	isRoutingLocale,
	type RoutingLocale,
} from '@/lib/i18n'
import { PageContainer } from '@/components/layout/page-container'
import { resolvePrivacyPolicyContent } from '@/lib/legal/privacy-policy-content'

interface PrivacyPageProps {
	params: { locale: string }
}

/**
 * Site privacy policy (Phase 7C.1 + 7E.2 + 7E.3).
 *
 * EN is the approved source. de and pt-BR mirror that behaviour for Shift Work
 * market users. Other site locales intentionally use the EN disclosure until
 * separately localized — do not invent legal certification claims.
 */
export function generateMetadata ({
	params,
}: PrivacyPageProps): Metadata {
	const content = resolvePrivacyPolicyContent(params.locale)
	return {
		title: content.metaTitle,
		description: content.metaDescription,
	}
}

export default function PrivacyPage ({ params }: PrivacyPageProps) {
	const { locale } = params
	if (!isRoutingLocale(locale)) {
		notFound()
	}
	const routingLocale = locale as RoutingLocale
	const content = resolvePrivacyPolicyContent(routingLocale)

	return (
		<PageContainer>
			<h1 className="text-4xl font-bold text-gray-900 mb-6">
				{content.title}
			</h1>
			<div className="space-y-6 text-gray-700 leading-relaxed">
				<p>{content.intro}</p>
				{content.sections.map((section) => (
					<section key={section.heading}>
						<h2 className="text-2xl font-semibold text-gray-900 mb-2">
							{section.heading}
						</h2>
						{section.paragraphs.map((paragraph) => (
							<p
								key={paragraph.slice(0, 48)}
								className={
									section.paragraphs.length > 1 &&
									paragraph !== section.paragraphs[0]
										? 'mt-3'
										: undefined
								}
							>
								{paragraph}
							</p>
						))}
					</section>
				))}
			</div>
		</PageContainer>
	)
}
