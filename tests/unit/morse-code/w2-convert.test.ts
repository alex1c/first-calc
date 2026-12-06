/**
 * W2 presentation adapter: Unicode paste, separators, limits, breakdown.
 * Conversion still goes through the W1 domain engine.
 */

import { describe, expect, it } from 'vitest'
import {
	buildBreakdown,
	convertLive,
	decodeIncomingMorse,
	normalizeMorsePaste,
} from '@/lib/morse-code/convert'
import { isMorsePrivacyPath, morseLocalePath } from '@/lib/morse-code/paths'
import { MORSE_MAX_INPUT_LENGTH } from '@/lib/morse-code/domain'

describe('normalizeMorsePaste', () => {
	it('maps Unicode dots and dashes to ASCII', () => {
		expect(normalizeMorsePaste('·−− ·−−')).toBe('.-- .--')
		expect(normalizeMorsePaste('•–––')).toBe('.---')
	})

	it('treats | as a word separator', () => {
		expect(normalizeMorsePaste('... --- ... | -')).toBe('... --- ... / -')
	})
})

describe('decodeIncomingMorse', () => {
	it('decodes pasted Unicode Morse as LATIN SOS', () => {
		const result = decodeIncomingMorse('··· −−− ···', 'LATIN')
		expect(result.text).toBe('SOS')
		expect(result.limitExceeded).toBe(false)
	})

	it('keeps RU/LATIN ambiguity explicit', () => {
		expect(decodeIncomingMorse('.-', 'LATIN').text).toBe('A')
		expect(decodeIncomingMorse('.-', 'RU').text).toBe('А')
	})
})

describe('convertLive', () => {
	it('round-trips HELLO WORLD through the domain encoder', () => {
		const encoded = convertLive('text-to-morse', 'HELLO WORLD', 'LATIN')
		expect(encoded.output).toContain(' / ')
		const decoded = convertLive('morse-to-text', encoded.output, 'LATIN')
		expect(decoded.output).toBe('HELLO WORLD')
	})

	it('warns on unsupported characters without dropping them from tokens', () => {
		const result = convertLive('text-to-morse', 'SOS!', 'LATIN')
		expect(result.unsupportedCharacters).toEqual(['!'])
		expect(result.output).toContain('?')
	})

	it('fails closed above the 4000-character cap', () => {
		const tooLong = 'A'.repeat(MORSE_MAX_INPUT_LENGTH + 1)
		const result = convertLive('text-to-morse', tooLong, 'LATIN')
		expect(result.limitExceeded).toBe(true)
		expect(result.output).toBe('')
	})
})

describe('buildBreakdown', () => {
	it('lists characters and patterns for SOS', () => {
		const items = buildBreakdown('text-to-morse', 'SOS', 'LATIN')
		expect(items.map((item) => item.pattern)).toEqual(['...', '---', '...'])
	})
})

describe('Morse paths', () => {
	it('keeps English unprefixed and Russian prefixed', () => {
		expect(morseLocalePath('en', 'hub')).toBe('/morse-code')
		expect(morseLocalePath('ru', 'translator')).toBe(
			'/ru/morse-code/translator',
		)
		expect(isMorsePrivacyPath('/morse-code/alphabet')).toBe(true)
		expect(isMorsePrivacyPath('/ru/morse-code')).toBe(true)
		expect(isMorsePrivacyPath('/calculators')).toBe(false)
	})
})
