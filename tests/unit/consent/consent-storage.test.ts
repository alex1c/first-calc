/**
 * Phase 7E.2 — versioned consent storage fails closed.
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import {
	CONSENT_RECORD_VERSION,
	CONSENT_STORAGE_KEY,
	needsConsentPrompt,
	parseConsentRecord,
	readConsentState,
	resolveGrantedCategories,
	writeConsentRecord,
} from '@/lib/consent'

describe('consent storage', () => {
	afterEach(() => {
		vi.unstubAllGlobals()
		if (typeof window !== 'undefined') {
			window.localStorage.removeItem(CONSENT_STORAGE_KEY)
		}
	})

	it('treats missing records as unknown and denied', () => {
		const state = parseConsentRecord(null)
		expect(state.status).toBe('unknown')
		expect(resolveGrantedCategories(state)).toEqual({
			analytics: false,
			advertising: false,
		})
		expect(needsConsentPrompt(state)).toBe(true)
	})

	it('rejects obsolete versions and invalid payloads', () => {
		expect(
			parseConsentRecord(
				JSON.stringify({
					version: 0,
					analytics: true,
					advertising: true,
					updatedAt: '2026-12-02T00:00:00.000Z',
				}),
			).status,
		).toBe('invalid')
		expect(parseConsentRecord('{not-json').status).toBe('invalid')
		expect(
			parseConsentRecord(
				JSON.stringify({
					version: CONSENT_RECORD_VERSION,
					analytics: 'yes',
					advertising: false,
					updatedAt: '2026-12-02T00:00:00.000Z',
				}),
			).status,
		).toBe('invalid')
	})

	it('accepts a valid ready record', () => {
		const state = parseConsentRecord(
			JSON.stringify({
				version: CONSENT_RECORD_VERSION,
				analytics: true,
				advertising: false,
				updatedAt: '2026-12-02T12:00:00.000Z',
			}),
		)
		expect(state.status).toBe('ready')
		expect(resolveGrantedCategories(state)).toEqual({
			analytics: true,
			advertising: false,
		})
		expect(needsConsentPrompt(state)).toBe(false)
	})

	it('persists choices without clearing unrelated keys', () => {
		window.localStorage.setItem('first-calc:shift-work:demo', 'keep-me')
		expect(writeConsentRecord({ analytics: false, advertising: false })).toBe(
			true,
		)
		expect(window.localStorage.getItem('first-calc:shift-work:demo')).toBe(
			'keep-me',
		)
		expect(readConsentState().status).toBe('ready')
	})

	it('fails closed when localStorage throws', () => {
		const boom = () => {
			throw new Error('quota')
		}
		vi.stubGlobal('localStorage', {
			getItem: boom,
			setItem: boom,
			removeItem: boom,
			clear: boom,
			key: boom,
			length: 0,
		})
		expect(readConsentState().status).toBe('invalid')
		expect(writeConsentRecord({ analytics: true, advertising: true })).toBe(
			false,
		)
		expect(
			resolveGrantedCategories(readConsentState()),
		).toEqual({ analytics: false, advertising: false })
	})
})
