/**
 * Presentation adapter over the W1 Morse domain engine.
 *
 * Does not store a second mapping table. Unicode dots/dashes and common
 * pasted separators are normalized, then the domain codec runs.
 */

import {
	decodeMorseText,
	encodeText,
	encodeTextToPatternString,
	isWithinMorseInputLimit,
	normalizeText,
	type AlphabetContext,
	type DecodeMorseResult,
	type EncodeTextResult,
} from '@/lib/morse-code/domain'

export type MorseAlphabetChoice = 'LATIN' | 'RU'

export type MorseDirection = 'text-to-morse' | 'morse-to-text'

export type MorseBreakdownItem = {
	kind: 'symbol' | 'unsupported' | 'unknown' | 'word-space'
	label: string
	pattern: string
}

const UNICODE_DOTS = /[·•∙⋅]/g
const UNICODE_DASHES = /[−–—―]/g

/**
 * Normalize pasted Morse text for decode:
 * Unicode dots/dashes → ASCII, `|` → `/`, collapse whitespace.
 */
export function normalizeMorsePaste (raw: string): string {
	return raw
		.replace(UNICODE_DOTS, '.')
		.replace(UNICODE_DASHES, '-')
		.replace(/\|/g, '/')
		.replace(/\s+/g, ' ')
		.trim()
}

export function encodePlainText (
	text: string,
	alphabet: MorseAlphabetChoice,
): EncodeTextResult {
	return encodeText(text, alphabet)
}

export function encodePlainTextToPattern (
	text: string,
	alphabet: MorseAlphabetChoice,
): string {
	if (!isWithinMorseInputLimit(text)) {
		return ''
	}
	return encodeTextToPatternString(text, alphabet)
}

export function decodeIncomingMorse (
	raw: string,
	primary: MorseAlphabetChoice,
): DecodeMorseResult {
	if (!isWithinMorseInputLimit(raw)) {
		return {
			tokens: [],
			text: '',
			unknownPatterns: [],
			limitExceeded: true,
		}
	}
	return decodeMorseText(normalizeMorsePaste(raw), { primary })
}

/** Build a character / pattern breakdown for the active direction. */
export function buildBreakdown (
	direction: MorseDirection,
	input: string,
	alphabet: MorseAlphabetChoice,
): MorseBreakdownItem[] {
	if (direction === 'text-to-morse') {
		const encoded = encodePlainText(input, alphabet)
		if (encoded.limitExceeded) {
			return []
		}
		return encoded.tokens.map((token) => {
			if (token.kind === 'word-space') {
				return { kind: 'word-space', label: '␣', pattern: '/' }
			}
			if (token.kind === 'unsupported') {
				return {
					kind: 'unsupported',
					label: token.character,
					pattern: '?',
				}
			}
			return {
				kind: 'symbol',
				label: token.character,
				pattern: token.pattern,
			}
		})
	}

	const decoded = decodeIncomingMorse(input, alphabet)
	if (decoded.limitExceeded) {
		return []
	}
	return decoded.tokens.map((token) => {
		if (token.kind === 'word-space') {
			return { kind: 'word-space', label: '␣', pattern: '/' }
		}
		if (token.kind === 'unknown') {
			return {
				kind: 'unknown',
				label: '?',
				pattern: token.pattern,
			}
		}
		return {
			kind: 'symbol',
			label: token.character,
			pattern: token.pattern,
		}
	})
}

/** Live conversion result used by the translator UI. */
export function convertLive (
	direction: MorseDirection,
	input: string,
	alphabet: MorseAlphabetChoice,
): {
	output: string
	limitExceeded: boolean
	unsupportedCharacters: string[]
	unknownPatterns: string[]
	normalizedPreview: string
} {
	if (!isWithinMorseInputLimit(input)) {
		return {
			output: '',
			limitExceeded: true,
			unsupportedCharacters: [],
			unknownPatterns: [],
			normalizedPreview: '',
		}
	}

	if (direction === 'text-to-morse') {
		const encoded = encodePlainText(input, alphabet)
		return {
			output: encodePlainTextToPattern(input, alphabet),
			limitExceeded: encoded.limitExceeded,
			unsupportedCharacters: encoded.unsupportedCharacters,
			unknownPatterns: [],
			normalizedPreview: encoded.normalizedText,
		}
	}

	const decoded = decodeIncomingMorse(input, alphabet)
	return {
		output: decoded.text,
		limitExceeded: decoded.limitExceeded,
		unsupportedCharacters: [],
		unknownPatterns: decoded.unknownPatterns,
		normalizedPreview: normalizeMorsePaste(input),
	}
}

export function defaultAlphabetForUiLocale (
	locale: string,
): MorseAlphabetChoice {
	return locale === 'ru' ? 'RU' : 'LATIN'
}

export { normalizeText }
