'use client'

/**
 * Morse audio generator UI.
 * Input, playback, and WAV export stay in the browser. No URL sync.
 */

import { useMemo, useState } from 'react'
import { createT } from '@/lib/i18n'
import type { Dictionary } from '@/lib/i18n'
import { MorseAudioControls } from '@/components/morse-code/morse-audio-controls'
import { MorseShare } from '@/components/morse-code/morse-share'
import { useMorseAudio } from '@/components/morse-code/use-morse-audio'
import {
	MORSE_AUDIO_DEFAULTS,
	clampMorseAudioSettings,
	type MorseAudioSettings,
} from '@/lib/morse-code/audio-settings'
import {
	defaultAlphabetForUiLocale,
	type MorseAlphabetChoice,
} from '@/lib/morse-code/convert'
import { MORSE_MAX_INPUT_LENGTH } from '@/lib/morse-code/domain'
import type { MorseUiLocale } from '@/lib/morse-code/paths'
import { prepareMorsePlayback } from '@/lib/morse-code/prepare-playback'
import { downloadMorseWav, renderMorseWav } from '@/lib/morse-code/wav'

type GeneratorMode = 'text' | 'morse'

export function MorseAudioGenerator ({
	locale,
	dict,
}: {
	locale: MorseUiLocale
	dict: Dictionary
}) {
	const t = createT(dict)
	const audio = useMorseAudio()
	const [mode, setMode] = useState<GeneratorMode>('text')
	const [alphabet, setAlphabet] = useState<MorseAlphabetChoice>(
		defaultAlphabetForUiLocale(locale),
	)
	const [input, setInput] = useState('')
	const [settings, setSettings] = useState<MorseAudioSettings>(
		clampMorseAudioSettings(MORSE_AUDIO_DEFAULTS),
	)
	const [downloadError, setDownloadError] = useState<string | null>(null)

	const plan = useMemo(
		() =>
			prepareMorsePlayback(
				{
					kind: mode,
					value: input,
					alphabet,
				},
				settings,
			),
		[mode, input, alphabet, settings],
	)

	async function handlePlay () {
		if (!plan.ok) return
		setDownloadError(null)
		await audio.play(plan.timeline, plan.settings)
	}

	function handleDownload () {
		if (!plan.ok) return
		const wav = renderMorseWav(plan.timeline, plan.settings)
		if (!wav.ok) {
			setDownloadError(
				wav.error === 'duration' || wav.error === 'allocation'
					? t('morse-code.ui.audio.durationError')
					: t('morse-code.ui.audio.emptyError'),
			)
			return
		}
		setDownloadError(null)
		downloadMorseWav(wav.blob, 'morse-code.wav')
	}

	const errorKey =
		plan.ok
			? null
			: plan.error === 'limit'
				? 'limitError'
				: plan.error === 'duration'
					? 'durationError'
					: plan.error === 'unplayable'
						? 'unplayableError'
						: input
							? 'emptyError'
							: null

	return (
		<div className="space-y-6">
			<div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
				<fieldset>
					<legend className="text-sm font-medium text-slate-800 mb-2">
						{t('morse-code.ui.translator.alphabetLabel')}
					</legend>
					<div className="flex flex-wrap gap-3">
						<label className="inline-flex items-center gap-2 text-sm">
							<input
								type="radio"
								name="morse-audio-alphabet"
								checked={alphabet === 'LATIN'}
								onChange={() => setAlphabet('LATIN')}
							/>
							{t('morse-code.ui.translator.alphabetLatin')}
						</label>
						<label className="inline-flex items-center gap-2 text-sm">
							<input
								type="radio"
								name="morse-audio-alphabet"
								checked={alphabet === 'RU'}
								onChange={() => setAlphabet('RU')}
							/>
							{t('morse-code.ui.translator.alphabetRu')}
						</label>
					</div>
				</fieldset>
				<div className="flex flex-wrap gap-2">
					<button
						type="button"
						aria-pressed={mode === 'text'}
						onClick={() => {
							setMode('text')
							audio.stop()
						}}
						className={`rounded-md border px-3 py-2 text-sm font-medium ${
							mode === 'text'
								? 'border-slate-900 bg-slate-900 text-white'
								: 'border-slate-300 bg-white text-slate-800'
						}`}
					>
						{t('morse-code.ui.audio.modeText')}
					</button>
					<button
						type="button"
						aria-pressed={mode === 'morse'}
						onClick={() => {
							setMode('morse')
							audio.stop()
						}}
						className={`rounded-md border px-3 py-2 text-sm font-medium ${
							mode === 'morse'
								? 'border-slate-900 bg-slate-900 text-white'
								: 'border-slate-300 bg-white text-slate-800'
						}`}
					>
						{t('morse-code.ui.audio.modeMorse')}
					</button>
				</div>
			</div>

			<div>
				<label
					htmlFor="morse-audio-input"
					className="block text-sm font-medium text-slate-800 mb-2"
				>
					{mode === 'text'
						? t('morse-code.ui.translator.inputLabelText')
						: t('morse-code.ui.translator.inputLabelMorse')}
				</label>
				<textarea
					id="morse-audio-input"
					value={input}
					onChange={(event) => {
						setInput(event.target.value)
						audio.stop()
					}}
					rows={7}
					maxLength={MORSE_MAX_INPUT_LENGTH + 1}
					className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-base leading-7 text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
					spellCheck={mode === 'text'}
				/>
			</div>

			<div className="flex flex-wrap gap-2">
				<button
					type="button"
					className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm"
					onClick={() => {
						setMode('text')
						setAlphabet('LATIN')
						setInput('SOS')
						audio.stop()
					}}
				>
					SOS
				</button>
				<button
					type="button"
					className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm"
					onClick={() => {
						setMode('text')
						setAlphabet('RU')
						setInput('ПРИВЕТ')
						audio.stop()
					}}
				>
					ПРИВЕТ
				</button>
				<button
					type="button"
					className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
					onClick={() => {
						setInput('')
						audio.stop()
					}}
				>
					{t('morse-code.ui.translator.clear')}
				</button>
			</div>

			{errorKey ? (
				<p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
					{t(`morse-code.ui.audio.${errorKey}`)}
				</p>
			) : null}

			{!input ? (
				<p className="text-sm text-slate-600">
					{t('morse-code.ui.audio.empty')}
				</p>
			) : null}

			<MorseAudioControls
				dict={dict}
				settings={settings}
				onSettingsChange={(next) => {
					setSettings(clampMorseAudioSettings(next))
					audio.stop()
				}}
				durationMs={plan.ok ? plan.timeline.totalDurationMs : null}
				isPlaying={audio.isPlaying}
				canPlay={plan.ok}
				onPlay={handlePlay}
				onStop={audio.stop}
				showDownload
				onDownload={handleDownload}
			/>

			{audio.playError ? (
				<p role="alert" className="text-sm text-red-700">
					{t('morse-code.ui.audio.playError')}
				</p>
			) : null}
			{downloadError ? (
				<p role="alert" className="text-sm text-red-700">
					{downloadError}
				</p>
			) : null}

			<MorseShare locale={locale} page="audioGenerator" dict={dict} />
		</div>
	)
}
