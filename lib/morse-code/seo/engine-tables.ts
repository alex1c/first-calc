/**
 * Server-rendered Morse tables from the W1 catalog (Phase W4 GEO).
 *
 * Patterns always come from domain lists. UI must not invent a second map.
 */

import {
	encodeTextToPatternString,
	findCrossAlphabetPatternCollisions,
	listDigits,
	listLatinLetters,
	listPunctuation,
	listRussianLetters,
	sequenceToPattern,
	unitMsFromWpm,
	TIMING_UNITS,
	type MorseSymbol,
} from '@/lib/morse-code/domain'

export interface MorseTableRow {
	character: string
	pattern: string
	id: string
}

function toRows (symbols: MorseSymbol[]): MorseTableRow[] {
	return symbols.map((symbol) => ({
		id: symbol.id,
		character: symbol.character,
		pattern: sequenceToPattern(symbol.code),
	}))
}

export function listLatinMorseRows (): MorseTableRow[] {
	return toRows(listLatinLetters())
}

export function listRussianMorseRows (): MorseTableRow[] {
	return toRows(listRussianLetters())
}

export function listDigitMorseRows (): MorseTableRow[] {
	return toRows(listDigits())
}

export function listPunctuationMorseRows (): MorseTableRow[] {
	return toRows(listPunctuation())
}

export function listMorseCollisionRows (): {
	pattern: string
	latin: string
	ru: string
}[] {
	return findCrossAlphabetPatternCollisions()
}

/** Verified worked example used in AEO copy. */
export function morseSosExamplePattern (): string {
	return encodeTextToPatternString('SOS', 'LATIN')
}

export function morsePrivetExamplePattern (): string {
	return encodeTextToPatternString('ПРИВЕТ', 'RU')
}

export function morseTimingFacts (characterWpm = 20) {
	return {
		units: TIMING_UNITS,
		characterWpm,
		unitMs: unitMsFromWpm(characterWpm),
	}
}
