'use client'

/**
 * Shared Morse playback controls.
 * Play always requires a click. Settings stay in local component state.
 * W7 can expose independent effective WPM for Farnsworth / Koch trainers.
 */

import { createT } from '@/lib/i18n'
import type { Dictionary } from '@/lib/i18n'
import {
	MORSE_AUDIO_DEFAULTS,
	MORSE_AUDIO_RANGES,
	clampMorseAudioSettings,
	type MorseAudioSettings,
} from '@/lib/morse-code/audio-settings'
import { formatMorseDuration } from '@/lib/morse-code/prepare-playback'

export function MorseAudioControls ({
	dict,
	settings,
	onSettingsChange,
	durationMs,
	isPlaying,
	canPlay,
	onPlay,
	onStop,
	showDownload = false,
	onDownload,
	showEffectiveWpm = false,
}: {
	dict: Dictionary
	settings: MorseAudioSettings
	onSettingsChange: (next: MorseAudioSettings) => void
	durationMs: number | null
	isPlaying: boolean
	canPlay: boolean
	onPlay: () => void
	onStop: () => void
	showDownload?: boolean
	onDownload?: () => void
	/** When true, show separate character and effective WPM sliders. */
	showEffectiveWpm?: boolean
}) {
	const t = createT(dict)

	function patchSettings (partial: Partial<MorseAudioSettings>) {
		onSettingsChange(
			clampMorseAudioSettings({
				...settings,
				...partial,
			}),
		)
	}

	return (
		<section
			aria-labelledby="morse-audio-controls-heading"
			className="rounded-lg border border-slate-200 bg-white p-4 space-y-4"
		>
			<h2
				id="morse-audio-controls-heading"
				className="text-lg font-semibold text-slate-900"
			>
				{t('morse-code.ui.audio.controls')}
			</h2>
			<div
				className={`grid gap-4 ${
					showEffectiveWpm ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-3'
				}`}
			>
				<label className="block text-sm">
					<span className="font-medium text-slate-800">
						{showEffectiveWpm
							? t('morse-code.ui.audio.characterWpm')
							: t('morse-code.ui.audio.wpm')}
					</span>
					<input
						type="range"
						min={MORSE_AUDIO_RANGES.wpmMin}
						max={MORSE_AUDIO_RANGES.wpmMax}
						step={1}
						value={settings.characterWpm}
						onChange={(event) =>
							patchSettings({
								characterWpm: Number(event.target.value),
							})
						}
						className="mt-2 w-full"
					/>
					<span className="mt-1 block text-slate-600">
						{settings.characterWpm} WPM
					</span>
				</label>
				{showEffectiveWpm ? (
					<label className="block text-sm">
						<span className="font-medium text-slate-800">
							{t('morse-code.ui.audio.effectiveWpm')}
						</span>
						<input
							type="range"
							min={MORSE_AUDIO_RANGES.wpmMin}
							max={settings.characterWpm}
							step={1}
							value={settings.effectiveWpm}
							onChange={(event) =>
								patchSettings({
									effectiveWpm: Number(event.target.value),
								})
							}
							className="mt-2 w-full"
						/>
						<span className="mt-1 block text-slate-600">
							{settings.effectiveWpm} WPM
						</span>
					</label>
				) : null}
				<label className="block text-sm">
					<span className="font-medium text-slate-800">
						{t('morse-code.ui.audio.frequency')}
					</span>
					<input
						type="range"
						min={MORSE_AUDIO_RANGES.frequencyMin}
						max={MORSE_AUDIO_RANGES.frequencyMax}
						step={10}
						value={settings.frequencyHz}
						onChange={(event) =>
							patchSettings({
								frequencyHz: Number(event.target.value),
							})
						}
						className="mt-2 w-full"
					/>
					<span className="mt-1 block text-slate-600">
						{settings.frequencyHz} Hz
					</span>
				</label>
				<label className="block text-sm">
					<span className="font-medium text-slate-800">
						{t('morse-code.ui.audio.volume')}
					</span>
					<input
						type="range"
						min={MORSE_AUDIO_RANGES.volumeMin}
						max={MORSE_AUDIO_RANGES.volumeMax}
						step={0.05}
						value={settings.volume}
						onChange={(event) =>
							patchSettings({
								volume: Number(event.target.value),
							})
						}
						className="mt-2 w-full"
					/>
					<span className="mt-1 block text-slate-600">
						{Math.round(settings.volume * 100)}%
					</span>
				</label>
			</div>
			<p className="text-sm text-slate-600">
				{showEffectiveWpm
					? t('morse-code.ui.audio.timingNoteFarnsworth')
					: t('morse-code.ui.audio.timingNote')}
			</p>
			<p className="text-sm text-slate-700" data-morse-duration>
				{durationMs === null
					? t('morse-code.ui.audio.durationEmpty')
					: t('morse-code.ui.audio.durationValue', {
							duration: formatMorseDuration(durationMs),
					  })}
			</p>
			<div className="flex flex-wrap gap-2">
				<button
					type="button"
					onClick={onPlay}
					disabled={!canPlay || isPlaying}
					className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-400"
				>
					{t('morse-code.ui.audio.play')}
				</button>
				<button
					type="button"
					onClick={onStop}
					disabled={!isPlaying}
					className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 disabled:cursor-not-allowed disabled:text-slate-400"
				>
					{t('morse-code.ui.audio.stop')}
				</button>
				{showDownload ? (
					<button
						type="button"
						onClick={onDownload}
						disabled={!canPlay}
						className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 disabled:cursor-not-allowed disabled:text-slate-400"
					>
						{t('morse-code.ui.audio.download')}
					</button>
				) : null}
			</div>
			<p
				className="sr-only"
				aria-live="polite"
				data-morse-playing={isPlaying ? 'true' : 'false'}
			>
				{isPlaying
					? t('morse-code.ui.audio.playing')
					: t('morse-code.ui.audio.idle')}
			</p>
			<p className="text-xs text-slate-500">
				{t('morse-code.ui.audio.defaultsHint', {
					wpm: MORSE_AUDIO_DEFAULTS.characterWpm,
					hz: MORSE_AUDIO_DEFAULTS.frequencyHz,
				})}
			</p>
		</section>
	)
}
