/**
 * Reusable browser Morse audio adapter (Phase W3).
 *
 * Schedules the W1 timeline on the AudioContext clock. A single
 * oscillator plus gain ramps plays the whole message so tones stay
 * aligned and do not click. Only one playback may run at a time.
 */

import type { MorseTimeline } from '@/lib/morse-code/domain'
import {
	MORSE_TONE_RAMP_MS,
	clampMorseAudioSettings,
	type MorseAudioSettings,
} from '@/lib/morse-code/audio-settings'

export type MorseAudioPlayRequest = {
	timeline: MorseTimeline
	settings?: Partial<MorseAudioSettings>
}

type ActivePlayback = {
	context: AudioContext
	oscillator: OscillatorNode
	gain: GainNode
}

let active: ActivePlayback | null = null
let playGeneration = 0
let finishPlayback: (() => void) | null = null

function getAudioContextConstructor (): typeof AudioContext | null {
	if (typeof window === 'undefined') {
		return null
	}
	const ctor =
		window.AudioContext ||
		(window as Window & { webkitAudioContext?: typeof AudioContext })
			.webkitAudioContext
	return ctor ?? null
}

function disconnectActive (): void {
	if (!active) {
		return
	}
	try {
		active.oscillator.onended = null
		active.oscillator.stop()
	} catch {
		// Oscillator may already be stopped after natural completion.
	}
	try {
		active.oscillator.disconnect()
		active.gain.disconnect()
	} catch {
		// Nodes can already be disconnected during teardown.
	}
	const context = active.context
	active = null
	const finish = finishPlayback
	finishPlayback = null
	finish?.()
	void context.close().catch(() => undefined)
}

/** Stop any in-flight Morse playback and release audio nodes. */
export function stopMorsePlayback (): void {
	playGeneration += 1
	disconnectActive()
}

export function isMorsePlaybackActive (): boolean {
	return active !== null
}

/**
 * Schedule one timeline after an explicit user gesture.
 * Previous playback is stopped first so tones never overlap.
 */
export async function playMorseTimeline (
	request: MorseAudioPlayRequest,
): Promise<void> {
	const AudioContextCtor = getAudioContextConstructor()
	if (!AudioContextCtor) {
		throw new Error('Web Audio API is not available in this browser.')
	}
	if (request.timeline.events.length === 0) {
		throw new Error('Nothing to play.')
	}

	stopMorsePlayback()
	const generation = playGeneration
	const settings = clampMorseAudioSettings(request.settings)
	const context = new AudioContextCtor()
	if (context.state === 'suspended') {
		await context.resume()
	}
	if (generation !== playGeneration) {
		void context.close().catch(() => undefined)
		return
	}

	const oscillator = context.createOscillator()
	const gain = context.createGain()
	oscillator.type = 'sine'
	oscillator.frequency.setValueAtTime(settings.frequencyHz, context.currentTime)
	gain.gain.setValueAtTime(0, context.currentTime)
	oscillator.connect(gain)
	gain.connect(context.destination)

	const startAt = context.currentTime + 0.03
	const rampSec = MORSE_TONE_RAMP_MS / 1000
	let cursor = startAt

	for (const event of request.timeline.events) {
		const durationSec = event.durationMs / 1000
		if (event.type === 'tone' && durationSec > 0 && settings.volume > 0) {
			const ramp = Math.min(rampSec, durationSec / 2)
			gain.gain.setValueAtTime(0, cursor)
			gain.gain.linearRampToValueAtTime(settings.volume, cursor + ramp)
			gain.gain.setValueAtTime(settings.volume, cursor + durationSec - ramp)
			gain.gain.linearRampToValueAtTime(0, cursor + durationSec)
		} else {
			gain.gain.setValueAtTime(0, cursor)
		}
		cursor += durationSec
	}

	oscillator.start(startAt)
	oscillator.stop(cursor + 0.01)

	active = { context, oscillator, gain }
	await new Promise<void>((resolve) => {
		finishPlayback = resolve
		oscillator.onended = () => {
			if (active?.oscillator === oscillator) {
				disconnectActive()
			} else {
				resolve()
			}
		}
	})
}
