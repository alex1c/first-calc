'use client'

/**
 * W6 Morse trainer: character learning and audio recognition.
 * Answers and progress stay in this browser.
 */

import { useEffect, useMemo, useState } from 'react'
import { MorseAudioControls } from '@/components/morse-code/morse-audio-controls'
import { useMorseAudio } from '@/components/morse-code/use-morse-audio'
import { createT } from '@/lib/i18n'
import type { Dictionary } from '@/lib/i18n'
import {
	clampMorseAudioSettings,
	MORSE_AUDIO_DEFAULTS,
	type MorseAudioSettings,
} from '@/lib/morse-code/audio-settings'
import { defaultAlphabetForUiLocale } from '@/lib/morse-code/convert'
import {
	getSymbolById,
	sequenceToPattern,
} from '@/lib/morse-code/domain'
import {
	buildLessonResult,
	generateLessonSession,
	getCourseById,
	getLessonById,
	type LessonQuestionResult,
} from '@/lib/morse-code/learning'
import {
	applyLessonResult,
	courseIdForAlphabet,
	defaultProgressForAlphabet,
	hasLessonPassed,
	readMorseProgress,
	writeMorseProgress,
	type MorseLearningProgress,
} from '@/lib/morse-code/learning/progress'
import { prepareMorsePlayback } from '@/lib/morse-code/prepare-playback'
import {
	buildReceiveSessionResult,
	createInitialReceiveContext,
	generateReceiveQuestions,
	reduceReceiveMachine,
	resolveReceiveSymbolPool,
	type ReceiveMachineContext,
} from '@/lib/morse-code/receive'
import type { MorseUiLocale } from '@/lib/morse-code/paths'

type TrainerStage =
	| 'setup'
	| 'intro'
	| 'quiz'
	| 'lesson-result'
	| 'recognition'
	| 'recognition-result'

export function MorseTrainer ({
	locale,
	dict,
}: {
	locale: MorseUiLocale
	dict: Dictionary
}) {
	const t = createT(dict)
	const audio = useMorseAudio()
	const [alphabet, setAlphabet] = useState<'LATIN' | 'RU'>(
		defaultAlphabetForUiLocale(locale),
	)
	const [settings, setSettings] = useState<MorseAudioSettings>(
		clampMorseAudioSettings({
			characterWpm: 12,
			frequencyHz: MORSE_AUDIO_DEFAULTS.frequencyHz,
			volume: MORSE_AUDIO_DEFAULTS.volume,
		}),
	)
	const [progress, setProgress] = useState<MorseLearningProgress>(
		defaultProgressForAlphabet(defaultAlphabetForUiLocale(locale)),
	)
	const [stage, setStage] = useState<TrainerStage>('setup')
	const [introIndex, setIntroIndex] = useState(0)
	const [quizIndex, setQuizIndex] = useState(0)
	const [selectedId, setSelectedId] = useState<string | null>(null)
	const [quizResults, setQuizResults] = useState<LessonQuestionResult[]>([])
	const [receive, setReceive] = useState<ReceiveMachineContext>(
		createInitialReceiveContext(),
	)
	const [hydrated, setHydrated] = useState(false)

	useEffect(() => {
		const stored = readMorseProgress()
		const hasStored =
			typeof window !== 'undefined' &&
			window.localStorage.getItem('first-calc:morse-code:progress:v1')
		const nextAlphabet = hasStored
			? stored.learning.currentCourseId === 'ru-main'
				? 'RU'
				: 'LATIN'
			: defaultAlphabetForUiLocale(locale)
		setAlphabet(nextAlphabet)
		setProgress(
			hasStored
				? stored.learning
				: defaultProgressForAlphabet(nextAlphabet),
		)
		setHydrated(true)
	}, [locale])

	const course = getCourseById(courseIdForAlphabet(alphabet))
	const currentLesson =
		getLessonById(progress.currentLessonId) ?? course?.lessons[0]
	const introSymbols = currentLesson?.newSymbolIds ?? []
	const lessonSession = useMemo(() => {
		if (!currentLesson) return null
		return generateLessonSession(
			currentLesson,
			progress.knownSymbolIds,
			currentLesson.id
				.split('')
				.reduce((sum, ch) => sum + ch.charCodeAt(0), 0),
		)
	}, [currentLesson, progress.knownSymbolIds])
	const currentQuestion = lessonSession?.questions[quizIndex] ?? null
	const recognitionQuestion = receive.questions[receive.index] ?? null
	const lessonResult = useMemo(() => {
		if (!currentLesson || quizResults.length === 0) return null
		return buildLessonResult(
			currentLesson.id,
			currentLesson.courseId,
			quizResults,
		)
	}, [currentLesson, quizResults])
	const recognitionResult = useMemo(() => {
		if (receive.state !== 'finished') return null
		return buildReceiveSessionResult(receive.answered, receive.questions)
	}, [receive])

	function persist (next: MorseLearningProgress) {
		setProgress(next)
		const stored = readMorseProgress()
		writeMorseProgress({
			...stored,
			learning: next,
		})
	}

	function handleAlphabet (next: 'LATIN' | 'RU') {
		setAlphabet(next)
		const courseId = courseIdForAlphabet(next)
		const first = getCourseById(courseId)?.lessons[0]
		const unlockedCurrent =
			progress.unlockedLessonIds.find((id) =>
				id.startsWith(next === 'RU' ? 'ru-' : 'latin-'),
			) ?? first?.id
		persist({
			...progress,
			currentCourseId: courseId,
			currentLessonId: unlockedCurrent ?? progress.currentLessonId,
		})
		setStage('setup')
		audio.stop()
	}

	async function playText (text: string) {
		const plan = prepareMorsePlayback(
			{ kind: 'text', value: text, alphabet },
			settings,
		)
		if (!plan.ok) return
		await audio.play(plan.timeline, settings)
	}

	function startLesson (lessonId: string) {
		if (!progress.unlockedLessonIds.includes(lessonId)) return
		persist({ ...progress, currentLessonId: lessonId })
		setIntroIndex(0)
		setQuizIndex(0)
		setSelectedId(null)
		setQuizResults([])
		setStage('intro')
	}

	function startRecognition () {
		const pool = resolveReceiveSymbolPool({
			alphabet,
			preset: progress.knownSymbolIds.length > 0 ? 'known' : 'all-available',
			knownSymbolIds: progress.knownSymbolIds,
			customSymbolIds: [],
		})
		const questions = generateReceiveQuestions({
			alphabet,
			symbolPool: pool.symbolIds,
			sessionLength: 10,
			seed: Date.now() % 1_000_000,
		})
		let next = reduceReceiveMachine(createInitialReceiveContext(), {
			type: 'START',
			questions,
			infinite: false,
		})
		next = reduceReceiveMachine(next, { type: 'PLAY_STARTED' })
		setReceive(next)
		setStage('recognition')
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

	function answerLesson (optionId: string) {
		if (!currentQuestion || selectedId) return
		setSelectedId(optionId)
		setQuizResults((prev) => [
			...prev,
			{
				questionId: currentQuestion.id,
				expectedSymbolId: currentQuestion.symbolId,
				selectedSymbolId: optionId,
				correct: optionId === currentQuestion.symbolId,
			},
		])
	}

	function advanceLesson () {
		if (!lessonSession) return
		if (quizIndex + 1 >= lessonSession.questions.length) {
			if (lessonResult) {
				persist(applyLessonResult(progress, lessonResult))
			}
			setStage('lesson-result')
			return
		}
		setQuizIndex((value) => value + 1)
		setSelectedId(null)
	}

	function answerRecognition (optionId: string) {
		if (receive.state !== 'awaitingAnswer' || !recognitionQuestion) return
		setReceive((ctx) =>
			reduceReceiveMachine(ctx, {
				type: 'ANSWER',
				selectedSymbolId: optionId,
				isCorrect: optionId === recognitionQuestion.symbolId,
				now: Date.now(),
			}),
		)
	}

	async function replayRecognition () {
		if (!recognitionQuestion?.text) return
		setReceive((ctx) => reduceReceiveMachine(ctx, { type: 'REPLAY' }))
		await playText(recognitionQuestion.text)
		setReceive((ctx) =>
			reduceReceiveMachine(ctx, {
				type: 'PLAY_FINISHED',
				now: Date.now(),
			}),
		)
	}

	async function advanceRecognition () {
		const next = reduceReceiveMachine(receive, { type: 'ADVANCE' })
		setReceive(next)
		if (next.state === 'finished') {
			setStage('recognition-result')
			return
		}
		const question = next.questions[next.index]
		if (!question?.text) return
		setReceive((ctx) => reduceReceiveMachine(ctx, { type: 'PLAY_STARTED' }))
		await playText(question.text)
		setReceive((ctx) =>
			reduceReceiveMachine(ctx, {
				type: 'PLAY_FINISHED',
				now: Date.now(),
			}),
		)
	}

	return (
		<div className="space-y-6" data-morse-trainer>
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
								name="trainer-alphabet"
								checked={alphabet === 'LATIN'}
								onChange={() => handleAlphabet('LATIN')}
							/>
							{t('morse-code.ui.translator.alphabetLatin')}
						</label>
						<label className="inline-flex items-center gap-2">
							<input
								type="radio"
								name="trainer-alphabet"
								checked={alphabet === 'RU'}
								onChange={() => handleAlphabet('RU')}
							/>
							{t('morse-code.ui.translator.alphabetRu')}
						</label>
					</div>
				</fieldset>
			</section>

			<MorseAudioControls
				dict={dict}
				settings={settings}
				onSettingsChange={(next) =>
					setSettings(clampMorseAudioSettings(next))
				}
				durationMs={null}
				isPlaying={audio.isPlaying}
				canPlay={false}
				onPlay={() => undefined}
				onStop={audio.stop}
			/>

			{stage === 'setup' ? (
				<section className="rounded-lg border border-slate-200 bg-white p-4">
					<h2 className="text-lg font-semibold text-slate-900">
						{t('morse-code.ui.trainer.lessonsHeading')}
					</h2>
					<p className="mt-2 text-sm text-slate-600">
						{hydrated
							? t('morse-code.ui.trainer.progressSaved')
							: t('morse-code.ui.trainer.progressLoading')}
					</p>
					<ul className="mt-4 grid gap-2 sm:grid-cols-2">
						{course?.lessons.map((lesson) => {
							const unlocked = progress.unlockedLessonIds.includes(
								lesson.id,
							)
							const completed = progress.completedLessonIds.includes(
								lesson.id,
							)
							return (
								<li key={lesson.id}>
									<button
										type="button"
										disabled={!unlocked}
										onClick={() => startLesson(lesson.id)}
										className="w-full rounded-md border border-slate-200 px-3 py-2 text-left text-sm disabled:cursor-not-allowed disabled:opacity-50"
									>
										<span className="font-medium">
											{lesson.title}
										</span>
										<span className="mt-1 block text-slate-600">
											{completed
												? t('morse-code.ui.trainer.completed')
												: unlocked
													? t('morse-code.ui.trainer.available')
													: t('morse-code.ui.trainer.locked')}
										</span>
									</button>
								</li>
							)
						})}
					</ul>
					<button
						type="button"
						onClick={startRecognition}
						className="mt-4 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white"
					>
						{t('morse-code.ui.trainer.startRecognition')}
					</button>
				</section>
			) : null}

			{stage === 'intro' && currentLesson ? (
				<section className="rounded-lg border border-slate-200 bg-white p-4">
					<h2 className="text-lg font-semibold">
						{t('morse-code.ui.trainer.introHeading')}
					</h2>
					<p className="mt-2 text-slate-700">
						{getSymbolById(introSymbols[introIndex] ?? '')?.character}
						{' · '}
						{sequenceToPattern(
							getSymbolById(introSymbols[introIndex] ?? '')?.code ??
								[],
						)}
					</p>
					<div className="mt-4 flex flex-wrap gap-3">
						<button
							type="button"
							onClick={() =>
								void playText(
									getSymbolById(
										introSymbols[introIndex] ?? '',
									)?.character ?? '',
								)
							}
							className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white"
						>
							{t('morse-code.ui.trainer.playSymbol')}
						</button>
						<button
							type="button"
							onClick={() => {
								if (introIndex + 1 < introSymbols.length) {
									setIntroIndex((value) => value + 1)
									return
								}
								setStage('quiz')
							}}
							className="rounded-md border border-slate-300 px-4 py-2 text-sm"
						>
							{t('morse-code.ui.trainer.continue')}
						</button>
					</div>
				</section>
			) : null}

			{stage === 'quiz' && currentQuestion ? (
				<section className="rounded-lg border border-slate-200 bg-white p-4">
					<p className="text-sm text-slate-600">
						{t('morse-code.ui.trainer.questionProgress', {
							current: quizIndex + 1,
							total: lessonSession?.questions.length ?? 0,
						})}
					</p>
					<button
						type="button"
						onClick={() =>
							void playText(
								getSymbolById(currentQuestion.symbolId)
									?.character ?? '',
							)
						}
						className="mt-3 rounded-md bg-slate-900 px-4 py-2 text-sm text-white"
					>
						{t('morse-code.ui.trainer.replay')}
					</button>
					<div className="mt-4 grid gap-2 sm:grid-cols-2">
						{currentQuestion.optionSymbolIds.map((id) => (
							<button
								key={id}
								type="button"
								onClick={() => answerLesson(id)}
								className="rounded-md border border-slate-300 px-3 py-3 text-lg"
							>
								{getSymbolById(id)?.character ?? id}
							</button>
						))}
					</div>
					{selectedId ? (
						<p className="mt-4 font-medium" role="status">
							{selectedId === currentQuestion.symbolId
								? t('morse-code.ui.trainer.correct')
								: t('morse-code.ui.trainer.incorrect', {
									answer:
										getSymbolById(currentQuestion.symbolId)
											?.character ?? '',
								})}
						</p>
					) : null}
					{selectedId ? (
						<button
							type="button"
							onClick={advanceLesson}
							className="mt-4 rounded-md bg-slate-900 px-4 py-2 text-sm text-white"
						>
							{t('morse-code.ui.trainer.next')}
						</button>
					) : null}
				</section>
			) : null}

			{stage === 'lesson-result' && lessonResult ? (
				<section className="rounded-lg border border-slate-200 bg-white p-4">
					<h2 className="text-lg font-semibold">
						{t('morse-code.ui.trainer.sessionComplete')}
					</h2>
					<p className="mt-2">
						{t('morse-code.ui.trainer.accuracy', {
							percent: lessonResult.accuracyPercent,
						})}
					</p>
					<p className="mt-2">
						{hasLessonPassed(lessonResult.accuracyPercent)
							? t('morse-code.ui.trainer.passed')
							: t('morse-code.ui.trainer.retry')}
					</p>
					<button
						type="button"
						onClick={() => setStage('setup')}
						className="mt-4 rounded-md bg-slate-900 px-4 py-2 text-sm text-white"
					>
						{t('morse-code.ui.trainer.backToLessons')}
					</button>
				</section>
			) : null}

			{stage === 'recognition' && recognitionQuestion ? (
				<section className="rounded-lg border border-slate-200 bg-white p-4">
					<p className="text-sm text-slate-600">
						{t('morse-code.ui.trainer.questionProgress', {
							current: receive.index + 1,
							total: receive.questions.length,
						})}
					</p>
					<button
						type="button"
						onClick={() => void replayRecognition()}
						className="mt-3 rounded-md bg-slate-900 px-4 py-2 text-sm text-white"
					>
						{t('morse-code.ui.trainer.replay')}
					</button>
					<div className="mt-4 grid gap-2 sm:grid-cols-2">
						{recognitionQuestion.optionSymbolIds.map((id) => (
							<button
								key={id}
								type="button"
								onClick={() => answerRecognition(id)}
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
									? t('morse-code.ui.trainer.correct')
									: t('morse-code.ui.trainer.incorrect', {
										answer: recognitionQuestion.text,
									})}
							</p>
							<button
								type="button"
								onClick={() => void advanceRecognition()}
								className="mt-4 rounded-md bg-slate-900 px-4 py-2 text-sm text-white"
							>
								{t('morse-code.ui.trainer.next')}
							</button>
						</>
					) : null}
				</section>
			) : null}

			{stage === 'recognition-result' && recognitionResult ? (
				<section className="rounded-lg border border-slate-200 bg-white p-4">
					<h2 className="text-lg font-semibold">
						{t('morse-code.ui.trainer.sessionComplete')}
					</h2>
					<p className="mt-2">
						{t('morse-code.ui.trainer.accuracy', {
							percent: recognitionResult.accuracyPercent,
						})}
					</p>
					<button
						type="button"
						onClick={() => setStage('setup')}
						className="mt-4 rounded-md bg-slate-900 px-4 py-2 text-sm text-white"
					>
						{t('morse-code.ui.trainer.backToLessons')}
					</button>
				</section>
			) : null}
		</div>
	)
}
