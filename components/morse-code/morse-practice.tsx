'use client'

/**
 * W6 Morse practice: letters, digits, mixed groups, words, and phrases.
 * Typed answers and session stats stay in this browser.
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
	listDigits,
	listLatinLetters,
	listRussianLetters,
} from '@/lib/morse-code/domain'
import {
	DEFAULT_MORSE_PRACTICE_SETTINGS,
	readMorseProgress,
	writeMorseProgress,
	type MorsePracticeSettings,
} from '@/lib/morse-code/learning/progress'
import { prepareMorsePlayback } from '@/lib/morse-code/prepare-playback'
import { alignListeningAnswer } from '@/lib/morse-code/practice'
import {
	buildReceiveSessionResult,
	createInitialReceiveContext,
	reduceReceiveMachine,
	resolveSessionQuestions,
	type ReceiveMachineContext,
	type ReceiveSettings,
} from '@/lib/morse-code/receive'
import type { MorseUiLocale } from '@/lib/morse-code/paths'

function letterPool (alphabet: 'LATIN' | 'RU'): string[] {
	return alphabet === 'RU'
		? listRussianLetters().map((symbol) => symbol.id)
		: listLatinLetters().map((symbol) => symbol.id)
}

function clampSessionLength (
	mode: MorsePracticeSettings['mode'],
	length: MorsePracticeSettings['sessionLength'],
): MorsePracticeSettings['sessionLength'] {
	if (mode === 'digits') {
		return length === 20 ? 20 : 10
	}
	if (mode === 'phrases') {
		return length === 10 ? 10 : 5
	}
	return length
}

function settingsForMode (
	practice: MorsePracticeSettings,
): ReceiveSettings {
	const contentKind =
		practice.mode === 'digits'
			? 'digits'
			: practice.mode === 'words'
				? 'word'
				: practice.mode === 'phrases'
					? 'phrase'
					: 'group'
	return {
		alphabet: practice.alphabet,
		answerMode: 'keyboard',
		symbolPreset: 'all-available',
		customSymbolIds: [],
		sessionLength: clampSessionLength(practice.mode, practice.sessionLength),
		characterWpm: practice.characterWpm,
		farnsworthMultiplier: 1,
		toneFrequencyHz: practice.frequencyHz,
		contentKind,
		groupLength: 3,
		digitGroupLength: 3,
		wordLengthTier: 'mixed',
		includeMixedDigits: practice.mode === 'mixed',
	}
}

export function MorsePractice ({
	locale,
	dict,
}: {
	locale: MorseUiLocale
	dict: Dictionary
}) {
	const t = createT(dict)
	const audio = useMorseAudio()
	const [practice, setPractice] = useState<MorsePracticeSettings>({
		...DEFAULT_MORSE_PRACTICE_SETTINGS,
		alphabet: defaultAlphabetForUiLocale(locale),
	})
	const [receive, setReceive] = useState<ReceiveMachineContext>(
		createInitialReceiveContext(),
	)
	const [answer, setAnswer] = useState('')
	const [blockedReason, setBlockedReason] = useState<string | null>(null)
	const [started, setStarted] = useState(false)

	useEffect(() => {
		const stored = readMorseProgress()
		const hasStored =
			typeof window !== 'undefined' &&
			window.localStorage.getItem('first-calc:morse-code:progress:v1')
		setPractice({
			...stored.practiceSettings,
			alphabet: hasStored
				? stored.practiceSettings.alphabet
				: defaultAlphabetForUiLocale(locale),
			sessionLength: clampSessionLength(
				stored.practiceSettings.mode,
				stored.practiceSettings.sessionLength,
			),
		})
	}, [locale])

	const audioSettings: MorseAudioSettings = clampMorseAudioSettings({
		characterWpm: practice.characterWpm,
		frequencyHz: practice.frequencyHz,
		volume: practice.volume,
	})
	const question = receive.questions[receive.index] ?? null
	const result = useMemo(() => {
		if (receive.state !== 'finished') return null
		return buildReceiveSessionResult(receive.answered, receive.questions)
	}, [receive])

	function persistSettings (next: MorsePracticeSettings) {
		setPractice(next)
		const stored = readMorseProgress()
		writeMorseProgress({
			...stored,
			practiceSettings: next,
		})
	}

	async function playCurrent (text: string) {
		const plan = prepareMorsePlayback(
			{ kind: 'text', value: text, alphabet: practice.alphabet },
			audioSettings,
		)
		if (!plan.ok) return
		await audio.play(plan.timeline, audioSettings)
	}

	async function startSession () {
		const receiveSettings = settingsForMode(practice)
		const pool =
			practice.mode === 'digits'
				? listDigits().map((symbol) => symbol.id)
				: [
					...letterPool(practice.alphabet),
					...(practice.mode === 'mixed'
						? listDigits().map((symbol) => symbol.id)
						: []),
				]
		const resolved = resolveSessionQuestions({
			settings: receiveSettings,
			symbolPool: pool,
			seed: Date.now() % 1_000_000,
		})
		if (resolved.blockedReason || resolved.questions.length === 0) {
			setBlockedReason(t('morse-code.ui.practice.blocked'))
			return
		}
		setBlockedReason(null)
		setStarted(true)
		setAnswer('')
		let next = reduceReceiveMachine(createInitialReceiveContext(), {
			type: 'START',
			questions: resolved.questions,
			infinite: false,
		})
		next = reduceReceiveMachine(next, { type: 'PLAY_STARTED' })
		setReceive(next)
		await playCurrent(resolved.questions[0]?.text ?? '')
		setReceive((ctx) =>
			reduceReceiveMachine(ctx, {
				type: 'PLAY_FINISHED',
				now: Date.now(),
			}),
		)
	}

	async function replay () {
		if (!question?.text) return
		setReceive((ctx) => reduceReceiveMachine(ctx, { type: 'REPLAY' }))
		await playCurrent(question.text)
		setReceive((ctx) =>
			reduceReceiveMachine(ctx, {
				type: 'PLAY_FINISHED',
				now: Date.now(),
			}),
		)
	}

	function submitAnswer () {
		if (!question || receive.state !== 'awaitingAnswer') return
		const alignment = alignListeningAnswer(question.text, answer)
		setReceive((ctx) =>
			reduceReceiveMachine(ctx, {
				type: 'ANSWER',
				selectedSymbolId: null,
				isCorrect: alignment.itemCorrect,
				now: Date.now(),
				answeredText: answer,
				characterMatches: alignment.matches,
				characterTotal: alignment.targetLength,
				alignment,
			}),
		)
	}

	async function advance () {
		const next = reduceReceiveMachine(receive, { type: 'ADVANCE' })
		setReceive(next)
		setAnswer('')
		if (next.state === 'finished') {
			const summary = buildReceiveSessionResult(
				next.answered,
				next.questions,
			)
			const stored = readMorseProgress()
			writeMorseProgress({
				...stored,
				practiceSettings: practice,
				lastPractice: {
					mode: practice.mode,
					alphabet: practice.alphabet,
					correct: summary.correct,
					total: summary.total,
					accuracyPercent: summary.accuracyPercent,
					completedAt: new Date().toISOString(),
				},
			})
			return
		}
		const upcoming = next.questions[next.index]
		if (!upcoming?.text) return
		setReceive((ctx) => reduceReceiveMachine(ctx, { type: 'PLAY_STARTED' }))
		await playCurrent(upcoming.text)
		setReceive((ctx) =>
			reduceReceiveMachine(ctx, {
				type: 'PLAY_FINISHED',
				now: Date.now(),
			}),
		)
	}

	return (
		<div className="space-y-6" data-morse-practice>
			<section className="rounded-lg border border-slate-200 bg-white p-4 space-y-4">
				<fieldset>
					<legend className="font-medium text-slate-900">
						{t('morse-code.ui.translator.alphabetLabel')}
					</legend>
					<div className="mt-3 flex flex-wrap gap-3">
						<label className="inline-flex items-center gap-2">
							<input
								type="radio"
								name="practice-alphabet"
								checked={practice.alphabet === 'LATIN'}
								onChange={() =>
									persistSettings({
										...practice,
										alphabet: 'LATIN',
									})
								}
							/>
							{t('morse-code.ui.translator.alphabetLatin')}
						</label>
						<label className="inline-flex items-center gap-2">
							<input
								type="radio"
								name="practice-alphabet"
								checked={practice.alphabet === 'RU'}
								onChange={() =>
									persistSettings({
										...practice,
										alphabet: 'RU',
									})
								}
							/>
							{t('morse-code.ui.translator.alphabetRu')}
						</label>
					</div>
				</fieldset>

				<fieldset>
					<legend className="font-medium text-slate-900">
						{t('morse-code.ui.practice.modeLabel')}
					</legend>
					<div className="mt-3 grid gap-2 sm:grid-cols-2">
						{(
							[
								['letters', 'modeLetters'],
								['digits', 'modeDigits'],
								['mixed', 'modeMixed'],
								['words', 'modeWords'],
								['phrases', 'modePhrases'],
							] as const
						).map(([mode, key]) => (
							<label
								key={mode}
								className="inline-flex items-center gap-2"
							>
								<input
									type="radio"
									name="practice-mode"
									checked={practice.mode === mode}
									onChange={() =>
										persistSettings({
											...practice,
											mode,
											sessionLength: clampSessionLength(
												mode,
												practice.sessionLength,
											),
										})
									}
								/>
								{t(`morse-code.ui.practice.${key}`)}
							</label>
						))}
					</div>
				</fieldset>

				<label className="block text-sm">
					<span className="font-medium">
						{t('morse-code.ui.practice.sessionLength')}
					</span>
					<select
						className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2"
						value={practice.sessionLength}
						onChange={(event) =>
							persistSettings({
								...practice,
								sessionLength: Number(event.target.value) as
									| 5
									| 10
									| 20,
							})
						}
					>
						{practice.mode === 'digits' ? null : (
							<option value={5}>5</option>
						)}
						<option value={10}>10</option>
						{practice.mode === 'phrases' ? null : (
							<option value={20}>20</option>
						)}
					</select>
				</label>

				<button
					type="button"
					onClick={() => void startSession()}
					className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white"
				>
					{t('morse-code.ui.practice.start')}
				</button>
				{blockedReason ? (
					<p className="text-sm text-red-700" role="alert">
						{blockedReason}
					</p>
				) : null}
			</section>

			<MorseAudioControls
				dict={dict}
				settings={audioSettings}
				onSettingsChange={(next) =>
					persistSettings({
						...practice,
						characterWpm: next.characterWpm,
						frequencyHz: next.frequencyHz,
						volume: next.volume,
					})
				}
				durationMs={null}
				isPlaying={audio.isPlaying}
				canPlay={false}
				onPlay={() => undefined}
				onStop={audio.stop}
			/>

			{started && question && receive.state !== 'finished' ? (
				<section className="rounded-lg border border-slate-200 bg-white p-4">
					<p className="text-sm text-slate-600">
						{t('morse-code.ui.practice.questionProgress', {
							current: receive.index + 1,
							total: receive.questions.length,
						})}
					</p>
					<div className="mt-3 flex flex-wrap gap-3">
						<button
							type="button"
							onClick={() => void replay()}
							className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white"
						>
							{t('morse-code.ui.practice.replay')}
						</button>
						<button
							type="button"
							onClick={audio.stop}
							className="rounded-md border border-slate-300 px-4 py-2 text-sm"
						>
							{t('morse-code.ui.audio.stop')}
						</button>
					</div>
					<label className="mt-4 block text-sm">
						<span className="font-medium">
							{t('morse-code.ui.practice.answerLabel')}
						</span>
						<input
							value={answer}
							onChange={(event) => setAnswer(event.target.value)}
							className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2"
							autoComplete="off"
							spellCheck={false}
						/>
					</label>
					<button
						type="button"
						onClick={submitAnswer}
						disabled={receive.state !== 'awaitingAnswer'}
						className="mt-3 rounded-md bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-50"
					>
						{t('morse-code.ui.practice.check')}
					</button>
					{receive.state === 'feedbackCorrect' ||
					receive.state === 'feedbackWrong' ? (
						<>
							<p className="mt-4 font-medium" role="status">
								{receive.state === 'feedbackCorrect'
									? t('morse-code.ui.practice.correct')
									: t('morse-code.ui.practice.incorrect', {
										answer: question.text,
									})}
							</p>
							<button
								type="button"
								onClick={() => void advance()}
								className="mt-4 rounded-md bg-slate-900 px-4 py-2 text-sm text-white"
							>
								{t('morse-code.ui.practice.next')}
							</button>
						</>
					) : null}
				</section>
			) : null}

			{result ? (
				<section className="rounded-lg border border-slate-200 bg-white p-4">
					<h2 className="text-lg font-semibold">
						{t('morse-code.ui.practice.sessionComplete')}
					</h2>
					<p className="mt-2">
						{t('morse-code.ui.practice.accuracy', {
							percent: result.accuracyPercent,
						})}
					</p>
					<p className="mt-2">
						{t('morse-code.ui.practice.characterAccuracy', {
							percent: result.characterAccuracyPercent,
						})}
					</p>
				</section>
			) : null}
		</div>
	)
}
