/**
 * Public learning API ported from the pinned RuStore trainer.
 * Adaptive/Koch modules are intentionally omitted in W6.
 */

export type {
	Course,
	CourseId,
	Lesson,
	LessonQuestion,
	LessonQuestionResult,
	LessonResult,
	LessonSession,
	LessonStageKind,
} from './types'

export {
	COURSES,
	assertCourseReferencesValid,
	countCompletedCourseLessons,
	getCourseAlphabetSymbols,
	getCourseById,
	getLessonById,
	listCourseNewSymbolIds,
	listCourseSymbols,
	listRequiredCourseSymbolIds,
} from './courses'

export {
	createSeededRandom,
	generateLessonSession,
	generateQuestionOptions,
	type RandomLike,
} from './session'

export {
	LESSON_PASS_THRESHOLD_PERCENT,
	buildLessonResult,
} from './result'

export { getSymbolById } from '@/lib/morse-code/domain'
