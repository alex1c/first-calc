/**
 * Dictionary completeness helpers for Shift Work locales (Phase 6B).
 *
 * Released locale/page combinations must not ship with missing keys relative
 * to the English contract. Incomplete market dictionaries stay out of
 * `availableLocales` so routes 404 instead of mixing languages.
 */

import type { Dictionary } from '@/lib/i18n'
import {
	SHIFT_WORK_PAGE_UI_SECTIONS,
	SHIFT_WORK_UI_REQUIRED_SECTIONS,
} from './contracts'

export type CompletenessIssue = {
	path: string
	reason: 'missing' | 'empty' | 'type-mismatch'
}

function isPlainObject (value: unknown): value is Dictionary {
	return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Flatten leaf string keys under a dictionary root. */
export function flattenDictionaryKeys (
	dict: Dictionary,
	prefix = '',
): string[] {
	const keys: string[] = []
	for (const [key, value] of Object.entries(dict)) {
		const path = prefix ? `${prefix}.${key}` : key
		if (typeof value === 'string') {
			keys.push(path)
		} else if (isPlainObject(value)) {
			keys.push(...flattenDictionaryKeys(value, path))
		}
	}
	return keys
}

function readPath (dict: Dictionary, path: string): unknown {
	const parts = path.split('.')
	let current: unknown = dict
	for (const part of parts) {
		if (!isPlainObject(current) || !(part in current)) return undefined
		current = current[part]
	}
	return current
}

/**
 * Compare a candidate dictionary against an English reference for the given
 * leaf key paths. Missing or empty strings are issues.
 */
export function diffDictionaryKeys (
	reference: Dictionary,
	candidate: Dictionary,
	keyPaths?: readonly string[],
): CompletenessIssue[] {
	const paths = keyPaths ?? flattenDictionaryKeys(reference)
	const issues: CompletenessIssue[] = []
	for (const path of paths) {
		const expected = readPath(reference, path)
		const actual = readPath(candidate, path)
		if (actual === undefined) {
			issues.push({ path, reason: 'missing' })
			continue
		}
		if (typeof expected === 'string') {
			if (typeof actual !== 'string') {
				issues.push({ path, reason: 'type-mismatch' })
			} else if (actual.trim().length === 0) {
				issues.push({ path, reason: 'empty' })
			}
		}
	}
	return issues
}

/**
 * Unwrap `loadNamespaces` merge shape `{ 'shift-work': { ui: {...} } }`
 * or accept a raw ui.json object.
 */
export function unwrapShiftWorkUiDictionary (dict: Dictionary): Dictionary {
	const nested = dict['shift-work']
	if (isPlainObject(nested) && isPlainObject(nested.ui)) {
		return nested.ui as Dictionary
	}
	return dict
}

/** Ensure all required UI sections exist as objects on the EN (or candidate) dict. */
export function listMissingUiSections (uiDict: Dictionary): string[] {
	const missing: string[] = []
	for (const section of SHIFT_WORK_UI_REQUIRED_SECTIONS) {
		if (!isPlainObject(uiDict[section])) {
			missing.push(section)
		}
	}
	return missing
}

/**
 * Completeness for a specific page id against English UI keys in required
 * sections. Returns issues that would block marking the locale available.
 */
export function checkPageUiCompleteness (input: {
	pageId: string
	referenceUi: Dictionary
	candidateUi: Dictionary
}): CompletenessIssue[] {
	const sections = SHIFT_WORK_PAGE_UI_SECTIONS[input.pageId]
	if (!sections) {
		// Pages without a mapped section list only require the shared sections
		// present in the English file — treat as hub-level minimum.
		return diffDictionaryKeys(
			pickSections(input.referenceUi, ['hub', 'a11y']),
			pickSections(input.candidateUi, ['hub', 'a11y']),
		)
	}
	const reference = pickSections(input.referenceUi, sections)
	const candidate = pickSections(input.candidateUi, sections)
	return diffDictionaryKeys(reference, candidate)
}

function pickSections (
	uiDict: Dictionary,
	sections: readonly string[],
): Dictionary {
	const out: Dictionary = {}
	for (const section of sections) {
		if (isPlainObject(uiDict[section])) {
			out[section] = uiDict[section]
		}
	}
	return out
}

/**
 * True when a candidate UI dictionary is complete enough to publish the page
 * in that locale (no missing/empty keys vs English for mapped sections).
 */
export function isPageUiCompleteForLocale (input: {
	pageId: string
	referenceUi: Dictionary
	candidateUi: Dictionary
}): boolean {
	return checkPageUiCompleteness(input).length === 0
}
