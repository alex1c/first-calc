/**
 * W3 Morse audio defaults, ranges, and safety bounds.
 *
 * Timing still comes from the W1 domain engine. These values only
 * constrain the browser adapter, WAV allocation, and UI controls.
 * Farnsworth / effective WPM controls stay deferred to W7.
 */

export const MORSE_AUDIO_DEFAULTS = {
	characterWpm: 20,
	frequencyHz: 600,
	/** Moderate playback level on a 0–1 linear gain scale. */
	volume: 0.35,
} as const

export const MORSE_AUDIO_RANGES = {
	wpmMin: 5,
	wpmMax: 50,
	frequencyMin: 300,
	frequencyMax: 1000,
	volumeMin: 0,
	volumeMax: 1,
} as const

/**
 * Maximum scheduled playback / WAV duration.
 * 4000 characters at 5 WPM can otherwise allocate a huge buffer.
 */
export const MORSE_MAX_PLAYBACK_MS = 180_000

/** Compact PCM rate for in-browser WAV export. */
export const MORSE_WAV_SAMPLE_RATE = 22_050

/** Hard cap on the generated WAV byte length, including the 44-byte header. */
export const MORSE_WAV_MAX_BYTES = 12 * 1024 * 1024

/** Short gain ramp that prevents clicks at tone edges. */
export const MORSE_TONE_RAMP_MS = 5

export type MorseAudioSettings = {
	characterWpm: number
	frequencyHz: number
	volume: number
}

function clampFinite (
	value: number,
	min: number,
	max: number,
	fallback: number,
): number {
	if (!Number.isFinite(value)) {
		return fallback
	}
	return Math.min(max, Math.max(min, value))
}

/** Clamp UI / caller settings into the published W3 ranges. */
export function clampMorseAudioSettings (
	input: Partial<MorseAudioSettings> = {},
): MorseAudioSettings {
	return {
		characterWpm: clampFinite(
			input.characterWpm ?? MORSE_AUDIO_DEFAULTS.characterWpm,
			MORSE_AUDIO_RANGES.wpmMin,
			MORSE_AUDIO_RANGES.wpmMax,
			MORSE_AUDIO_DEFAULTS.characterWpm,
		),
		frequencyHz: clampFinite(
			input.frequencyHz ?? MORSE_AUDIO_DEFAULTS.frequencyHz,
			MORSE_AUDIO_RANGES.frequencyMin,
			MORSE_AUDIO_RANGES.frequencyMax,
			MORSE_AUDIO_DEFAULTS.frequencyHz,
		),
		volume: clampFinite(
			input.volume ?? MORSE_AUDIO_DEFAULTS.volume,
			MORSE_AUDIO_RANGES.volumeMin,
			MORSE_AUDIO_RANGES.volumeMax,
			MORSE_AUDIO_DEFAULTS.volume,
		),
	}
}

/** True when a timeline is within the W3 playback / WAV duration cap. */
export function isWithinMorsePlaybackLimit (durationMs: number): boolean {
	return (
		Number.isFinite(durationMs) &&
		durationMs >= 0 &&
		durationMs <= MORSE_MAX_PLAYBACK_MS
	)
}
