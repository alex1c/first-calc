/**
 * Phase W6 trainer and practice: session logic, scoring, persistence, SEO gate.
 */

import { describe, expect, it } from 'vitest'
import { buildSitemapEntries } from '@/app/sitemap'
import {
	buildLessonResult,
	generateLessonSession,
	getLessonById,
	LESSON_PASS_THRESHOLD_PERCENT,
} from '@/lib/morse-code/learning'
import {
	applyLessonResult,
	createDefaultStoredProgress,
	MORSE_PROGRESS_STORAGE_KEY,
	readMorseProgress,
	writeMorseProgress,
} from '@/lib/morse-code/learning/progress'
import {
	alignListeningAnswer,
	buildPracticeSessionPlan,
	getPhraseItems,
	getWordItems,
	validateCorpus,
} from '@/lib/morse-code/practice'
import {
	buildReceiveSessionResult,
	createInitialReceiveContext,
	generateReceiveQuestions,
	reduceReceiveMachine,
} from '@/lib/morse-code/receive'
import {
	isMorseIndexable,
	assertW6MorseIndexNowSet,
	listApprovedMorseCanonicalUrls,
	listSitemapEligibleMorsePages,
	listW6MorseCanonicalUrls,
	MORSE_SEO_PAGES,
	requireMorseSeoPage,
} from '@/lib/morse-code/seo'
import { buildMorseMetadataById } from '@/lib/morse-code/seo/metadata'
import { MORSE_UI_LOCALES, morseLocalePath } from '@/lib/morse-code/paths'
import { listApprovedShiftWorkCanonicalUrls } from '@/lib/seo/indexnow'

describe('Morse W6 trainer and practice', () => {
	it('generates a deterministic starter lesson session with 4-choice questions', () => {
		const lesson = getLessonById('latin-lesson-1')
		expect(lesson).toBeTruthy()
		const first = generateLessonSession(lesson!, [], 42)
		const second = generateLessonSession(lesson!, [], 42)
		expect(first.questions).toHaveLength(8)
		expect(first.questions.map((item) => item.symbolId)).toEqual(
			second.questions.map((item) => item.symbolId),
		)
		for (const question of first.questions) {
			expect(question.optionSymbolIds).toHaveLength(4)
			expect(question.optionSymbolIds).toContain(question.symbolId)
		}
	})

	it('scores lesson results with the pinned 85 percent pass threshold', () => {
		const result = buildLessonResult('latin-lesson-1', 'latin-main', [
			{
				questionId: '1',
				expectedSymbolId: 'latin-e',
				selectedSymbolId: 'latin-e',
				correct: true,
			},
			{
				questionId: '2',
				expectedSymbolId: 'latin-t',
				selectedSymbolId: 'latin-a',
				correct: false,
			},
		])
		expect(result.accuracyPercent).toBe(50)
		expect(result.passed).toBe(false)
		expect(LESSON_PASS_THRESHOLD_PERCENT).toBe(85)
		expect(result.weakSymbolIds).toContain('latin-t')
	})

	it('advances receive sessions and scores alignment answers', () => {
		const questions = generateReceiveQuestions({
			alphabet: 'LATIN',
			symbolPool: ['latin-e', 'latin-t', 'latin-a', 'latin-n'],
			sessionLength: 5,
			seed: 7,
		})
		expect(questions).toHaveLength(5)
		let ctx = reduceReceiveMachine(createInitialReceiveContext(), {
			type: 'START',
			questions,
			infinite: false,
		})
		ctx = reduceReceiveMachine(ctx, { type: 'PLAY_STARTED' })
		ctx = reduceReceiveMachine(ctx, { type: 'PLAY_FINISHED', now: 10 })
		ctx = reduceReceiveMachine(ctx, {
			type: 'ANSWER',
			selectedSymbolId: questions[0].symbolId,
			isCorrect: true,
			now: 40,
		})
		expect(ctx.state).toBe('feedbackCorrect')
		const alignment = alignListeningAnswer('CODE', 'COED')
		expect(alignment.itemCorrect).toBe(false)
		expect(alignment.matches).toBeGreaterThan(0)
		const summary = buildReceiveSessionResult(ctx.answered, questions)
		expect(summary.correct).toBe(1)
		expect(summary.total).toBe(1)
	})

	it('builds verified practice plans for letters, digits, words, and phrases', () => {
		expect(validateCorpus()).toEqual([])
		expect(getWordItems('LATIN').length).toBeGreaterThan(10)
		expect(getPhraseItems('RU').length).toBeGreaterThan(0)

		const letters = buildPracticeSessionPlan({
			contentKind: 'group',
			alphabet: 'LATIN',
			allowedSymbolIds: ['latin-e', 'latin-t', 'latin-a', 'latin-n'],
			seed: 11,
			sessionLength: 5,
		})
		expect(letters.items).toHaveLength(5)

		const digits = buildPracticeSessionPlan({
			contentKind: 'digits',
			alphabet: 'LATIN',
			allowedSymbolIds: [],
			seed: 11,
			sessionLength: 10,
		})
		expect(digits.items).toHaveLength(10)

		const words = buildPracticeSessionPlan({
			contentKind: 'word',
			alphabet: 'LATIN',
			allowedSymbolIds: [
				'latin-a',
				'latin-b',
				'latin-c',
				'latin-d',
				'latin-e',
				'latin-f',
				'latin-g',
				'latin-h',
				'latin-i',
				'latin-j',
				'latin-k',
				'latin-l',
				'latin-m',
				'latin-n',
				'latin-o',
				'latin-p',
				'latin-q',
				'latin-r',
				'latin-s',
				'latin-t',
				'latin-u',
				'latin-v',
				'latin-w',
				'latin-x',
				'latin-y',
				'latin-z',
			],
			seed: 11,
			sessionLength: 5,
		})
		expect(words.items.length).toBeGreaterThan(0)

		const phrases = buildPracticeSessionPlan({
			contentKind: 'phrase',
			alphabet: 'LATIN',
			allowedSymbolIds: [
				'latin-a',
				'latin-b',
				'latin-c',
				'latin-d',
				'latin-e',
				'latin-f',
				'latin-g',
				'latin-h',
				'latin-i',
				'latin-j',
				'latin-k',
				'latin-l',
				'latin-m',
				'latin-n',
				'latin-o',
				'latin-p',
				'latin-q',
				'latin-r',
				'latin-s',
				'latin-t',
				'latin-u',
				'latin-v',
				'latin-w',
				'latin-x',
				'latin-y',
				'latin-z',
			],
			seed: 11,
			sessionLength: 5,
		})
		expect(phrases.items.length).toBeGreaterThan(0)
	})

	it('persists learning progress locally and unlocks the next lesson', () => {
		const memory = new Map<string, string>()
		const storage = {
			getItem: (key: string) => memory.get(key) ?? null,
			setItem: (key: string, value: string) => {
				memory.set(key, value)
			},
		}
		const initial = createDefaultStoredProgress()
		expect(writeMorseProgress(initial, storage)).toBe(true)
		expect(memory.has(MORSE_PROGRESS_STORAGE_KEY)).toBe(true)
		const loaded = readMorseProgress(storage)
		expect(loaded.learning.unlockedLessonIds).toContain('latin-lesson-1')

		const updated = applyLessonResult(loaded.learning, {
			lessonId: 'latin-lesson-1',
			courseId: 'latin-main',
			correct: 8,
			total: 8,
			accuracyPercent: 100,
			passed: true,
			weakSymbolIds: [],
		})
		expect(updated.unlockedLessonIds).toContain('latin-lesson-2')
		expect(updated.knownSymbolIds).toEqual(
			expect.arrayContaining(['latin-e', 'latin-t']),
		)
	})

	it('indexes W6 routes and includes them in the 80-URL Morse sitemap', async () => {
		const trainer = requireMorseSeoPage('MC-TRN')
		const practice = requireMorseSeoPage('MC-PR')
		expect(trainer.releaseStatus).toBe('release-approved')
		expect(practice.releaseStatus).toBe('release-approved')
		expect(isMorseIndexable(trainer)).toBe(true)
		expect(isMorseIndexable(practice)).toBe(true)
		expect(listSitemapEligibleMorsePages().map((page) => page.id)).toEqual([
			'MC-HUB',
			'MC-TR',
			'MC-AB',
			'MC-AU',
			'MC-TRN',
			'MC-PR',
			'MC-KOCH',
			'MC-FARN',
		])

		const metadata = buildMorseMetadataById('en', 'MC-TRN')
		expect(metadata.robots).toEqual({ index: true, follow: true })
		expect(metadata.alternates?.canonical).toBe(
			'https://first-calc.com/morse-code/trainer',
		)
		expect(metadata.alternates?.languages).toHaveProperty('ru')
		expect(metadata.alternates?.languages).toHaveProperty('id')
		expect(Object.keys(metadata.alternates?.languages ?? {})).toHaveLength(11)

		const practiceMeta = buildMorseMetadataById('ru', 'MC-PR')
		expect(practiceMeta.robots).toEqual({ index: true, follow: true })
		expect(practiceMeta.alternates?.canonical).toBe(
			'https://first-calc.com/ru/morse-code/practice',
		)

		const entries = await buildSitemapEntries()
		const morseUrls = entries
			.map((entry) => entry.url)
			.filter((url) => url.includes('/morse-code'))
		expect(morseUrls).toHaveLength(80)
		expect(morseUrls.some((url) => url.includes('/trainer'))).toBe(true)
		expect(morseUrls.some((url) => url.includes('/practice'))).toBe(true)
		expect(listApprovedMorseCanonicalUrls()).toHaveLength(80)
		expect(listApprovedShiftWorkCanonicalUrls()).toHaveLength(59)

		const newUrls = listW6MorseCanonicalUrls()
		assertW6MorseIndexNowSet(newUrls)
		expect(newUrls).toHaveLength(20)

		const newRoutes = MORSE_UI_LOCALES.flatMap((locale) => [
			morseLocalePath(locale, 'trainer'),
			morseLocalePath(locale, 'practice'),
		])
		expect(newRoutes).toHaveLength(20)
		expect(MORSE_SEO_PAGES).toHaveLength(8)
	})
})
