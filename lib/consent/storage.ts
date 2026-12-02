/**
 * Versioned consent persistence in localStorage.
 *
 * Invalid, missing, or obsolete records fail closed for optional vendors.
 * Essential application data (e.g. Shift Work schedules) uses other keys and
 * is never cleared by consent withdrawal.
 */

import {
	CONSENT_CHANGE_EVENT,
	CONSENT_RECORD_VERSION,
	CONSENT_STORAGE_KEY,
	type ConsentChoices,
	type ConsentRecord,
	type ConsentState,
} from '@/lib/consent/types'

function isBoolean (value: unknown): value is boolean {
	return typeof value === 'boolean'
}

/**
 * Parse and validate a raw storage payload. Fail closed on any defect.
 */
export function parseConsentRecord (raw: unknown): ConsentState {
	if (raw === null || raw === undefined || raw === '') {
		return { status: 'unknown' }
	}
	let parsed: unknown = raw
	if (typeof raw === 'string') {
		try {
			parsed = JSON.parse(raw)
		} catch {
			return { status: 'invalid' }
		}
	}
	if (!parsed || typeof parsed !== 'object') {
		return { status: 'invalid' }
	}
	const obj = parsed as Record<string, unknown>
	if (obj.version !== CONSENT_RECORD_VERSION) {
		return { status: 'invalid' }
	}
	if (!isBoolean(obj.analytics) || !isBoolean(obj.advertising)) {
		return { status: 'invalid' }
	}
	if (typeof obj.updatedAt !== 'string' || obj.updatedAt.length < 10) {
		return { status: 'invalid' }
	}
	return {
		status: 'ready',
		record: {
			version: CONSENT_RECORD_VERSION,
			analytics: obj.analytics,
			advertising: obj.advertising,
			updatedAt: obj.updatedAt,
		},
	}
}

export function readConsentState (): ConsentState {
	if (typeof window === 'undefined') {
		return { status: 'unknown' }
	}
	try {
		const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY)
		if (raw === null) {
			return { status: 'unknown' }
		}
		return parseConsentRecord(raw)
	} catch {
		return { status: 'invalid' }
	}
}

export function buildConsentRecord (choices: ConsentChoices): ConsentRecord {
	return {
		version: CONSENT_RECORD_VERSION,
		analytics: choices.analytics === true,
		advertising: choices.advertising === true,
		updatedAt: new Date().toISOString(),
	}
}

/**
 * Persist an explicit consent choice and notify same-tab listeners.
 * Returns false when storage is unavailable.
 */
export function writeConsentRecord (choices: ConsentChoices): boolean {
	if (typeof window === 'undefined') {
		return false
	}
	const record = buildConsentRecord(choices)
	try {
		window.localStorage.setItem(
			CONSENT_STORAGE_KEY,
			JSON.stringify(record),
		)
		window.dispatchEvent(
			new CustomEvent(CONSENT_CHANGE_EVENT, { detail: record }),
		)
		return true
	} catch {
		return false
	}
}

/** Optional categories are granted only from a valid ready record. */
export function resolveGrantedCategories (
	state: ConsentState,
): ConsentChoices {
	if (state.status !== 'ready') {
		return { analytics: false, advertising: false }
	}
	return {
		analytics: state.record.analytics === true,
		advertising: state.record.advertising === true,
	}
}

/** True when the visitor has not yet made a valid explicit choice. */
export function needsConsentPrompt (state: ConsentState): boolean {
	return state.status === 'unknown' || state.status === 'invalid'
}
