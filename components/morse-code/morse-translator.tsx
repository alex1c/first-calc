'use client'

/**
 * Client-only Morse translator.
 * User text stays in React state. No URL sync, persistence, or telemetry.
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
	buildBreakdown,
	convertLive,
	defaultAlphabetForUiLocale,
	type MorseAlphabetChoice,
	type MorseDirection,
} from '@/lib/morse-code/convert'
import { MORSE_MAX_INPUT_LENGTH } from '@/lib/morse-code/domain'
import type { MorseUiLocale } from '@/lib/morse-code/paths'
import { prepareMorsePlayback } from '@/lib/morse-code/prepare-playback'

export function MorseTranslator ({
	locale,
	dict,
}: {
	locale: MorseUiLocale
	dict: Dictionary
}) {
	const t = createT(dict)
	const [direction, setDirection] = useState<MorseDirection>('text-to-morse')
	const [alphabet, setAlphabet] = useState<MorseAlphabetChoice>(
		defaultAlphabetForUiLocale(locale),
	)
	const [input, setInput] = useState('')
	const [copied, setCopied] = useState(false)
	const audio = useMorseAudio()
	const [audioSettings, setAudioSettings] = useState<MorseAudioSettings>(
		clampMorseAudioSettings(MORSE_AUDIO_DEFAULTS),
	)

	const playback = useMemo(
		() =>
			prepareMorsePlayback(
				{
					kind: direction === 'text-to-morse' ? 'text' : 'morse',
					value: input,
					alphabet,
				},
				audioSettings,
			),
		[direction, input, alphabet, audioSettings],
	)

	const live = useMemo(
		() => convertLive(direction, input, alphabet),
		[direction, input, alphabet],
	)
	const breakdown = useMemo(
		() => buildBreakdown(direction, input, alphabet),
		[direction, input, alphabet],
	)

	const inputLabel =
		direction === 'text-to-morse'
			? t('morse-code.ui.translator.inputLabelText')
			: t('morse-code.ui.translator.inputLabelMorse')
	const outputLabel =
		direction === 'text-to-morse'
			? t('morse-code.ui.translator.outputLabelMorse')
			: t('morse-code.ui.translator.outputLabelText')

	function handleSwap () {
		const nextDirection: MorseDirection =
			direction === 'text-to-morse' ? 'morse-to-text' : 'text-to-morse'
		setDirection(nextDirection)
		setInput(live.output)
		setCopied(false)
		audio.stop()
	}

	async function handleCopy () {
		if (!live.output) return
		try {
			await navigator.clipboard.writeText(live.output)
			setCopied(true)
		} catch {
			setCopied(false)
		}
	}

	function applyExample (value: string, nextDirection: MorseDirection, nextAlphabet: MorseAlphabetChoice) {
		setDirection(nextDirection)
		setAlphabet(nextAlphabet)
		setInput(value)
		setCopied(false)
		audio.stop()
	}

	return (
		<div className="space-y-6">
			<div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
				<fieldset className="min-w-0">
					<legend className="text-sm font-medium text-slate-800 mb-2">
						{t('morse-code.ui.translator.alphabetLabel')}
					</legend>
					<div className="flex flex-wrap gap-3">
						<label className="inline-flex items-center gap-2 text-sm">
							<input
								type="radio"
								name="morse-alphabet"
								checked={alphabet === 'LATIN'}
								onChange={() => setAlphabet('LATIN')}
							/>
							{t('morse-code.ui.translator.alphabetLatin')}
						</label>
						<label className="inline-flex items-center gap-2 text-sm">
							<input
								type="radio"
								name="morse-alphabet"
								checked={alphabet === 'RU'}
								onChange={() => setAlphabet('RU')}
							/>
							{t('morse-code.ui.translator.alphabetRu')}
						</label>
					</div>
					<p className="mt-1 text-xs text-slate-500">
						{t('morse-code.ui.translator.alphabetHelp')}
					</p>
				</fieldset>

				<div className="flex flex-wrap gap-2">
					<button
						type="button"
						className={`rounded-md border px-3 py-2 text-sm font-medium ${
							direction === 'text-to-morse'
								? 'border-slate-900 bg-slate-900 text-white'
								: 'border-slate-300 bg-white text-slate-800'
						}`}
						aria-pressed={direction === 'text-to-morse'}
						onClick={() => setDirection('text-to-morse')}
					>
						{t('morse-code.ui.translator.directionText')}
					</button>
					<button
						type="button"
						className={`rounded-md border px-3 py-2 text-sm font-medium ${
							direction === 'morse-to-text'
								? 'border-slate-900 bg-slate-900 text-white'
								: 'border-slate-300 bg-white text-slate-800'
						}`}
						aria-pressed={direction === 'morse-to-text'}
						onClick={() => setDirection('morse-to-text')}
					>
						{t('morse-code.ui.translator.directionMorse')}
					</button>
				</div>
			</div>

			<div className="grid gap-4 lg:grid-cols-2">
				<div>
					<label
						htmlFor="morse-translator-input"
						className="block text-sm font-medium text-slate-800 mb-2"
					>
						{inputLabel}
					</label>
					<textarea
						id="morse-translator-input"
						value={input}
						onChange={(event) => {
							setInput(event.target.value)
							setCopied(false)
							audio.stop()
						}}
						rows={8}
						maxLength={MORSE_MAX_INPUT_LENGTH + 1}
						className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-base leading-7 text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
						spellCheck={direction === 'text-to-morse'}
					/>
				</div>
				<div>
					<label
						htmlFor="morse-translator-output"
						className="block text-sm font-medium text-slate-800 mb-2"
					>
						{outputLabel}
					</label>
					<textarea
						id="morse-translator-output"
						value={live.output}
						readOnly
						rows={8}
						className="w-full rounded-md border border-slate-200 bg-slate-100 px-3 py-2 font-mono text-base leading-7 tracking-wide text-slate-900"
					/>
				</div>
			</div>

			<div className="flex flex-wrap gap-2">
				<button
					type="button"
					onClick={handleSwap}
					className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
				>
					{t('morse-code.ui.translator.swap')}
				</button>
				<button
					type="button"
					onClick={handleCopy}
					className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
				>
					{copied
						? t('morse-code.ui.translator.copied')
						: t('morse-code.ui.translator.copy')}
				</button>
				<button
					type="button"
					onClick={() => {
						setInput('')
						setCopied(false)
						audio.stop()
					}}
					className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
				>
					{t('morse-code.ui.translator.clear')}
				</button>
			</div>

			<div>
				<p className="text-sm font-medium text-slate-800 mb-2">
					{t('morse-code.ui.translator.examples')}
				</p>
				<div className="flex flex-wrap gap-2">
					<button
						type="button"
						className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm"
						onClick={() =>
							applyExample(
								t('morse-code.ui.translator.exampleSos'),
								'text-to-morse',
								'LATIN',
							)
						}
					>
						{t('morse-code.ui.translator.exampleSos')}
					</button>
					<button
						type="button"
						className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm"
						onClick={() =>
							applyExample(
								t('morse-code.ui.translator.exampleHello'),
								'text-to-morse',
								'LATIN',
							)
						}
					>
						{t('morse-code.ui.translator.exampleHello')}
					</button>
					<button
						type="button"
						className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm"
						onClick={() =>
							applyExample(
								t('morse-code.ui.translator.examplePrivet'),
								'text-to-morse',
								'RU',
							)
						}
					>
						{t('morse-code.ui.translator.examplePrivet')}
					</button>
					<button
						type="button"
						className="rounded-md border border-slate-300 bg-white px-3 py-1.5 font-mono text-sm"
						onClick={() =>
							applyExample(
								t('morse-code.ui.translator.exampleMorseSos'),
								'morse-to-text',
								'LATIN',
							)
						}
					>
						{t('morse-code.ui.translator.exampleMorseSos')}
					</button>
				</div>
			</div>

			{live.limitExceeded ? (
				<p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
					{t('morse-code.ui.translator.limitError')}
				</p>
			) : null}

			{!input && !live.limitExceeded ? (
				<p className="text-sm text-slate-600">
					{t('morse-code.ui.translator.empty')}
				</p>
			) : null}

			{live.unsupportedCharacters.length > 0 ? (
				<p role="status" className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
					{t('morse-code.ui.translator.unsupportedWarning', {
						chars: [...new Set(live.unsupportedCharacters)].join(' '),
					})}
				</p>
			) : null}

			{live.unknownPatterns.length > 0 ? (
				<p role="status" className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
					{t('morse-code.ui.translator.unknownWarning', {
						patterns: [...new Set(live.unknownPatterns)].join(' '),
					})}
				</p>
			) : null}

			{input && live.normalizedPreview && live.normalizedPreview !== input ? (
				<p className="text-xs text-slate-500">
					{t('morse-code.ui.translator.normalizedHint', {
						text: live.normalizedPreview,
					})}
				</p>
			) : null}

			{breakdown.length > 0 ? (
				<section aria-labelledby="morse-breakdown-heading">
					<h2
						id="morse-breakdown-heading"
						className="text-lg font-semibold text-slate-900 mb-3"
					>
						{t('morse-code.ui.translator.breakdown')}
					</h2>
					<ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
						{breakdown.map((item, index) => (
							<li
								key={`${item.label}-${item.pattern}-${index}`}
								className="rounded-md border border-slate-200 bg-white px-3 py-2"
							>
								<span className="block text-sm font-medium text-slate-900">
									{item.kind === 'word-space'
										? t('morse-code.ui.translator.wordBreak')
										: item.label}
								</span>
								<span className="block font-mono text-base tracking-wider text-slate-800">
									{item.pattern}
								</span>
							</li>
						))}
					</ul>
				</section>
			) : null}

			<MorseAudioControls
				dict={dict}
				settings={audioSettings}
				onSettingsChange={(next) => {
					setAudioSettings(clampMorseAudioSettings(next))
					audio.stop()
				}}
				durationMs={playback.ok ? playback.timeline.totalDurationMs : null}
				isPlaying={audio.isPlaying}
				canPlay={playback.ok}
				onPlay={() => {
					if (!playback.ok) return
					void audio.play(playback.timeline, playback.settings)
				}}
				onStop={audio.stop}
			/>
			{audio.playError ? (
				<p role="alert" className="text-sm text-red-700">
					{t('morse-code.ui.audio.playError')}
				</p>
			) : null}
			{!playback.ok && input && playback.error === 'duration' ? (
				<p role="alert" className="text-sm text-red-700">
					{t('morse-code.ui.audio.durationError')}
				</p>
			) : null}

			<MorseShare locale={locale} page="translator" dict={dict} />
		</div>
	)
}
