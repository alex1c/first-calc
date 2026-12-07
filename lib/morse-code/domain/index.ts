/**
 * Public Morse domain boundary for First Calc (Phase W1).
 *
 * Provenance: alex1c/morseCodeRuStore release/rustore-1.1.0
 * SHA c589522441a8b29bf3732a54c750f34899458d3a.
 * See docs/morse-code/ARCHITECTURE.md and lib/morse-code/domain/PROVENANCE.md.
 */

export type {
	AlphabetContext,
	AlphabetFamily,
	AlphabetType,
	MorseCategory,
	MorseElement,
	MorseSymbol,
} from './types'
export {
	applyAttemptToStats,
	calculateAccuracyPercent,
} from './types'

export {
	codeToPattern,
	patternToCode,
	patternToSequence,
	sequenceToPattern,
} from './elements'

export {
	MORSE_CATALOG,
	SAMPLE_MORSE_SYMBOLS,
	getSampleSymbolById,
	getSampleSymbolsForLesson,
} from './catalog'

export {
	findCrossAlphabetPatternCollisions,
	getSymbolById,
	getSymbolsForContext,
	listDigits,
	listLatinLetters,
	listPunctuation,
	listRussianLetters,
	lookupSymbolForDecode,
	lookupSymbolForEncode,
} from './alphabets'

export {
	MORSE_MAX_INPUT_LENGTH,
	isWithinMorseInputLimit,
} from './limits'

export {
	normalizeText,
	type NormalizeTextResult,
} from './normalize'

export {
	decodeMorseText,
	decodePatternWords,
	encodeText,
	encodeTextToPatternString,
	type DecodeMorseOptions,
	type DecodeMorseResult,
	type DecodedToken,
	type EncodeTextOptions,
	type EncodeTextResult,
	type EncodedSymbol,
} from './codec'

export {
	MIN_SELECTABLE_WPM,
	PARIS_UNITS,
	TIMING_UNITS,
	createTimingModel,
	createTimingModelFromEffectiveWpm,
	createTimingModelFromPreferences,
	durationMsFromUnits,
	effectiveWpmFromMultiplier,
	farnsworthMultiplierFromSpeeds,
	multiplierFromEffectiveWpm,
	resolveEffectiveWpm,
	selectableEffectiveWpm,
	unitMsFromWpm,
	type CreateTimingModelInput,
	type TimingModel,
} from './timing'

export {
	buildTimelineForCode,
	buildTimelineForText,
	buildTimelineFromTokens,
	type BuildTimelineForTextOptions,
	type MorseTimeline,
	type TimelineEvent,
} from './timeline'

export {
	isValidMorseCode,
	isValidMorsePattern,
	validateCatalogIntegrity,
} from './validation'
