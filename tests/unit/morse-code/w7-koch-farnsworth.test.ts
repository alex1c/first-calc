/**
 * Phase W7 Koch / Farnsworth: PARIS timing, progression, SEO gate.
 */

import { describe, expect, it } from 'vitest'
import { buildSitemapEntries } from '@/app/sitemap'
import {
	createTimingModel,
	createTimingModelFromEffectiveWpm,
	farnsworthMultiplierFromSpeeds,
	PARIS_UNITS,
	unitMsFromWpm,
} from '@/lib/morse-code/domain'
import {
	KOCH_LATIN_ORDER,
	KOCH_PROMOTE_ACCURACY,
	KOCH_RU_ORDER,
	KOCH_SESSION_LENGTH,
	KOCH_START_COUNT,
	kochSymbolPool,
	nextKochProgress,
} from '@/lib/morse-code/koch'
import { generateReceiveQuestions } from '@/lib/morse-code/receive'
import {
	createDefaultStoredProgress,
	readMorseProgress,
	writeMorseProgress,
} from '@/lib/morse-code/learning/progress'
import { prepareMorsePlayback } from '@/lib/morse-code/prepare-playback'
import {
	assertW7MorseIndexNowSet,
	isMorseIndexable,
	listApprovedMorseCanonicalUrls,
	listSitemapEligibleMorsePages,
	listW7MorseCanonicalUrls,
	MORSE_RELEASED_CANONICAL_COUNT,
	requireMorseSeoPage,
} from '@/lib/morse-code/seo'
import { buildMorseMetadataById } from '@/lib/morse-code/seo/metadata'
import { MORSE_UI_LOCALES, morseLocalePath } from '@/lib/morse-code/paths'
import { listApprovedShiftWorkCanonicalUrls } from '@/lib/seo/indexnow'

describe('Morse W7 Farnsworth PARIS timing', () => {
	it('redistributes only spacing units for slower effective WPM', () => {
		const model = createTimingModelFromEffectiveWpm(20, 10)
		const unitMs = unitMsFromWpm(20)
		expect(model.dotMs).toBe(Math.round(unitMs))
		expect(model.dashMs).toBe(Math.round(3 * unitMs))
		expect(model.intraGapMs).toBe(Math.round(unitMs))
		const wordMs = 60_000 / 10
		const remaining = wordMs - PARIS_UNITS.characters * unitMs
		const spacingUnitMs = remaining / PARIS_UNITS.spacing
		expect(model.letterGapMs).toBe(Math.round(3 * spacingUnitMs))
		expect(model.wordGapMs).toBe(Math.round(7 * spacingUnitMs))
		expect(model.letterGapMs).toBeGreaterThan(3 * unitMs)
	})

	it('does not use the simplified gap multiplier for effectiveWpm models', () => {
		const paris = createTimingModel({
			characterWpm: 18,
			effectiveWpm: 12,
		})
		const legacy = farnsworthMultiplierFromSpeeds(18, 12)
		expect(paris.farnsworthMultiplier).not.toBeCloseTo(legacy, 5)
		expect(paris.effectiveWpm).toBe(12)
	})

	it('keeps equal speeds at standard International gaps', () => {
		const model = createTimingModelFromEffectiveWpm(15, 15)
		expect(model.farnsworthMultiplier).toBeCloseTo(1, 5)
		expect(model.letterGapMs).toBe(Math.round(3 * unitMsFromWpm(15)))
	})

	it('prepareMorsePlayback applies effective WPM to the timeline', () => {
		const standard = prepareMorsePlayback(
			{ kind: 'text', value: 'ET', alphabet: 'LATIN' },
			{ characterWpm: 20, effectiveWpm: 20 },
		)
		const farnsworth = prepareMorsePlayback(
			{ kind: 'text', value: 'ET', alphabet: 'LATIN' },
			{ characterWpm: 20, effectiveWpm: 10 },
		)
		expect(standard.ok && farnsworth.ok).toBe(true)
		if (!standard.ok || !farnsworth.ok) return
		const stdGap = standard.timeline.events.find(
			(event) => event.type === 'silence' && event.reason === 'letter',
		)
		const farGap = farnsworth.timeline.events.find(
			(event) => event.type === 'silence' && event.reason === 'letter',
		)
		expect(farGap?.durationMs).toBeGreaterThan(stdGap?.durationMs ?? 0)
		expect(
			farnsworth.timeline.events.find(
				(event) => event.type === 'tone' && event.element === 'dot',
			)?.durationMs,
		).toBe(60)
	})
})

describe('Morse W7 Koch progression', () => {
	it('starts at two characters and promotes only at 90% on a full session', () => {
		expect(KOCH_START_COUNT).toBe(2)
		expect(KOCH_SESSION_LENGTH).toBe(20)
		expect(KOCH_PROMOTE_ACCURACY).toBe(90)
		expect(kochSymbolPool('LATIN', 2)).toEqual(
			KOCH_LATIN_ORDER.slice(0, 2),
		)
		expect(KOCH_RU_ORDER.length).toBeGreaterThan(KOCH_LATIN_ORDER.length)

		const blocked = nextKochProgress({
			alphabet: 'LATIN',
			unlockedCount: 2,
			accuracyPercent: 100,
			sessionComplete: false,
			finiteSession: true,
		})
		expect(blocked.promoted).toBe(false)

		const promoted = nextKochProgress({
			alphabet: 'LATIN',
			unlockedCount: 2,
			accuracyPercent: 90,
			sessionComplete: true,
			finiteSession: true,
		})
		expect(promoted).toEqual({
			unlockedCount: 3,
			promoted: true,
			completed: false,
		})
	})

	it('keeps shared digits and punctuation inside Koch receive pools', () => {
		const pool = ['latin-k', 'latin-m', 'punct-period', 'digit-0']
		const questions = generateReceiveQuestions({
			alphabet: 'LATIN',
			symbolPool: pool,
			sessionLength: 20,
			seed: 11,
		})
		expect(questions).toHaveLength(20)
		const asked = new Set(questions.map((item) => item.symbolId))
		expect(asked.has('digit-0') || asked.has('punct-period')).toBe(true)
		for (const question of questions) {
			expect(pool).toContain(question.symbolId)
			expect(question.optionSymbolIds).toContain(question.symbolId)
		}
	})

	it('includes Russian Я at the end of the Koch order', () => {
		expect(KOCH_RU_ORDER.at(-1)).toBe('ru-ya')
		expect(kochSymbolPool('RU', KOCH_RU_ORDER.length)).toContain('ru-ya')
	})

	it('persists Koch and Farnsworth fields in local progress', () => {
		const storage = new Map<string, string>()
		const adapter = {
			getItem: (key: string) => storage.get(key) ?? null,
			setItem: (key: string, value: string) => {
				storage.set(key, value)
			},
		}
		const progress = createDefaultStoredProgress()
		progress.koch.LATIN.unlockedCount = 4
		progress.farnsworthSettings.effectiveWpm = 10
		expect(writeMorseProgress(progress, adapter)).toBe(true)
		const loaded = readMorseProgress(adapter)
		expect(loaded.koch.LATIN.unlockedCount).toBe(4)
		expect(loaded.farnsworthSettings.effectiveWpm).toBe(10)
		expect(loaded.koch.RU.unlockedCount).toBe(KOCH_START_COUNT)
	})
})

describe('Morse W7 SEO gate', () => {
	it('indexes Koch and Farnsworth in the 80-URL Morse sitemap', async () => {
		const koch = requireMorseSeoPage('MC-KOCH')
		const farn = requireMorseSeoPage('MC-FARN')
		expect(koch.releaseStatus).toBe('release-approved')
		expect(farn.releaseStatus).toBe('release-approved')
		expect(isMorseIndexable(koch)).toBe(true)
		expect(isMorseIndexable(farn)).toBe(true)
		expect(listSitemapEligibleMorsePages()).toHaveLength(8)

		const kochMeta = buildMorseMetadataById('en', 'MC-KOCH')
		expect(kochMeta.robots).toEqual({ index: true, follow: true })
		expect(kochMeta.alternates?.canonical).toBe(
			'https://first-calc.com/morse-code/koch-trainer',
		)
		expect(Object.keys(kochMeta.alternates?.languages ?? {})).toHaveLength(
			11,
		)

		const farnMeta = buildMorseMetadataById('ru', 'MC-FARN')
		expect(farnMeta.robots).toEqual({ index: true, follow: true })
		expect(farnMeta.alternates?.canonical).toBe(
			'https://first-calc.com/ru/morse-code/farnsworth-trainer',
		)

		const approved = listApprovedMorseCanonicalUrls()
		expect(approved).toHaveLength(MORSE_RELEASED_CANONICAL_COUNT)
		expect(approved.some((url) => url.includes('/koch-trainer'))).toBe(true)
		expect(
			approved.some((url) => url.includes('/farnsworth-trainer')),
		).toBe(true)

		const sitemap = await buildSitemapEntries()
		const morseUrls = sitemap
			.map((entry) => entry.url)
			.filter((url) => url.includes('/morse-code'))
		expect(morseUrls).toHaveLength(80)
		expect(morseUrls.some((url) => url.includes('/koch-trainer'))).toBe(true)
		expect(
			morseUrls.some((url) => url.includes('/farnsworth-trainer')),
		).toBe(true)

		const shiftWork = listApprovedShiftWorkCanonicalUrls()
		expect(shiftWork).toHaveLength(59)

		const newUrls = listW7MorseCanonicalUrls()
		assertW7MorseIndexNowSet(newUrls)
		expect(newUrls).toHaveLength(20)

		for (const locale of MORSE_UI_LOCALES) {
			expect(morseLocalePath(locale, 'kochTrainer')).toMatch(
				/koch-trainer$/,
			)
			expect(morseLocalePath(locale, 'farnsworthTrainer')).toMatch(
				/farnsworth-trainer$/,
			)
		}
	})
})
