'use client'

/**
 * W7 Koch trainer: progressive character introduction with accuracy promotion.
 * Reuses receive session scoring and Web Audio. Progress stays local.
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
	getSymbolById,
	sequenceToPattern,
} from '@/lib/morse-code/domain'
import {
	KOCH_PROMOTE_ACCURACY,
	KOCH_SESSION_LENGTH,
	KOCH_START_COUNT,
	kochOrderForAlphabet,
	kochSymbolPool,
	nextKochProgress,
	type KochProgressState,
} from '@/lib/morse-code/koch'
import {
	DEFAULT_MORSE_KOCH_SETTINGS,
	readMorseProgress,
	writeMorseProgress,
	type MorseKochSettings,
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

export function MorseKochTrainer ({
	locale,
	dict,
}: {
	locale: MorseUiLocale
	dict: Dictionary
}) {
	const t = createT(dict)
	const audio = useMorseAudio()
	const [settings, setSettings] = useState<MorseKochSettings>({
		...DEFAULT_MORSE_KOCH_SETTINGS,
		alphabet: defaultAlphabetForUiLocale(locale),
	})
	const [koch, setKoch] = useState<KochProgressState>({
		RU: { unlockedCount: KOCH_START_COUNT },
		LATIN: { unlockedCount: KOCH_START_COUNT },
	})
	const [stage, setStage] = useState<Stage>('setup')
	const [receive, setReceive] = useState<ReceiveMachineContext>(
		createInitialReceiveContext(),
	)
	const [promotionNote, setPromotionNote] = useState<string | null>(null)
	const [hydrated, setHydrated] = useState(false)

	useEffect(() => {
		const stored = readMorseProgress()
		const hasStored =
			typeof window !== 'undefined' &&
			window.localStorage.getItem('first-calc:morse-code:progress:v1')
		const alphabet = hasStored
			? stored.kochSettings.alphabet
			: defaultAlphabetForUiLocale(locale)
		setSettings({
			...stored.kochSettings,
			alphabet,
		})
		setKoch(stored.koch)
		setHydrated(true)
	}, [locale])

	const unlockedCount = koch[settings.alphabet].unlockedCount
	const order = kochOrderForAlphabet(settings.alphabet)
	const pool = kochSymbolPool(settings.alphabet, unlockedCount)
	const characters = pool
		.map((id) => getSymbolById(id)?.character ?? '?')
		.join(' ')
	const nextId = order[unlockedCount]
	const nextCharacter = nextId
		? (getSymbolById(nextId)?.character ?? null)
		: null
	const audioSettings: MorseAudioSettings = clampMorseAudioSettings({
		characterWpm: settings.characterWpm,
		effectiveWpm: settings.effectiveWpm,
		frequencyHz: settings.frequencyHz,
		volume: settings.volume,
	})
	const question = receive.questions[receive.index] ?? null
	const result = useMemo(() => {
		if (receive.state !== 'finished') return null
		return buildReceiveSessionResult(receive.answered, receive.questions)
	}, [receive])

	function persist (
		nextSettings: MorseKochSettings,
		nextKoch: KochProgressState = koch,
	) {
		setSettings(nextSettings)
		setKoch(nextKoch)
		const stored = readMorseProgress()
		writeMorseProgress({
			...stored,
			koch: nextKoch,
			kochSettings: nextSettings,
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
		// Persist alphabet/speed choices even before the first promotion.
		persist(settings, koch)
		setPromotionNote(null)
		const questions = generateReceiveQuestions({
			alphabet: settings.alphabet,
			symbolPool: pool,
			sessionLength: KOCH_SESSION_LENGTH,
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
		if (next.state === 'finished') {
			const sessionResult = buildReceiveSessionResult(
				next.answered,
				next.questions,
			)
			const promotion = nextKochProgress({
				alphabet: settings.alphabet,
				unlockedCount,
				accuracyPercent: sessionResult.accuracyPercent,
				sessionComplete:
					sessionResult.total === KOCH_SESSION_LENGTH,
				finiteSession: true,
			})
			const nextKoch: KochProgressState = {
				...koch,
				[settings.alphabet]: {
					unlockedCount: promotion.unlockedCount,
				},
			}
			persist(settings, nextKoch)
			if (promotion.promoted) {
				const unlockedId = kochSymbolPool(
					settings.alphabet,
					promotion.unlockedCount,
				).at(-1)
				const symbol =
					getSymbolById(unlockedId ?? '')?.character ?? ''
				setPromotionNote(
					t('morse-code.ui.koch.promoted', { symbol }),
				)
			} else if (promotion.completed) {
				setPromotionNote(t('morse-code.ui.koch.completed'))
			} else {
				setPromotionNote(
					t('morse-code.ui.koch.keepPracticing', {
						percent: KOCH_PROMOTE_ACCURACY,
					}),
				)
			}
			setReceive(next)
			setStage('result')
			return
		}
		setReceive(next)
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
		<div className="space-y-6" data-morse-koch-trainer>
			<section className="rounded-lg border border-slate-200 bg-white p-4">
				<p className="text-sm text-slate-700">
					{t('morse-code.ui.koch.explain')}
				</p>
				<p className="mt-2 text-sm text-slate-600">
					{t('morse-code.ui.koch.order')}
				</p>
				<p className="mt-2 text-sm text-slate-600">
					{t('morse-code.ui.koch.sessionNote', {
						count: KOCH_SESSION_LENGTH,
						percent: KOCH_PROMOTE_ACCURACY,
					})}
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
								name="koch-alphabet"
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
								name="koch-alphabet"
								checked={settings.alphabet === 'RU'}
								onChange={() =>
									persist({ ...settings, alphabet: 'RU' })
								}
							/>
							{t('morse-code.ui.translator.alphabetRu')}
						</label>
					</div>
				</fieldset>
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

			{stage === 'setup' ? (
				<section className="rounded-lg border border-slate-200 bg-white p-4">
					<p className="text-sm text-slate-600">
						{hydrated
							? t('morse-code.ui.koch.progressSaved')
							: t('morse-code.ui.koch.progressLoading')}
					</p>
					<p className="mt-3 font-medium text-slate-900">
						{t('morse-code.ui.koch.level', {
							current: unlockedCount,
							total: order.length,
						})}
					</p>
					<p className="mt-2 text-sm text-slate-700">
						{t('morse-code.ui.koch.symbols', { symbols: characters })}
					</p>
					<p className="mt-2 text-sm text-slate-700">
						{nextCharacter
							? t('morse-code.ui.koch.nextUnlock', {
								symbol: nextCharacter,
							})
							: t('morse-code.ui.koch.ready')}
					</p>
					<ul className="mt-4 flex flex-wrap gap-2">
						{pool.map((id) => {
							const symbol = getSymbolById(id)
							return (
								<li
									key={id}
									className="rounded-md border border-slate-200 px-2 py-1 text-sm"
								>
									<span className="font-medium">
										{symbol?.character}
									</span>
									<span className="ml-2 font-mono text-slate-600">
										{sequenceToPattern(symbol?.code ?? [])}
									</span>
								</li>
							)
						})}
					</ul>
					<button
						type="button"
						onClick={startSession}
						className="mt-4 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white"
					>
						{t('morse-code.ui.koch.start')}
					</button>
				</section>
			) : null}

			{stage === 'session' && question ? (
				<section className="rounded-lg border border-slate-200 bg-white p-4">
					<p className="text-sm text-slate-600">
						{t('morse-code.ui.koch.questionProgress', {
							current: receive.index + 1,
							total: receive.questions.length,
						})}
					</p>
					<button
						type="button"
						onClick={() => void replay()}
						className="mt-3 rounded-md bg-slate-900 px-4 py-2 text-sm text-white"
					>
						{t('morse-code.ui.koch.replay')}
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
									? t('morse-code.ui.koch.correct')
									: t('morse-code.ui.koch.incorrect', {
										answer: question.text,
									})}
							</p>
							<button
								type="button"
								onClick={() => void advance()}
								className="mt-4 rounded-md bg-slate-900 px-4 py-2 text-sm text-white"
							>
								{t('morse-code.ui.koch.next')}
							</button>
						</>
					) : null}
				</section>
			) : null}

			{stage === 'result' && result ? (
				<section className="rounded-lg border border-slate-200 bg-white p-4">
					<h2 className="text-lg font-semibold">
						{t('morse-code.ui.koch.sessionComplete')}
					</h2>
					<p className="mt-2">
						{t('morse-code.ui.koch.accuracy', {
							percent: result.accuracyPercent,
						})}
					</p>
					{promotionNote ? (
						<p className="mt-2 font-medium" role="status">
							{promotionNote}
						</p>
					) : null}
					<button
						type="button"
						onClick={() => setStage('setup')}
						className="mt-4 rounded-md bg-slate-900 px-4 py-2 text-sm text-white"
					>
						{t('morse-code.ui.koch.back')}
					</button>
				</section>
			) : null}
		</div>
	)
}
