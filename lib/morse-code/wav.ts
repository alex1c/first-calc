/**
 * Client-side PCM WAV renderer for a Morse timeline.
 *
 * Samples follow the same tone/silence events as live playback.
 * Allocation is bounded by duration and {@link MORSE_WAV_MAX_BYTES}.
 */

import type { MorseTimeline } from '@/lib/morse-code/domain'
import {
	MORSE_TONE_RAMP_MS,
	MORSE_WAV_MAX_BYTES,
	MORSE_WAV_SAMPLE_RATE,
	clampMorseAudioSettings,
	isWithinMorsePlaybackLimit,
	type MorseAudioSettings,
} from '@/lib/morse-code/audio-settings'

export type MorseWavResult =
	| { ok: true; blob: Blob; byteLength: number; durationMs: number }
	| { ok: false; error: 'empty' | 'duration' | 'allocation' }

function writeString (view: DataView, offset: number, value: string): void {
	for (let i = 0; i < value.length; i += 1) {
		view.setUint8(offset + i, value.charCodeAt(i))
	}
}

function envelopeGain (
	sampleIndex: number,
	toneSamples: number,
	rampSamples: number,
	volume: number,
): number {
	if (toneSamples <= 0 || volume <= 0) {
		return 0
	}
	const ramp = Math.max(1, Math.min(rampSamples, Math.floor(toneSamples / 2)))
	if (sampleIndex < ramp) {
		return volume * (sampleIndex / ramp)
	}
	if (sampleIndex >= toneSamples - ramp) {
		return volume * ((toneSamples - sampleIndex) / ramp)
	}
	return volume
}

/**
 * Render a mono 16-bit WAV from the domain timeline.
 * Uses a sine carrier and short edge ramps matching live playback.
 */
export function renderMorseWav (
	timeline: MorseTimeline,
	rawSettings: Partial<MorseAudioSettings> = {},
	sampleRate = MORSE_WAV_SAMPLE_RATE,
): MorseWavResult {
	if (timeline.events.length === 0 || timeline.totalDurationMs <= 0) {
		return { ok: false, error: 'empty' }
	}
	if (!isWithinMorsePlaybackLimit(timeline.totalDurationMs)) {
		return { ok: false, error: 'duration' }
	}

	const settings = clampMorseAudioSettings(rawSettings)
	const totalSamples = Math.max(
		1,
		Math.ceil((timeline.totalDurationMs / 1000) * sampleRate),
	)
	const dataBytes = totalSamples * 2
	const byteLength = 44 + dataBytes
	if (byteLength > MORSE_WAV_MAX_BYTES) {
		return { ok: false, error: 'allocation' }
	}

	const buffer = new ArrayBuffer(byteLength)
	const view = new DataView(buffer)
	writeString(view, 0, 'RIFF')
	view.setUint32(4, 36 + dataBytes, true)
	writeString(view, 8, 'WAVE')
	writeString(view, 12, 'fmt ')
	view.setUint32(16, 16, true)
	view.setUint16(20, 1, true)
	view.setUint16(22, 1, true)
	view.setUint32(24, sampleRate, true)
	view.setUint32(28, sampleRate * 2, true)
	view.setUint16(32, 2, true)
	view.setUint16(34, 16, true)
	writeString(view, 36, 'data')
	view.setUint32(40, dataBytes, true)

	const rampSamples = Math.max(
		1,
		Math.round((MORSE_TONE_RAMP_MS / 1000) * sampleRate),
	)
	let cursorMs = 0
	let sampleIndex = 0

	for (const event of timeline.events) {
		const eventSamples = Math.max(
			0,
			Math.round((event.durationMs / 1000) * sampleRate),
		)
		for (let i = 0; i < eventSamples && sampleIndex < totalSamples; i += 1) {
			let amplitude = 0
			if (event.type === 'tone') {
				const t = (cursorMs / 1000) + i / sampleRate
				const gain = envelopeGain(
					i,
					eventSamples,
					rampSamples,
					settings.volume,
				)
				amplitude = Math.sin(2 * Math.PI * settings.frequencyHz * t) * gain
			}
			const clipped = Math.max(-1, Math.min(1, amplitude))
			view.setInt16(44 + sampleIndex * 2, Math.round(clipped * 32767), true)
			sampleIndex += 1
		}
		cursorMs += event.durationMs
	}

	while (sampleIndex < totalSamples) {
		view.setInt16(44 + sampleIndex * 2, 0, true)
		sampleIndex += 1
	}

	return {
		ok: true,
		blob: new Blob([buffer], { type: 'audio/wav' }),
		byteLength,
		durationMs: timeline.totalDurationMs,
	}
}

/** Trigger a local WAV download. The blob never leaves the browser. */
export function downloadMorseWav (blob: Blob, filename: string): void {
	const url = URL.createObjectURL(blob)
	const link = document.createElement('a')
	link.href = url
	link.download = filename
	link.rel = 'noopener'
	document.body.appendChild(link)
	link.click()
	link.remove()
	URL.revokeObjectURL(url)
}
