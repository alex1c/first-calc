/**
 * Ported from alex1c/morseCodeRuStore @ c589522441a8b29bf3732a54c750f34899458d3a.
 * Source path: src/domain/learning/types.ts
 * First Calc web reuse only; the mobile repository was not modified.
 */

import type { AlphabetContext } from '@/lib/morse-code/domain'

export type CourseId = 'ru-main' | 'latin-main'

export type LessonStageKind =
	| 'introduction'
	| 'recognition'
	| 'review'
	| 'mini-check'

export type Lesson = {
	id: string
	courseId: CourseId
	title: string
	description: string
	newSymbolIds: string[]
	reviewSymbolIds: string[]
	questionCount: {
		recognition: number
		review: number
		miniCheck: number
	}
	group:
		| 'Начало'
		| 'Основные буквы'
		| 'Продолжение'
		| 'Группы и слова'
		| 'Цифры'
		| 'Знаки'
}

export type Course = {
	id: CourseId
	title: string
	alphabet: AlphabetContext
	lessons: Lesson[]
}

export type LessonQuestion = {
	id: string
	symbolId: string
	optionSymbolIds: string[]
	stage: LessonStageKind
}

export type LessonSession = {
	lesson: Lesson
	questions: LessonQuestion[]
}

export type LessonQuestionResult = {
	questionId: string
	expectedSymbolId: string
	selectedSymbolId: string | null
	correct: boolean
}

export type LessonResult = {
	lessonId: string
	courseId: CourseId
	correct: number
	total: number
	accuracyPercent: number
	passed: boolean
	weakSymbolIds: string[]
}
