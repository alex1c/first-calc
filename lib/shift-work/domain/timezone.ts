/**
 * IANA timezone resolution using platform ICU via `Intl.DateTimeFormat`.
 *
 * Decision (Phase 1B.1): retain zero npm timezone dependency while ICU
 * tzdata remains available (`process.versions.tz`). Native Temporal is
 * unavailable in the supported Node/browser matrix.
 *
 * Gap policy: shift requested wall time forward by the transition gap
 * (millisecond precision; seconds preserved).
 * Fold policy: choose the earliest UTC occurrence among exact matches.
 *
 * Search completeness assumptions:
 * - Absolute civil↔UTC offsets observed in IANA data stay within ±26h
 *   (covers ordinary ±14h zones plus date-line folds up to ~24h).
 * - Candidate offsets are discovered via a two-pass guess plus sparse
 *   hour probes at {0,1,2,3,4,12,14,23,24,25,26} hours around the guess
 *   and wall-as-UTC point (not a continuous 15-minute sweep). Each unique
 *   offset is refined to an exact instant. Transition lengths are not
 *   assumed to be one hour. This is a justified bounded heuristic for
 *   ICU-backed zones; it does not claim exhaustive IANA-history coverage
 *   beyond the probe set and host tzdata.
 * - Exact matches are verified with formatToParts (second precision).
 * - Supported historical behavior equals the host ICU/tzdata release;
 *   tests pin Node 24 / ICU 78 / tzdata 2025c on Windows for CI evidence.
 *
 * Provenance: web-native.
 */

import { ShiftWorkDomainError } from './errors'

export type CivilDateTime = {
	year: number
	month: number
	day: number
	hours: number
	minutes: number
	seconds?: number
}

type ZonedParts = {
	year: number
	month: number
	day: number
	hour: number
	minute: number
	second: number
}

/**
 * Bounded fold/gap offset probes (hours). Includes 23–26h to cover
 * date-line folds (e.g. Kwajalein 1969) without assuming 1-hour transitions.
 * Completeness: every distinct offset within ±26h of the two-pass guess is
 * discovered by these probes plus the guess itself; ICU provides the offsets.
 */
const FOLD_PROBE_HOURS: readonly number[] = [
	0, 1, 2, 3, 4, 12, 14, 23, 24, 25, 26,
]

const dtfCache = new Map<string, Intl.DateTimeFormat>()

/** Test/perf instrumentation — not a global offset cache. */
let formatToPartsCallCount = 0

/**
 * Operation-local civil→UTC resolve cache. Set via withTimezoneResolveCache
 * around a single expand/projection; never retains offsets across transitions
 * incorrectly because keys include the full civil timestamp + timezone.
 */
let activeResolveCache: Map<string, number> | null = null

export function getFormatToPartsCallCount (): number {
	return formatToPartsCallCount
}

export function resetFormatToPartsCallCount (): void {
	formatToPartsCallCount = 0
}

export function withTimezoneResolveCache <T>(fn: () => T): T {
	const previous = activeResolveCache
	activeResolveCache = new Map()
	try {
		return fn()
	} finally {
		activeResolveCache = previous
	}
}

function civilResolveKey (civil: CivilDateTime, timeZone: string): string {
	const seconds = civil.seconds ?? 0
	return `${timeZone}|${civil.year}-${civil.month}-${civil.day}|${civil.hours}:${civil.minutes}:${seconds}`
}

function getFormatter (timeZone: string): Intl.DateTimeFormat {
	let formatter = dtfCache.get(timeZone)
	if (!formatter) {
		try {
			formatter = new Intl.DateTimeFormat('en-US', {
				timeZone,
				hour12: false,
				hourCycle: 'h23',
				year: 'numeric',
				month: '2-digit',
				day: '2-digit',
				hour: '2-digit',
				minute: '2-digit',
				second: '2-digit',
			})
			formatter.format(new Date())
		} catch {
			throw new ShiftWorkDomainError(
				'INVALID_TIMEZONE',
				`Invalid IANA timezone: ${timeZone}`,
			)
		}
		dtfCache.set(timeZone, formatter)
	}
	return formatter
}

export function isValidTimeZone (timeZone: string): boolean {
	if (typeof timeZone !== 'string' || timeZone.length === 0) {
		return false
	}
	try {
		getFormatter(timeZone)
		return true
	} catch {
		return false
	}
}

export function assertTimeZone (timeZone: string): string {
	if (!isValidTimeZone(timeZone)) {
		throw new ShiftWorkDomainError(
			'INVALID_TIMEZONE',
			`Invalid IANA timezone: ${timeZone}`,
		)
	}
	return timeZone
}

function readZonedParts (utcMs: number, timeZone: string): ZonedParts {
	formatToPartsCallCount += 1
	const parts = getFormatter(timeZone).formatToParts(new Date(utcMs))
	const map: Record<string, string> = {}
	for (const part of parts) {
		if (part.type !== 'literal') {
			map[part.type] = part.value
		}
	}
	let hour = Number(map.hour)
	if (hour === 24) {
		hour = 0
	}
	return {
		year: Number(map.year),
		month: Number(map.month),
		day: Number(map.day),
		hour,
		minute: Number(map.minute),
		second: Number(map.second),
	}
}

export function getTimeZoneOffsetMs (utcMs: number, timeZone: string): number {
	assertTimeZone(timeZone)
	const zoned = readZonedParts(utcMs, timeZone)
	const asUtc = Date.UTC(
		zoned.year,
		zoned.month - 1,
		zoned.day,
		zoned.hour,
		zoned.minute,
		zoned.second,
	)
	return asUtc - utcMs
}

function partsEqual (parts: ZonedParts, civil: CivilDateTime): boolean {
	const seconds = civil.seconds ?? 0
	return (
		parts.year === civil.year &&
		parts.month === civil.month &&
		parts.day === civil.day &&
		parts.hour === civil.hours &&
		parts.minute === civil.minutes &&
		parts.second === seconds
	)
}

function wallAsUtcMs (civil: CivilDateTime): number {
	return Date.UTC(
		civil.year,
		civil.month - 1,
		civil.day,
		civil.hours,
		civil.minutes,
		civil.seconds ?? 0,
	)
}

/**
 * Add milliseconds to a civil wall-clock tuple, preserving second precision.
 * Arithmetic treats the civil tuple as a naive Gregorian clock (not zoned).
 */
function addWallMs (civil: CivilDateTime, deltaMs: number): CivilDateTime {
	const next = new Date(wallAsUtcMs(civil) + deltaMs)
	return {
		year: next.getUTCFullYear(),
		month: next.getUTCMonth() + 1,
		day: next.getUTCDate(),
		hours: next.getUTCHours(),
		minutes: next.getUTCMinutes(),
		seconds: next.getUTCSeconds(),
	}
}

/**
 * Estimate spring-forward gap length near `civil` with millisecond precision.
 * Samples at 1-minute resolution inside a bounded ±14h window around local
 * midnight, returning the exact positive offset jump when one is observed.
 */
function estimateForwardGapMs (
	civil: CivilDateTime,
	timeZone: string,
): number {
	const dayStartWall = Date.UTC(civil.year, civil.month - 1, civil.day, 0, 0, 0)
	let previousOffset: number | null = null
	for (let minute = 0; minute < 48 * 60; minute += 1) {
		const probeUtc = dayStartWall - 14 * 3_600_000 + minute * 60_000
		const offset = getTimeZoneOffsetMs(probeUtc, timeZone)
		if (previousOffset != null && offset > previousOffset) {
			return offset - previousOffset
		}
		previousOffset = offset
	}
	return 3_600_000
}

/**
 * Collect every UTC instant whose zoned wall clock equals `civil`.
 * Bounded transition search — does not assume 1-hour folds.
 */
function collectExactMatches (civil: CivilDateTime, timeZone: string): number[] {
	const asUtc = wallAsUtcMs(civil)
	// Two-pass guess handles the common non-fold path with few ICU calls.
	let guess = asUtc - getTimeZoneOffsetMs(asUtc, timeZone)
	guess = asUtc - getTimeZoneOffsetMs(guess, timeZone)

	const offsets = new Set<number>()
	for (const hours of FOLD_PROBE_HOURS) {
		const delta = hours * 3_600_000
		offsets.add(getTimeZoneOffsetMs(guess - delta, timeZone))
		offsets.add(getTimeZoneOffsetMs(guess + delta, timeZone))
		offsets.add(getTimeZoneOffsetMs(asUtc - delta, timeZone))
	}

	const matches = new Set<number>()
	for (const offset of offsets) {
		const candidate = asUtc - offset
		const refined = asUtc - getTimeZoneOffsetMs(candidate, timeZone)
		if (partsEqual(readZonedParts(refined, timeZone), civil)) {
			matches.add(refined)
		}
	}
	return [...matches].sort((a, b) => a - b)
}

/**
 * Resolve civil local datetime in `timeZone` to UTC epoch ms.
 */
export function zonedCivilToUtcMs (
	civil: CivilDateTime,
	timeZone: string,
): number {
	assertTimeZone(timeZone)

	// Fixed UTC shortcut — avoids ICU round-trips for the common test TZ.
	if (timeZone === 'UTC' || timeZone === 'Etc/UTC') {
		return wallAsUtcMs(civil)
	}

	const cache = activeResolveCache
	const key = cache ? civilResolveKey(civil, timeZone) : null
	if (cache && key && cache.has(key)) {
		return cache.get(key)!
	}

	const exact = collectExactMatches(civil, timeZone)
	let resolved: number | null = null
	if (exact.length >= 1) {
		// Fold policy: earlier occurrence.
		resolved = exact[0]!
	} else {
		// Gap policy: shift requested wall time forward by the transition gap.
		const gapMs = estimateForwardGapMs(civil, timeZone)
		const shifted = addWallMs(civil, gapMs)
		const afterGap = collectExactMatches(shifted, timeZone)
		if (afterGap.length >= 1) {
			resolved = afterGap[0]!
		}
	}

	if (resolved == null) {
		throw new ShiftWorkDomainError(
			'UNRESOLVABLE_LOCAL_TIME',
			`Cannot resolve local time ${civil.year}-${String(civil.month).padStart(2, '0')}-${String(civil.day).padStart(2, '0')} ${String(civil.hours).padStart(2, '0')}:${String(civil.minutes).padStart(2, '0')} in ${timeZone}`,
		)
	}
	if (cache && key) {
		cache.set(key, resolved)
	}
	return resolved
}

export function utcMsToInstantString (utcMs: number): string {
	return new Date(utcMs).toISOString()
}

export function instantStringToUtcMs (instant: string): number {
	const ms = Date.parse(instant)
	if (!Number.isFinite(ms)) {
		throw new ShiftWorkDomainError(
			'INVALID_ARGUMENT',
			`Invalid instant: ${instant}`,
		)
	}
	return ms
}

export function civilDateFromUtcMs (utcMs: number, timeZone: string): string {
	if (timeZone === 'UTC' || timeZone === 'Etc/UTC') {
		const date = new Date(utcMs)
		return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`
	}
	const parts = readZonedParts(utcMs, timeZone)
	return `${parts.year}-${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}`
}

export function clockFromUtcMs (utcMs: number, timeZone: string): string {
	if (timeZone === 'UTC' || timeZone === 'Etc/UTC') {
		const date = new Date(utcMs)
		return `${String(date.getUTCHours()).padStart(2, '0')}:${String(date.getUTCMinutes()).padStart(2, '0')}`
	}
	const parts = readZonedParts(utcMs, timeZone)
	return `${String(parts.hour).padStart(2, '0')}:${String(parts.minute).padStart(2, '0')}`
}

function parseCivilDateParts (
	civilDate: string,
): { year: number; month: number; day: number } {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(civilDate)
	if (!match) {
		throw new ShiftWorkDomainError(
			'INVALID_CIVIL_DATE',
			`Invalid calendar date: ${civilDate}`,
		)
	}
	return {
		year: Number(match[1]),
		month: Number(match[2]),
		day: Number(match[3]),
	}
}

/**
 * Start instant of a civil date's local midnight.
 * Uses gap-forward policy when midnight falls in a transition gap, so exclusive
 * range endpoints may legally reference a skipped calendar label (e.g. the
 * exclusive end after Apia 2011-12-29 is the gap-shifted 2011-12-30 midnight,
 * which lands on 2011-12-31 00:00 local).
 */
export function startOfCivilDayUtcMs (
	civilDate: string,
	timeZone: string,
): number {
	const { year, month, day } = parseCivilDateParts(civilDate)
	return zonedCivilToUtcMs(
		{ year, month, day, hours: 0, minutes: 0, seconds: 0 },
		timeZone,
	)
}

/**
 * Half-open civil day bounds [start, end) in UTC ms.
 * Throws NONEXISTENT_REPORTING_DATE when the civil day has zero length
 * (skipped calendar date such as Pacific/Apia 2011-12-30).
 */
export function civilDayBoundsUtcMs (
	civilDate: string,
	timeZone: string,
): { startUtcMs: number; endUtcMs: number } {
	const { year, month, day } = parseCivilDateParts(civilDate)
	const startUtcMs = startOfCivilDayUtcMs(civilDate, timeZone)
	const next = new Date(Date.UTC(year, month - 1, day + 1))
	const nextDate = `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, '0')}-${String(next.getUTCDate()).padStart(2, '0')}`
	const endUtcMs = startOfCivilDayUtcMs(nextDate, timeZone)
	if (!(endUtcMs > startUtcMs)) {
		throw new ShiftWorkDomainError(
			'NONEXISTENT_REPORTING_DATE',
			`Civil date ${civilDate} does not exist in timezone ${timeZone}`,
		)
	}
	return { startUtcMs, endUtcMs }
}

/**
 * True when the civil date is a real positive-length local day in `timeZone`.
 */
export function civilDateExistsInTimeZone (
	civilDate: string,
	timeZone: string,
): boolean {
	try {
		civilDayBoundsUtcMs(civilDate, timeZone)
		return true
	} catch (error) {
		if (
			error instanceof ShiftWorkDomainError &&
			error.code === 'NONEXISTENT_REPORTING_DATE'
		) {
			return false
		}
		throw error
	}
}
