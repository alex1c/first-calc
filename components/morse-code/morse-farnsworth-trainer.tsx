'use client'

/**
 * W7 Farnsworth trainer: independent character and effective WPM with
 * ARRL PARIS spacing. Recognition practice reuses the receive machine.
 */

import { useEffect, useMemo, useState } from 'react'
import { MorseAudioControls } from '@/components/morse-code/morse-audio-controls'
import { useMorseAudio } from '@/components/morse-code/use-morse-audio'
import { createT } from '@/lib/i18n'
import type { Dictionary } from '@/lib/i18n'
import {
	clampMorseAudioSettings,
	type MorseAudioSettings,
} from '@/lib/morse-code/audio-settings'
import { defaultAlphabetForUiLocale } from '@/lib/morse-code/convert'
import {
	createTimingModelFromEffectiveWpm,
	getSymbolById,
	listLatinLetters,
	listRussianLetters,
} from '@/lib/morse-code/domain'
import {
	DEFAULT_MORSE_FARNSWORTH_SETTINGS,
	readMorseProgress,
	writeMorseProgress,
	type MorseFarnsworthSettings,
} from '@/lib/morse-code/learning/progress'
import { prepareMorsePlayback } from '@/lib/morse-code/prepare-playback'
import {
	buildReceiveSessionResult,
	createInitialReceiveContext,
	generateReceiveQuestions,
	reduceReceiveMachine,
	type ReceiveMachineContext,
} from '@/lib/morse-code/receive'
import type { MorseUiLocale } from '@/lib/morse-code/paths'

type Stage = 'setup' | 'session' | 'result'

function letterPool (alphabet: 'LATIN' | 'RU'): string[] {
	return alphabet === 'RU'
		? listRussianLetters().map((symbol) => symbol.id)
		: listLatinLetters().map((symbol) => symbol.id)
}

export function MorseFarnsworthTrainer ({
	locale,
	dict,
}: {
	locale: MorseUiLocale
	dict: Dictionary
}) {
	const t = createT(dict)
	const audio = useMorseAudio()
	const [settings, setSettings] = useState<MorseFarnsworthSettings>({
		...DEFAULT_MORSE_FARNSWORTH_SETTINGS,
		alphabet: defaultAlphabetForUiLocale(locale),
	})
	const [stage, setStage] = useState<Stage>('setup')
	const [receive, setReceive] = useState<ReceiveMachineContext>(
		createInitialReceiveContext(),
	)
	const [hydrated, setHydrated] = useState(false)

	useEffect(() => {
		const stored = readMorseProgress()
		const hasStored =
			typeof window !== 'undefined' &&
			window.localStorage.getItem('first-calc:morse-code:progress:v1')
		setSettings({
			...stored.farnsworthSettings,
			alphabet: hasStored
				? stored.farnsworthSettings.alphabet
				: defaultAlphabetForUiLocale(locale),
		})
		setHydrated(true)
	}, [locale])

	const audioSettings: MorseAudioSettings = clampMorseAudioSettings({
		characterWpm: settings.characterWpm,
		effectiveWpm: settings.effectiveWpm,
		frequencyHz: settings.frequencyHz,
		volume: settings.volume,
	})
	const timing = createTimingModelFromEffectiveWpm(
		audioSettings.characterWpm,
		audioSettings.effectiveWpm,
	)
	const question = receive.questions[receive.index] ?? null
	const result = useMemo(() => {
		if (receive.state !== 'finished') return null
		return buildReceiveSessionResult(receive.answered, receive.questions)
	}, [receive])

	function persist (next: MorseFarnsworthSettings) {
		setSettings(next)
		const stored = readMorseProgress()
		writeMorseProgress({
			...stored,
			farnsworthSettings: next,
		})
	}

	async function playText (text: string) {
		const plan = prepareMorsePlayback(
			{ kind: 'text', value: text, alphabet: settings.alphabet },
			audioSettings,
		)
		if (!plan.ok) return
		await audio.play(plan.timeline, audioSettings)
	}

	function startSession () {
		persist(settings)
		const pool = letterPool(settings.alphabet)
		const questions = generateReceiveQuestions({
			alphabet: settings.alphabet,
			symbolPool: pool,
			sessionLength: settings.sessionLength,
			seed: Date.now() % 1_000_000,
		})
		let next = reduceReceiveMachine(createInitialReceiveContext(), {
			type: 'START',
			questions,
			infinite: false,
		})
		next = reduceReceiveMachine(next, { type: 'PLAY_STARTED' })
		setReceive(next)
		setStage('session')
		const first = questions[0]
		if (first?.text) {
			void playText(first.text).then(() => {
				setReceive((ctx) =>
					reduceReceiveMachine(ctx, {
						type: 'PLAY_FINISHED',
						now: Date.now(),
					}),
				)
			})
		}
	}

	function answer (optionId: string) {
		if (receive.state !== 'awaitingAnswer' || !question) return
		setReceive((ctx) =>
			reduceReceiveMachine(ctx, {
				type: 'ANSWER',
				selectedSymbolId: optionId,
				isCorrect: optionId === question.symbolId,
				now: Date.now(),
			}),
		)
	}

	async function replay () {
		if (!question?.text) return
		setReceive((ctx) => reduceReceiveMachine(ctx, { type: 'REPLAY' }))
		await playText(question.text)
		setReceive((ctx) =>
			reduceReceiveMachine(ctx, {
				type: 'PLAY_FINISHED',
				now: Date.now(),
			}),
		)
	}

	async function advance () {
		const next = reduceReceiveMachine(receive, { type: 'ADVANCE' })
		setReceive(next)
		if (next.state === 'finished') {
			setStage('result')
			return
		}
		const current = next.questions[next.index]
		if (!current?.text) return
		setReceive((ctx) => reduceReceiveMachine(ctx, { type: 'PLAY_STARTED' }))
		await playText(current.text)
		setReceive((ctx) =>
			reduceReceiveMachine(ctx, {
				type: 'PLAY_FINISHED',
				now: Date.now(),
			}),
		)
	}

	return (
		<div className="space-y-6" data-morse-farnsworth-trainer>
			<section className="rounded-lg border border-slate-200 bg-white p-4">
				<p className="text-sm text-slate-700">
					{t('morse-code.ui.farnsworth.explain')}
				</p>
				<p className="mt-2 text-sm text-slate-600">
					{t('morse-code.ui.farnsworth.methodNote')}
				</p>
			</section>

			<section className="rounded-lg border border-slate-200 bg-white p-4">
				<fieldset>
					<legend className="font-medium text-slate-900">
						{t('morse-code.ui.translator.alphabetLabel')}
					</legend>
					<p className="mt-1 text-sm text-slate-600">
						{t('morse-code.ui.translator.alphabetHelp')}
					</p>
					<div className="mt-3 flex flex-wrap gap-3">
						<label className="inline-flex items-center gap-2">
							<input
								type="radio"
								name="farnsworth-alphabet"
								checked={settings.alphabet === 'LATIN'}
								onChange={() =>
									persist({ ...settings, alphabet: 'LATIN' })
								}
							/>
							{t('morse-code.ui.translator.alphabetLatin')}
						</label>
						<label className="inline-flex items-center gap-2">
							<input
								type="radio"
								name="farnsworth-alphabet"
								checked={settings.alphabet === 'RU'}
								onChange={() =>
									persist({ ...settings, alphabet: 'RU' })
								}
							/>
							{t('morse-code.ui.translator.alphabetRu')}
						</label>
					</div>
				</fieldset>
				<label className="mt-4 block text-sm">
					<span className="font-medium text-slate-800">
						{t('morse-code.ui.farnsworth.sessionLength')}
					</span>
					<select
						className="mt-2 block w-full max-w-xs rounded-md border border-slate-300 px-3 py-2"
						value={settings.sessionLength}
						onChange={(event) =>
							persist({
								...settings,
								sessionLength:
									Number(event.target.value) === 10 ? 10 : 20,
							})
						}
					>
						<option value={10}>10</option>
						<option value={20}>20</option>
					</select>
				</label>
			</section>

			<MorseAudioControls
				dict={dict}
				settings={audioSettings}
				onSettingsChange={(next) =>
					persist({
						...settings,
						characterWpm: next.characterWpm,
						effectiveWpm: next.effectiveWpm,
						frequencyHz: next.frequencyHz,
						volume: next.volume,
					})
				}
				durationMs={null}
				isPlaying={audio.isPlaying}
				canPlay={false}
				onPlay={() => undefined}
				onStop={audio.stop}
				showEffectiveWpm
			/>

			<section className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-700">
				<p>
					{hydrated
						? t('morse-code.ui.farnsworth.settingsSaved')
						: t('morse-code.ui.farnsworth.settingsLoading')}
				</p>
				<p className="mt-2" data-morse-farnsworth-gaps>
					{t('morse-code.ui.farnsworth.gapSummary', {
						characterWpm: timing.characterWpm,
						effectiveWpm: timing.effectiveWpm,
						letterGapMs: timing.letterGapMs,
						wordGapMs: timing.wordGapMs,
					})}
				</p>
			</section>

			{stage === 'setup' ? (
				<section className="rounded-lg border border-slate-200 bg-white p-4">
					<button
						type="button"
						onClick={startSession}
						className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white"
					>
						{t('morse-code.ui.farnsworth.start')}
					</button>
				</section>
			) : null}

			{stage === 'session' && question ? (
				<section className="rounded-lg border border-slate-200 bg-white p-4">
					<p className="text-sm text-slate-600">
						{t('morse-code.ui.farnsworth.questionProgress', {
							current: receive.index + 1,
							total: receive.questions.length,
						})}
					</p>
					<button
						type="button"
						onClick={() => void replay()}
						className="mt-3 rounded-md bg-slate-900 px-4 py-2 text-sm text-white"
					>
						{t('morse-code.ui.farnsworth.replay')}
					</button>
					<div className="mt-4 grid gap-2 sm:grid-cols-2">
						{question.optionSymbolIds.map((id) => (
							<button
								key={id}
								type="button"
								onClick={() => answer(id)}
								className="rounded-md border border-slate-300 px-3 py-3 text-lg"
							>
								{getSymbolById(id)?.character ?? id}
							</button>
						))}
					</div>
					{receive.state === 'feedbackCorrect' ||
					receive.state === 'feedbackWrong' ? (
						<>
							<p className="mt-4 font-medium" role="status">
								{receive.state === 'feedbackCorrect'
									? t('morse-code.ui.farnsworth.correct')
									: t('morse-code.ui.farnsworth.incorrect', {
										answer: question.text,
									})}
							</p>
							<button
								type="button"
								onClick={() => void advance()}
								className="mt-4 rounded-md bg-slate-900 px-4 py-2 text-sm text-white"
							>
								{t('morse-code.ui.farnsworth.next')}
							</button>
						</>
					) : null}
				</section>
			) : null}

			{stage === 'result' && result ? (
				<section className="rounded-lg border border-slate-200 bg-white p-4">
					<h2 className="text-lg font-semibold">
						{t('morse-code.ui.farnsworth.sessionComplete')}
					</h2>
					<p className="mt-2">
						{t('morse-code.ui.farnsworth.accuracy', {
							percent: result.accuracyPercent,
						})}
					</p>
					<button
						type="button"
						onClick={() => setStage('setup')}
						className="mt-4 rounded-md bg-slate-900 px-4 py-2 text-sm text-white"
					>
						{t('morse-code.ui.farnsworth.back')}
					</button>
				</section>
			) : null}
		</div>
	)
}
