/**
 * Normalize / encode / decode tests.
 * Ported from morseCodeRuStore tests/domain/codec.test.ts
 * at SHA c589522441a8b29bf3732a54c750f34899458d3a.
 */

import { describe, expect, it } from 'vitest'
import {
	decodeMorseText,
	encodeText,
	encodeTextToPatternString,
	normalizeText,
} from '@/lib/morse-code/domain'

describe('normalizeText', () => {
	it('uppercases Latin and Cyrillic and preserves Ё', () => {
		expect(normalizeText('привет').normalized).toBe('ПРИВЕТ')
		expect(normalizeText('sos').normalized).toBe('SOS')
		expect(normalizeText('ёлка').normalized).toBe('ЁЛКА')
	})

	it('keeps punctuation and collapses spaces', () => {
		expect(normalizeText('да,  мир?').normalized).toBe('ДА, МИР?')
	})

	it('does not transliterate scripts', () => {
		expect(normalizeText('AБ').normalized).toBe('AБ')
	})
})

describe('encodeText', () => {
	it('encodes SOS', () => {
		expect(encodeTextToPatternString('SOS', 'LATIN')).toBe('... --- ...')
		const result = encodeText('SOS', 'LATIN')
		expect(result.unsupportedCharacters).toEqual([])
		expect(result.limitExceeded).toBe(false)
		expect(result.tokens.filter((t) => t.kind === 'symbol')).toHaveLength(3)
	})

	it('encodes Russian ПРИВЕТ', () => {
		expect(encodeTextToPatternString('привет', 'RU')).toBe(
			'.--. .-. .. .-- . -',
		)
	})

	it('encodes Ё as Е code and reports unsupported Latin in RU mode', () => {
		const yo = encodeText('Ё', 'RU')
		expect(yo.tokens[0]).toMatchObject({ kind: 'symbol', pattern: '.' })
		const mixed = encodeText('АA', 'RU')
		expect(mixed.unsupportedCharacters).toEqual(['A'])
	})

	it('word spaces become structured tokens', () => {
		const result = encodeText('СОС SOS', 'BOTH')
		expect(result.tokens.some((t) => t.kind === 'word-space')).toBe(true)
		expect(encodeTextToPatternString('СОС SOS', 'BOTH')).toContain(' / ')
	})
})

describe('decodeMorseText', () => {
	it('decodes LATIN SOS', () => {
		const result = decodeMorseText('... --- ...', { primary: 'LATIN' })
		expect(result.text).toBe('SOS')
		expect(result.unknownPatterns).toEqual([])
		expect(result.limitExceeded).toBe(false)
	})

	it('decodes RU sequence', () => {
		const result = decodeMorseText('.--. .-. .. .-- . -', {
			primary: 'RU',
		})
		expect(result.text).toBe('ПРИВЕТ')
	})

	it('supports word separation with /', () => {
		const result = decodeMorseText('... --- ... / -', {
			primary: 'LATIN',
		})
		expect(result.text).toBe('SOS T')
	})

	it('returns controlled unknown for invalid patterns', () => {
		const result = decodeMorseText('......-.-', { primary: 'LATIN' })
		expect(result.unknownPatterns).toEqual(['......-.-'])
		expect(result.text).toBe('?')
	})
})
