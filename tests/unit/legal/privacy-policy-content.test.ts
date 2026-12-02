/**
 * Phase 7E.3 — localized privacy disclosures mirror approved EN behaviour.
 */

import { describe, expect, it } from 'vitest'
import { resolvePrivacyPolicyContent } from '@/lib/legal/privacy-policy-content'

describe('privacy policy content', () => {
	it('keeps EN as the approved source of truth', () => {
		const en = resolvePrivacyPolicyContent('en')
		expect(en.title).toBe('Privacy Policy')
		expect(en.intro).toMatch(/not a legal certification/i)
		expect(
			en.sections.some((section) =>
				section.paragraphs.some((p) =>
					/Consent is not technical isolation/i.test(p),
				),
			),
		).toBe(true)
	})

	it('provides de and pt-BR disclosures with the same topic coverage', () => {
		const en = resolvePrivacyPolicyContent('en')
		const de = resolvePrivacyPolicyContent('de')
		const pt = resolvePrivacyPolicyContent('pt-BR')
		expect(de.title).toBe('Datenschutz')
		expect(pt.title).toBe('Política de Privacidade')
		expect(de.sections).toHaveLength(en.sections.length)
		expect(pt.sections).toHaveLength(en.sections.length)
		expect(de.intro).toMatch(/keine rechtliche Zertifizierung/i)
		expect(pt.intro).toMatch(/Não é uma certificação jurídica/i)
	})

	it('falls back to EN for other site locales without expanding scope', () => {
		expect(resolvePrivacyPolicyContent('ru').title).toBe('Privacy Policy')
		expect(resolvePrivacyPolicyContent('es').title).toBe('Privacy Policy')
	})
})
