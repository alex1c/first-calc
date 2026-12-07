/**
 * Build a playable Morse timeline from UI input.
 *
 * Uses the W1 codec and timeline only. Does not invent mappings or
 * Farnsworth controls. Oversized text, empty timelines, and durations
 * above {@link MORSE_MAX_PLAYBACK_MS} fail closed.
 */

import {
	buildTimelineForCode,
	buildTimelineFromTokens,
	createTimingModel,
	isWithinMorseInputLimit,
	type EncodedSymbol,
	type MorseElement,
	type MorseTimeline,
} from '@/lib/morse-code/domain'
import {
	clampMorseAudioSettings,
	isWithinMorsePlaybackLimit,
	type MorseAudioSettings,
} from '@/lib/morse-code/audio-settings'
import {
	decodeIncomingMorse,
	encodePlainText,
	type MorseAlphabetChoice,
} from '@/lib/morse-code/convert'

export type MorsePlaybackSource =
	| { kind: 'text'; value: string; alphabet: MorseAlphabetChoice }
	| { kind: 'morse'; value: string; alphabet: MorseAlphabetChoice }
	| { kind: 'code'; code: MorseElement[] }

export type MorsePlaybackError =
	| 'empty'
	| 'limit'
	| 'duration'
	| 'unplayable'

export type MorsePlaybackPlan =
	| {
			ok: true
			timeline: MorseTimeline
			settings: MorseAudioSettings
	  }
	| {
			ok: false
			error: MorsePlaybackError
			settings: MorseAudioSettings
	  }

function tokensFromDecodedMorse (
	value: string,
	alphabet: MorseAlphabetChoice,
): { tokens: EncodedSymbol[] } | { error: MorsePlaybackError } {
	const decoded = decodeIncomingMorse(value, alphabet)
	if (decoded.limitExceeded) {
		return { error: 'limit' }
	}
	return {
		tokens: decoded.tokens.map((token) => {
			if (token.kind === 'word-space') {
				return { kind: 'word-space' }
			}
			if (token.kind === 'unknown') {
				// Unknown patterns are omitted from audio rather than guessed.
				return { kind: 'unsupported', character: '?' }
			}
			return {
				kind: 'symbol',
				character: token.character,
				symbol: token.symbol,
				code: token.symbol.code,
				pattern: token.pattern,
			}
		}),
	}
}

function finalizePlan (
	timeline: MorseTimeline,
	settings: MorseAudioSettings,
): MorsePlaybackPlan {
	if (timeline.events.length === 0 || timeline.totalDurationMs <= 0) {
		return { ok: false, error: 'empty', settings }
	}
	if (!isWithinMorsePlaybackLimit(timeline.totalDurationMs)) {
		return { ok: false, error: 'duration', settings }
	}
	return { ok: true, timeline, settings }
}

/**
 * Prepare a domain timeline for playback or WAV export.
 * When effectiveWpm is below characterWpm, ARRL PARIS Farnsworth spacing
 * is applied. Equal speeds keep standard International gaps.
 */
export function prepareMorsePlayback (
	source: MorsePlaybackSource,
	rawSettings: Partial<MorseAudioSettings> = {},
): MorsePlaybackPlan {
	const settings = clampMorseAudioSettings(rawSettings)
	const timing = createTimingModel({
		characterWpm: settings.characterWpm,
		effectiveWpm: settings.effectiveWpm,
	})

	if (source.kind === 'code') {
		if (source.code.length === 0) {
			return { ok: false, error: 'empty', settings }
		}
		return finalizePlan(buildTimelineForCode(source.code, timing), settings)
	}

	if (!isWithinMorseInputLimit(source.value)) {
		return { ok: false, error: 'limit', settings }
	}
	if (!source.value.trim()) {
		return { ok: false, error: 'empty', settings }
	}

	if (source.kind === 'text') {
		const encoded = encodePlainText(source.value, source.alphabet)
		if (encoded.limitExceeded) {
			return { ok: false, error: 'limit', settings }
		}
		const timeline = buildTimelineFromTokens(encoded.tokens, timing)
		if (timeline.events.length === 0) {
			return { ok: false, error: 'unplayable', settings }
		}
		return finalizePlan(timeline, settings)
	}

	const decoded = tokensFromDecodedMorse(source.value, source.alphabet)
	if ('error' in decoded) {
		return { ok: false, error: decoded.error, settings }
	}
	const timeline = buildTimelineFromTokens(decoded.tokens, timing)
	if (timeline.events.length === 0) {
		return { ok: false, error: 'unplayable', settings }
	}
	return finalizePlan(timeline, settings)
}

/** Format a duration for UI. */
export function formatMorseDuration (durationMs: number): string {
	const totalSeconds = Math.max(0, durationMs) / 1000
	if (totalSeconds < 10) {
		return `${totalSeconds.toFixed(1)} s`
	}
	const minutes = Math.floor(totalSeconds / 60)
	const seconds = Math.round(totalSeconds % 60)
	if (minutes === 0) {
		return `${seconds} s`
	}
	return `${minutes} min ${seconds} s`
}
