/**
 * W3 audio planning, WAV bounds, share URL, and mocked Web Audio scheduling.
 * These tests verify clocks and buffers. They do not prove audible output.
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import {
	clampMorseAudioSettings,
	MORSE_AUDIO_DEFAULTS,
	MORSE_MAX_PLAYBACK_MS,
} from '@/lib/morse-code/audio-settings'
import {
	isMorsePlaybackActive,
	playMorseTimeline,
	stopMorsePlayback,
} from '@/lib/morse-code/audio-player'
import { morseLocalePath } from '@/lib/morse-code/paths'
import {
	formatMorseDuration,
	prepareMorsePlayback,
} from '@/lib/morse-code/prepare-playback'
import { renderMorseWav } from '@/lib/morse-code/wav'
import { buildPublicToolSourceUrl } from '@/lib/share'

type ScheduledCall = {
	kind: 'set' | 'ramp' | 'freq' | 'start' | 'stop'
	value?: number
	time?: number
}

class FakeAudioParam {
	calls: ScheduledCall[] = []

	setValueAtTime (value: number, time: number) {
		this.calls.push({ kind: 'set', value, time })
	}

	linearRampToValueAtTime (value: number, time: number) {
		this.calls.push({ kind: 'ramp', value, time })
	}
}

class FakeOscillator {
	type = 'sine'
	frequency = new FakeAudioParam()
	onended: (() => void) | null = null
	startedAt: number | null = null
	stoppedAt: number | null = null

	connect () {
		return this
	}

	disconnect () {}

	start (time: number) {
		this.startedAt = time
	}

	stop (time?: number) {
		this.stoppedAt = time ?? 0
	}
}

class FakeGain {
	gain = new FakeAudioParam()

	connect () {
		return this
	}

	disconnect () {}
}

class FakeAudioContext {
	currentTime = 1.5
	state: AudioContextState = 'running'
	destination = {}
	oscillator = new FakeOscillator()
	gain = new FakeGain()

	createOscillator () {
		return this.oscillator
	}

	createGain () {
		return this.gain
	}

	async resume () {
		this.state = 'running'
	}

	async close () {
		this.state = 'closed'
	}
}

describe('clampMorseAudioSettings', () => {
	it('keeps W3 defaults and clamps out-of-range values', () => {
		expect(clampMorseAudioSettings()).toEqual({
			characterWpm: 20,
			effectiveWpm: 20,
			frequencyHz: 600,
			volume: MORSE_AUDIO_DEFAULTS.volume,
		})
		expect(
			clampMorseAudioSettings({
				characterWpm: 2,
				frequencyHz: 2000,
				volume: 4,
			}),
		).toEqual({
			characterWpm: 5,
			effectiveWpm: 5,
			frequencyHz: 1000,
			volume: 1,
		})
	})
})

describe('prepareMorsePlayback', () => {
	it('builds an SOS timeline from domain timing at 20 WPM', () => {
		const plan = prepareMorsePlayback({
			kind: 'text',
			value: 'SOS',
			alphabet: 'LATIN',
		})
		expect(plan.ok).toBe(true)
		if (!plan.ok) return
		expect(plan.timeline.timing.characterWpm).toBe(20)
		expect(plan.timeline.timing.farnsworthMultiplier).toBe(1)
		expect(plan.timeline.totalDurationMs).toBeGreaterThan(0)
		expect(plan.timeline.events.some((event) => event.type === 'tone')).toBe(
			true,
		)
	})

	it('plays decoded Morse using the selected alphabet', () => {
		const plan = prepareMorsePlayback({
			kind: 'morse',
			value: '... --- ...',
			alphabet: 'LATIN',
		})
		expect(plan.ok).toBe(true)
	})

	it('fails closed above the 4000-character cap', () => {
		const plan = prepareMorsePlayback({
			kind: 'text',
			value: 'A'.repeat(4001),
			alphabet: 'LATIN',
		})
		expect(plan).toMatchObject({ ok: false, error: 'limit' })
	})

	it('rejects playback longer than the W3 duration cap', () => {
		const plan = prepareMorsePlayback(
			{
				kind: 'text',
				value: '0'.repeat(400),
				alphabet: 'LATIN',
			},
			{ characterWpm: 5 },
		)
		expect(plan.ok).toBe(false)
		if (plan.ok) return
		expect(plan.error).toBe('duration')
		expect(MORSE_MAX_PLAYBACK_MS).toBe(180_000)
	})
})

describe('renderMorseWav', () => {
	it('writes a RIFF/WAVE header for a short timeline', async () => {
		const plan = prepareMorsePlayback({
			kind: 'text',
			value: 'E',
			alphabet: 'LATIN',
		})
		expect(plan.ok).toBe(true)
		if (!plan.ok) return
		const wav = renderMorseWav(plan.timeline, plan.settings)
		expect(wav.ok).toBe(true)
		if (!wav.ok) return
		const bytes = new Uint8Array(await wav.blob.arrayBuffer())
		const ascii = String.fromCharCode(...bytes.slice(0, 12))
		expect(ascii.startsWith('RIFF')).toBe(true)
		expect(ascii.includes('WAVE')).toBe(true)
		expect(wav.byteLength).toBeGreaterThan(44)
	})
})

describe('share source URL', () => {
	it('uses the canonical Morse tool path without message query params', () => {
		expect(morseLocalePath('en', 'audioGenerator')).toBe(
			'/morse-code/audio-generator',
		)
		const url = buildPublicToolSourceUrl(
			'en',
			'/morse-code/audio-generator',
		)
		expect(url).toBe('https://first-calc.com/morse-code/audio-generator')
		expect(url.includes('?')).toBe(false)
		expect(
			buildPublicToolSourceUrl('ru', '/morse-code/translator'),
		).toBe('https://first-calc.com/ru/morse-code/translator')
	})
})

describe('formatMorseDuration', () => {
	it('formats short and long estimates', () => {
		expect(formatMorseDuration(1500)).toBe('1.5 s')
		expect(formatMorseDuration(65_000)).toBe('1 min 5 s')
	})
})

describe('playMorseTimeline scheduling', () => {
	afterEach(() => {
		stopMorsePlayback()
		vi.unstubAllGlobals()
	})

	it('schedules tones on the audio clock, not wall-clock timers', async () => {
		const context = new FakeAudioContext()
		vi.stubGlobal(
			'AudioContext',
			class {
				constructor () {
					return context as unknown as AudioContext
				}
			},
		)
		const timeoutSpy = vi.spyOn(globalThis, 'setTimeout')

		const plan = prepareMorsePlayback({
			kind: 'text',
			value: 'E',
			alphabet: 'LATIN',
		})
		expect(plan.ok).toBe(true)
		if (!plan.ok) return

		const playback = playMorseTimeline({
			timeline: plan.timeline,
			settings: plan.settings,
		})
		await vi.waitFor(() => {
			expect(isMorsePlaybackActive()).toBe(true)
		})
		expect(context.oscillator.startedAt).toBe(1.53)
		const rampCalls = context.gain.gain.calls.filter(
			(call) => call.kind === 'ramp',
		)
		expect(rampCalls.length).toBeGreaterThan(0)
		expect(rampCalls[0]?.time).toBeGreaterThan(context.currentTime)
		expect(timeoutSpy).not.toHaveBeenCalled()
		timeoutSpy.mockRestore()
		stopMorsePlayback()
		await playback
	})

	it('stops previous playback before a restart', async () => {
		const first = new FakeAudioContext()
		const second = new FakeAudioContext()
		const contexts = [first, second]
		vi.stubGlobal(
			'AudioContext',
			class {
				constructor () {
					return contexts.shift() as unknown as AudioContext
				}
			},
		)
		const plan = prepareMorsePlayback({
			kind: 'text',
			value: 'T',
			alphabet: 'LATIN',
		})
		expect(plan.ok).toBe(true)
		if (!plan.ok) return

		const firstPlay = playMorseTimeline({ timeline: plan.timeline })
		await vi.waitFor(() => {
			expect(first.state).toBe('running')
			expect(isMorsePlaybackActive()).toBe(true)
		})
		const secondPlay = playMorseTimeline({ timeline: plan.timeline })
		await firstPlay
		expect(first.state).toBe('closed')
		expect(isMorsePlaybackActive()).toBe(true)
		stopMorsePlayback()
		await secondPlay
	})
})
