/**
 * First-party global consent record (Phase 7E.1 / 7E.2).
 *
 * Same opt-in rules worldwide — no geolocation. Optional categories are
 * denied until the visitor grants them explicitly.
 */

export const CONSENT_STORAGE_KEY = 'first-calc-consent'
export const CONSENT_RECORD_VERSION = 1 as const
export const CONSENT_CHANGE_EVENT = 'first-calc:consent-change'

export type ConsentCategory = 'analytics' | 'advertising'

export interface ConsentChoices {
	analytics: boolean
	advertising: boolean
}

export interface ConsentRecord extends ConsentChoices {
	/** Schema version — obsolete versions fail closed. */
	version: typeof CONSENT_RECORD_VERSION
	/** ISO-8601 timestamp of the last explicit choice. */
	updatedAt: string
}

export type ConsentState =
	| { status: 'unknown' }
	| { status: 'invalid' }
	| { status: 'ready'; record: ConsentRecord }
