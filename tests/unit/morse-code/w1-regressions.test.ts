/**
 * Phase W1 targeted regressions: round-trip, ambiguity, whitespace,
 * invalid input, timing bounds, input limits, and ITU-R M.1677-1 maps.
 */

import { describe, expect, it } from 'vitest'
import {
	MORSE_MAX_INPUT_LENGTH,
	buildTimelineForText,
	createTimingModel,
	decodeMorseText,
	encodeText,
	encodeTextToPatternString,
	farnsworthMultiplierFromSpeeds,
	listDigits,
	listLatinLetters,
	listPunctuation,
	lookupSymbolForDecode,
	lookupSymbolForEncode,
	normalizeText,
	sequenceToPattern,
	unitMsFromWpm,
} from '@/lib/morse-code/domain'

/** ITU-R M.1677-1 Latin letters. */
const ITU_LATIN: Record<string, string> = {
	A: '.-',
	B: '-...',
	C: '-.-.',
	D: '-..',
	E: '.',
	F: '..-.',
	G: '--.',
	H: '....',
	I: '..',
	J: '.---',
	K: '-.-',
	L: '.-..',
	M: '--',
	N: '-.',
	O: '---',
	P: '.--.',
	Q: '--.-',
	R: '.-.',
	S: '...',
	T: '-',
	U: '..-',
	V: '...-',
	W: '.--',
	X: '-..-',
	Y: '-.--',
	Z: '--..',
}

/** ITU-R M.1677-1 digits. */
const ITU_DIGITS: Record<string, string> = {
	'0': '-----',
	'1': '.----',
	'2': '..---',
	'3': '...--',
	'4': '....-',
	'5': '.....',
	'6': '-....',
	'7': '--...',
	'8': '---..',
	'9': '----.',
}

/** Catalog punctuation subset that is also in ITU-R M.1677-1. */
const ITU_PUNCT: Record<string, string> = {
	'.': '.-.-.-',
	',': '--..--',
	'?': '..--..',
	"'": '.----.',
	'/': '-..-.',
	'(': '-.--.',
	')': '-.--.-',
	':': '---...',
	'=': '-...-',
	'+': '.-.-.',
	'-': '-....-',
	'"': '.-..-.',
}

/** Russian telegraph table used by the pinned mobile engine. */
const RU_TABLE: Record<string, string> = {
	А: '.-',
	Б: '-...',
	В: '.--',
	Г: '--.',
	Д: '-..',
	Е: '.',
	Ё: '.',
	Ж: '...-',
	З: '--..',
	И: '..',
	Й: '.---',
	К: '-.-',
	Л: '.-..',
	М: '--',
	Н: '-.',
	О: '---',
	П: '.--.',
	Р: '.-.',
	С: '...',
	Т: '-',
	У: '..-',
	Ф: '..-.',
	Х: '....',
	Ц: '-.-.',
	Ч: '---.',
	Ш: '----',
	Щ: '--.-',
	Ъ: '--.--',
	Ы: '-.--',
	Ь: '-..-',
	Э: '..-..',
	Ю: '..--',
	Я: '.-.-',
}

describe('ITU and Russian mapping verification', () => {
	it('matches ITU-R M.1677-1 Latin letters', () => {
		expect(listLatinLetters()).toHaveLength(26)
		for (const [character, pattern] of Object.entries(ITU_LATIN)) {
			expect(
				sequenceToPattern(
					lookupSymbolForEncode(character, 'LATIN')!.code,
				),
			).toBe(pattern)
		}
	})

	it('matches ITU-R M.1677-1 digits and catalog punctuation subset', () => {
		expect(listDigits()).toHaveLength(10)
		for (const [character, pattern] of Object.entries(ITU_DIGITS)) {
			expect(
				sequenceToPattern(
					lookupSymbolForEncode(character, 'LATIN')!.code,
				),
			).toBe(pattern)
		}
		const punctChars = listPunctuation().map((s) => s.character)
		for (const [character, pattern] of Object.entries(ITU_PUNCT)) {
			expect(punctChars).toContain(character)
			expect(
				sequenceToPattern(
					lookupSymbolForEncode(character, 'LATIN')!.code,
				),
			).toBe(pattern)
		}
	})

	it('matches the pinned Russian reference table', () => {
		for (const [character, pattern] of Object.entries(RU_TABLE)) {
			expect(
				sequenceToPattern(lookupSymbolForEncode(character, 'RU')!.code),
			).toBe(pattern)
		}
	})
})

describe('round-trip translation', () => {
	it('round-trips Latin text with punctuation', () => {
		const source = 'SOS, HELP?'
		const morse = encodeTextToPatternString(source, 'LATIN')
		const decoded = decodeMorseText(morse, { primary: 'LATIN' })
		expect(decoded.text).toBe(source)
		expect(decoded.unknownPatterns).toEqual([])
	})

	it('round-trips Russian text; Ё decodes as canonical Е', () => {
		const morse = encodeTextToPatternString('ПРИВЕТ ЁЛКА', 'RU')
		const decoded = decodeMorseText(morse, { primary: 'RU' })
		expect(decoded.text).toBe('ПРИВЕТ ЕЛКА')
	})
})

describe('alphabet ambiguity', () => {
	it('requires an explicit primary so RU/LATIN collisions stay unresolved globally', () => {
		expect(lookupSymbolForDecode('.-', 'LATIN')!.character).toBe('A')
		expect(lookupSymbolForDecode('.-', 'RU')!.character).toBe('А')
		expect(decodeMorseText('.-', { primary: 'LATIN' }).text).toBe('A')
		expect(decodeMorseText('.-', { primary: 'RU' }).text).toBe('А')
	})

	it('BOTH encode accepts mixed scripts without transliteration', () => {
		const result = encodeText('AА', 'BOTH')
		expect(result.unsupportedCharacters).toEqual([])
		expect(result.tokens.filter((t) => t.kind === 'symbol')).toHaveLength(2)
		expect(lookupSymbolForEncode('A', 'RU')).toBeUndefined()
	})
})

describe('whitespace and invalid input', () => {
	it('collapses mixed whitespace into a single word gap', () => {
		expect(normalizeText('  SOS\t\nHELP  ').normalized).toBe('SOS HELP')
		expect(encodeTextToPatternString('SOS   HELP', 'LATIN')).toBe(
			'... --- ... / .... . .-.. .--.',
		)
	})

	it('keeps unsupported characters visible instead of dropping them', () => {
		const result = encodeText('SOS!', 'LATIN')
		expect(result.unsupportedCharacters).toEqual(['!'])
		expect(encodeTextToPatternString('SOS!', 'LATIN')).toBe(
			'... --- ... ?',
		)
	})

	it('rejects non-positive or non-finite WPM', () => {
		expect(() => unitMsFromWpm(0)).toThrow()
		expect(() => unitMsFromWpm(-5)).toThrow()
		expect(() => unitMsFromWpm(Number.NaN)).toThrow()
		expect(() =>
			createTimingModel({
				characterWpm: 20,
				farnsworthMultiplier: 0,
			}),
		).toThrow()
	})

	it('simplified Farnsworth helper stays a ratio, not a verified effective WPM', () => {
		expect(farnsworthMultiplierFromSpeeds(20, 10)).toBe(2)
		expect(farnsworthMultiplierFromSpeeds(20, 25)).toBe(1)
	})
})

describe('input limits', () => {
	it('accepts input at the published cap', () => {
		const text = 'A'.repeat(MORSE_MAX_INPUT_LENGTH)
		const result = encodeText(text, 'LATIN')
		expect(result.limitExceeded).toBe(false)
		expect(result.tokens).toHaveLength(MORSE_MAX_INPUT_LENGTH)
	})

	it('fails closed when encode input exceeds the cap', () => {
		const text = 'A'.repeat(MORSE_MAX_INPUT_LENGTH + 1)
		const result = encodeText(text, 'LATIN')
		expect(result.limitExceeded).toBe(true)
		expect(result.tokens).toEqual([])
		expect(encodeTextToPatternString(text, 'LATIN')).toBe('')
		expect(
			buildTimelineForText(text, {
				alphabet: 'LATIN',
				characterWpm: 20,
			}).events,
		).toEqual([])
	})

	it('fails closed when decode input exceeds the cap', () => {
		const morse = '.'.repeat(MORSE_MAX_INPUT_LENGTH + 1)
		const result = decodeMorseText(morse, { primary: 'LATIN' })
		expect(result.limitExceeded).toBe(true)
		expect(result.text).toBe('')
	})
})
