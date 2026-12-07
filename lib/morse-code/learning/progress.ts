/**
 * Client-only Morse learning progress for W6/W7.
 *
 * Progress stays in localStorage. Answers and scores are never sent to
 * analytics, URLs, or server handlers. W7 adds Koch level state and
 * Farnsworth trainer settings without bumping the storage version.
 */

import {
	COURSES,
	getCourseById,
	getLessonById,
	LESSON_PASS_THRESHOLD_PERCENT,
	type CourseId,
	type LessonResult,
} from '@/lib/morse-code/learning'
import {
	normalizeKochProgress,
	type KochProgressState,
} from '@/lib/morse-code/koch'

export const MORSE_PROGRESS_STORAGE_KEY = 'first-calc:morse-code:progress:v1'

export type MorseLearningProgress = {
	currentCourseId: CourseId
	currentLessonId: string
	unlockedLessonIds: string[]
	completedLessonIds: string[]
	bestLessonScorePercentById: Record<string, number>
	knownSymbolIds: string[]
	lastSessionDate: string | null
}

export type MorsePracticeSettings = {
	alphabet: 'LATIN' | 'RU'
	mode: 'letters' | 'digits' | 'mixed' | 'words' | 'phrases'
	sessionLength: 5 | 10 | 20
	characterWpm: number
	frequencyHz: number
	volume: number
}

export type MorsePracticeSummary = {
	mode: MorsePracticeSettings['mode']
	alphabet: MorsePracticeSettings['alphabet']
	correct: number
	total: number
	accuracyPercent: number
	completedAt: string
}

/** Farnsworth trainer preferences (local only). */
export type MorseFarnsworthSettings = {
	alphabet: 'LATIN' | 'RU'
	characterWpm: number
	effectiveWpm: number
	frequencyHz: number
	volume: number
	sessionLength: 10 | 20
}

/** Koch trainer audio preferences (level progress is separate). */
export type MorseKochSettings = {
	alphabet: 'LATIN' | 'RU'
	characterWpm: number
	effectiveWpm: number
	frequencyHz: number
	volume: number
}

export type MorseStoredProgress = {
	version: 1
	learning: MorseLearningProgress
	practiceSettings: MorsePracticeSettings
	lastPractice: MorsePracticeSummary | null
	/** Per-alphabet Koch unlocked character counts. */
	koch: KochProgressState
	kochSettings: MorseKochSettings
	farnsworthSettings: MorseFarnsworthSettings
}

export const DEFAULT_MORSE_LEARNING_PROGRESS: MorseLearningProgress = {
	currentCourseId: 'latin-main',
	currentLessonId: 'latin-lesson-1',
	unlockedLessonIds: ['latin-lesson-1', 'ru-lesson-1'],
	completedLessonIds: [],
	bestLessonScorePercentById: {},
	knownSymbolIds: [],
	lastSessionDate: null,
}

export const DEFAULT_MORSE_PRACTICE_SETTINGS: MorsePracticeSettings = {
	alphabet: 'LATIN',
	mode: 'letters',
	sessionLength: 5,
	characterWpm: 12,
	frequencyHz: 600,
	volume: 0.35,
}

export const DEFAULT_MORSE_KOCH_SETTINGS: MorseKochSettings = {
	alphabet: 'LATIN',
	characterWpm: 20,
	effectiveWpm: 15,
	frequencyHz: 600,
	volume: 0.35,
}

export const DEFAULT_MORSE_FARNSWORTH_SETTINGS: MorseFarnsworthSettings = {
	alphabet: 'LATIN',
	characterWpm: 18,
	effectiveWpm: 12,
	frequencyHz: 600,
	volume: 0.35,
	sessionLength: 20,
}

function firstLessonIdForCourse (courseId: CourseId): string {
	return getCourseById(courseId)?.lessons[0]?.id ?? 'latin-lesson-1'
}

/**
 * Keep both course entry lessons open and unlock the next lesson after
 * each completed lesson. This is the same reconciliation rule as the
 * pinned mobile progress helper, without native storage.
 */
export function reconcileUnlockedLessons (
	progress: MorseLearningProgress,
): MorseLearningProgress {
	const unlocked = new Set(progress.unlockedLessonIds)
	const completed = new Set(progress.completedLessonIds)

	for (const course of COURSES) {
		const firstLesson = course.lessons[0]
		if (firstLesson) {
			unlocked.add(firstLesson.id)
		}
		for (let index = 0; index < course.lessons.length; index += 1) {
			const lesson = course.lessons[index]
			if (!completed.has(lesson.id)) {
				continue
			}
			unlocked.add(lesson.id)
			const nextLesson = course.lessons[index + 1]
			if (nextLesson) {
				unlocked.add(nextLesson.id)
			}
		}
	}

	return {
		...progress,
		unlockedLessonIds: [...unlocked],
	}
}

export function courseIdForAlphabet (
	alphabet: 'LATIN' | 'RU',
): CourseId {
	return alphabet === 'RU' ? 'ru-main' : 'latin-main'
}

export function defaultProgressForAlphabet (
	alphabet: 'LATIN' | 'RU',
): MorseLearningProgress {
	const courseId = courseIdForAlphabet(alphabet)
	return reconcileUnlockedLessons({
		...DEFAULT_MORSE_LEARNING_PROGRESS,
		currentCourseId: courseId,
		currentLessonId: firstLessonIdForCourse(courseId),
	})
}

function isCourseId (value: unknown): value is CourseId {
	return value === 'latin-main' || value === 'ru-main'
}

function asStringArray (value: unknown): string[] {
	if (!Array.isArray(value)) return []
	return value.filter((item): item is string => typeof item === 'string')
}

function parseLearning (value: unknown): MorseLearningProgress {
	if (!value || typeof value !== 'object') {
		return { ...DEFAULT_MORSE_LEARNING_PROGRESS }
	}
	const raw = value as Partial<MorseLearningProgress>
	const courseId = isCourseId(raw.currentCourseId)
		? raw.currentCourseId
		: DEFAULT_MORSE_LEARNING_PROGRESS.currentCourseId
	const currentLessonId =
		typeof raw.currentLessonId === 'string' && raw.currentLessonId
			? raw.currentLessonId
			: firstLessonIdForCourse(courseId)
	const scores =
		raw.bestLessonScorePercentById &&
		typeof raw.bestLessonScorePercentById === 'object'
			? Object.fromEntries(
				Object.entries(raw.bestLessonScorePercentById).filter(
					([, score]) => typeof score === 'number' && Number.isFinite(score),
				),
			)
			: {}
	return reconcileUnlockedLessons({
		currentCourseId: courseId,
		currentLessonId,
		unlockedLessonIds: asStringArray(raw.unlockedLessonIds),
		completedLessonIds: asStringArray(raw.completedLessonIds),
		bestLessonScorePercentById: scores,
		knownSymbolIds: asStringArray(raw.knownSymbolIds),
		lastSessionDate:
			typeof raw.lastSessionDate === 'string' ? raw.lastSessionDate : null,
	})
}

function parsePracticeSettings (value: unknown): MorsePracticeSettings {
	if (!value || typeof value !== 'object') {
		return { ...DEFAULT_MORSE_PRACTICE_SETTINGS }
	}
	const raw = value as Partial<MorsePracticeSettings>
	const alphabet = raw.alphabet === 'RU' ? 'RU' : 'LATIN'
	const mode =
		raw.mode === 'digits' ||
		raw.mode === 'mixed' ||
		raw.mode === 'words' ||
		raw.mode === 'phrases'
			? raw.mode
			: 'letters'
	const sessionLength =
		raw.sessionLength === 10 || raw.sessionLength === 20
			? raw.sessionLength
			: 5
	return {
		alphabet,
		mode,
		sessionLength,
		characterWpm:
			typeof raw.characterWpm === 'number' ? raw.characterWpm : 12,
		frequencyHz:
			typeof raw.frequencyHz === 'number' ? raw.frequencyHz : 600,
		volume: typeof raw.volume === 'number' ? raw.volume : 0.35,
	}
}

function parsePracticeSummary (
	value: unknown,
): MorsePracticeSummary | null {
	if (!value || typeof value !== 'object') return null
	const raw = value as Partial<MorsePracticeSummary>
	if (
		typeof raw.correct !== 'number' ||
		typeof raw.total !== 'number' ||
		typeof raw.accuracyPercent !== 'number'
	) {
		return null
	}
	return {
		mode:
			raw.mode === 'digits' ||
			raw.mode === 'mixed' ||
			raw.mode === 'words' ||
			raw.mode === 'phrases'
				? raw.mode
				: 'letters',
		alphabet: raw.alphabet === 'RU' ? 'RU' : 'LATIN',
		correct: raw.correct,
		total: raw.total,
		accuracyPercent: raw.accuracyPercent,
		completedAt:
			typeof raw.completedAt === 'string'
				? raw.completedAt
				: new Date().toISOString(),
	}
}

function parseKochSettings (value: unknown): MorseKochSettings {
	if (!value || typeof value !== 'object') {
		return { ...DEFAULT_MORSE_KOCH_SETTINGS }
	}
	const raw = value as Partial<MorseKochSettings>
	const characterWpm =
		typeof raw.characterWpm === 'number'
			? raw.characterWpm
			: DEFAULT_MORSE_KOCH_SETTINGS.characterWpm
	const effectiveWpm =
		typeof raw.effectiveWpm === 'number'
			? Math.min(characterWpm, raw.effectiveWpm)
			: Math.min(characterWpm, DEFAULT_MORSE_KOCH_SETTINGS.effectiveWpm)
	return {
		alphabet: raw.alphabet === 'RU' ? 'RU' : 'LATIN',
		characterWpm,
		effectiveWpm,
		frequencyHz:
			typeof raw.frequencyHz === 'number'
				? raw.frequencyHz
				: DEFAULT_MORSE_KOCH_SETTINGS.frequencyHz,
		volume:
			typeof raw.volume === 'number'
				? raw.volume
				: DEFAULT_MORSE_KOCH_SETTINGS.volume,
	}
}

function parseFarnsworthSettings (value: unknown): MorseFarnsworthSettings {
	if (!value || typeof value !== 'object') {
		return { ...DEFAULT_MORSE_FARNSWORTH_SETTINGS }
	}
	const raw = value as Partial<MorseFarnsworthSettings>
	const characterWpm =
		typeof raw.characterWpm === 'number'
			? raw.characterWpm
			: DEFAULT_MORSE_FARNSWORTH_SETTINGS.characterWpm
	const effectiveWpm =
		typeof raw.effectiveWpm === 'number'
			? Math.min(characterWpm, raw.effectiveWpm)
			: Math.min(
				characterWpm,
				DEFAULT_MORSE_FARNSWORTH_SETTINGS.effectiveWpm,
			)
	return {
		alphabet: raw.alphabet === 'RU' ? 'RU' : 'LATIN',
		characterWpm,
		effectiveWpm,
		frequencyHz:
			typeof raw.frequencyHz === 'number'
				? raw.frequencyHz
				: DEFAULT_MORSE_FARNSWORTH_SETTINGS.frequencyHz,
		volume:
			typeof raw.volume === 'number'
				? raw.volume
				: DEFAULT_MORSE_FARNSWORTH_SETTINGS.volume,
		sessionLength: raw.sessionLength === 10 ? 10 : 20,
	}
}

export function createDefaultStoredProgress (): MorseStoredProgress {
	return {
		version: 1,
		learning: { ...DEFAULT_MORSE_LEARNING_PROGRESS },
		practiceSettings: { ...DEFAULT_MORSE_PRACTICE_SETTINGS },
		lastPractice: null,
		koch: normalizeKochProgress(null),
		kochSettings: { ...DEFAULT_MORSE_KOCH_SETTINGS },
		farnsworthSettings: { ...DEFAULT_MORSE_FARNSWORTH_SETTINGS },
	}
}

/** Read the versioned local envelope. Fail closed to defaults. */
export function readMorseProgress (
	storage: Pick<Storage, 'getItem'> | null = typeof window === 'undefined'
		? null
		: window.localStorage,
): MorseStoredProgress {
	if (!storage) return createDefaultStoredProgress()
	try {
		const raw = storage.getItem(MORSE_PROGRESS_STORAGE_KEY)
		if (!raw) return createDefaultStoredProgress()
		const parsed = JSON.parse(raw) as Partial<MorseStoredProgress>
		return {
			version: 1,
			learning: parseLearning(parsed.learning),
			practiceSettings: parsePracticeSettings(parsed.practiceSettings),
			lastPractice: parsePracticeSummary(parsed.lastPractice),
			koch: normalizeKochProgress(parsed.koch),
			kochSettings: parseKochSettings(parsed.kochSettings),
			farnsworthSettings: parseFarnsworthSettings(
				parsed.farnsworthSettings,
			),
		}
	} catch {
		return createDefaultStoredProgress()
	}
}

/** Persist the local envelope. Storage errors fail closed. */
export function writeMorseProgress (
	progress: MorseStoredProgress,
	storage: Pick<Storage, 'setItem'> | null = typeof window === 'undefined'
		? null
		: window.localStorage,
): boolean {
	if (!storage) return false
	try {
		storage.setItem(
			MORSE_PROGRESS_STORAGE_KEY,
			JSON.stringify({
				version: 1,
				learning: reconcileUnlockedLessons(progress.learning),
				practiceSettings: progress.practiceSettings,
				lastPractice: progress.lastPractice,
				koch: normalizeKochProgress(progress.koch),
				kochSettings: progress.kochSettings,
				farnsworthSettings: progress.farnsworthSettings,
			}),
		)
		return true
	} catch {
		return false
	}
}

function localDateString (now = new Date()): string {
	const year = now.getFullYear()
	const month = String(now.getMonth() + 1).padStart(2, '0')
	const day = String(now.getDate()).padStart(2, '0')
	return `${year}-${month}-${day}`
}

/**
 * Apply a finished lesson result using the pinned mobile unlock rules.
 * A completed attempt unlocks the next lesson even if the 85% pass
 * threshold was missed; the pass flag still controls the result copy.
 */
export function applyLessonResult (
	progress: MorseLearningProgress,
	result: LessonResult,
): MorseLearningProgress {
	const lesson = getLessonById(result.lessonId)
	if (!lesson) return progress
	const completed = new Set(progress.completedLessonIds)
	completed.add(lesson.id)
	const known = new Set(progress.knownSymbolIds)
	for (const id of lesson.newSymbolIds) {
		known.add(id)
	}
	const course = getCourseById(lesson.courseId)
	const index =
		course?.lessons.findIndex((item) => item.id === lesson.id) ?? -1
	const nextLessonId =
		index >= 0 ? course?.lessons[index + 1]?.id : undefined
	const unlocked = new Set(progress.unlockedLessonIds)
	unlocked.add(lesson.id)
	if (nextLessonId) {
		unlocked.add(nextLessonId)
	}
	return reconcileUnlockedLessons({
		...progress,
		currentCourseId: lesson.courseId,
		currentLessonId: nextLessonId ?? lesson.id,
		completedLessonIds: [...completed],
		unlockedLessonIds: [...unlocked],
		knownSymbolIds: [...known],
		bestLessonScorePercentById: {
			...progress.bestLessonScorePercentById,
			[lesson.id]: Math.max(
				progress.bestLessonScorePercentById[lesson.id] ?? 0,
				result.accuracyPercent,
			),
		},
		lastSessionDate: localDateString(),
	})
}

export function hasLessonPassed (percent: number): boolean {
	return percent >= LESSON_PASS_THRESHOLD_PERCENT
}
