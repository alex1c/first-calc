/**
 * IndexNow guards — only the 59 release-approved Shift Work canonicals.
 */
import { readFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import {
	INDEXNOW_ENDPOINT,
	INDEXNOW_KEY,
	INDEXNOW_KEY_FILENAME,
	assertApprovedShiftWorkIndexNowSet,
	buildShiftWorkIndexNowPayload,
	getIndexNowKeyLocation,
	listApprovedShiftWorkCanonicalUrls,
} from '@/lib/seo/indexnow'
import { PRODUCTION_ORIGIN } from '@/lib/site-url'
import { listShiftWorkPagesByReleaseStatus } from '@/lib/shift-work/seo'

describe('IndexNow Shift Work submission set', () => {
	it('lists exactly 59 production canonical URLs', () => {
		const urls = listApprovedShiftWorkCanonicalUrls()
		expect(urls).toHaveLength(59)
		assertApprovedShiftWorkIndexNowSet(urls)
		expect(urls.every((url) => url.startsWith(`${PRODUCTION_ORIGIN}/`))).toBe(
			true,
		)
		expect(urls.some((url) => url.includes('am-i-working'))).toBe(false)
		expect(urls.some((url) => url.includes('/research'))).toBe(false)
	})

	it('refuses non-production origins', () => {
		expect(() =>
			listApprovedShiftWorkCanonicalUrls('http://localhost:3000'),
		).toThrow(/non-production/i)
	})

	it('builds a payload with ownership key location', () => {
		const payload = buildShiftWorkIndexNowPayload()
		expect(payload.host).toBe('first-calc.com')
		expect(payload.key).toBe(INDEXNOW_KEY)
		expect(payload.keyLocation).toBe(
			`${PRODUCTION_ORIGIN}/${INDEXNOW_KEY_FILENAME}`,
		)
		expect(payload.urlList).toHaveLength(59)
		expect(INDEXNOW_ENDPOINT).toContain('api.indexnow.org')
		expect(getIndexNowKeyLocation()).toBe(payload.keyLocation)
	})

	it('keeps candidate pages out of the shipped IndexNow set', () => {
		const urls = new Set(listApprovedShiftWorkCanonicalUrls())
		const candidates = listShiftWorkPagesByReleaseStatus('candidate')
		expect(candidates.length).toBeGreaterThan(0)
		expect(urls.size).toBe(59)
	})

	it('publishes the ownership key file under public/', () => {
		const filePath = path.join(process.cwd(), 'public', INDEXNOW_KEY_FILENAME)
		expect(existsSync(filePath)).toBe(true)
		expect(readFileSync(filePath, 'utf8').trim()).toBe(INDEXNOW_KEY)
	})
})
