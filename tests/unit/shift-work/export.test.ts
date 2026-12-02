/**
 * Phase 5B export — ICS, CSV, PDF, share helpers.
 */

import { beforeAll, describe, expect, it, vi } from 'vitest'
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
	createScheduleFromPreset,
	createIncrementalIdFactory,
	cancelAssignmentOverride,
	emptyOverrideMap,
} from '@/lib/shift-work/domain'
import {
	buildExportModel,
	buildIcsUid,
	countPdfLinkAnnotations,
	escapeCsvField,
	escapeIcsText,
	foldIcsLine,
	formatIcsUtc,
	generateShiftWorkPdf,
	neutralizeCsvFormulaInjection,
	serializeCsv,
	serializeIcsCalendar,
} from '@/lib/shift-work/export'
import {
	buildPublicToolSourceUrl,
	buildScheduleSharePayload,
} from '@/lib/share'

const fixedClock = () => new Date('2026-06-15T12:00:00.000Z')

beforeAll(() => {
	// PDF generator fetches the self-hosted font; stub it from disk in Node.
	const fontPath = join(
		process.cwd(),
		'public',
		'fonts',
		'NotoSans-Regular.ttf',
	)
	const fontBytes = readFileSync(fontPath)
	vi.stubGlobal(
		'fetch',
		async (input: RequestInfo | URL) => {
			const url = String(input)
			if (url.includes('/fonts/NotoSans-Regular.ttf')) {
				return new Response(fontBytes, {
					status: 200,
					headers: { 'Content-Type': 'font/ttf' },
				})
			}
			return new Response('not found', { status: 404 })
		},
	)
})

function sampleSchedule (idPrefix = 'export') {
	return createScheduleFromPreset({
		presetId: '2-on-2-off',
		anchorDate: '2026-01-01',
		timezone: 'America/New_York',
		cycleOffset: 0,
		idFactory: createIncrementalIdFactory(idPrefix),
		clock: fixedClock,
		name: '2 on / 2 off',
	})
}

describe('Phase 5B export model', () => {
	it('builds month and year models with intervals and stats', () => {
		const schedule = sampleSchedule()
		const month = buildExportModel({
			schedule,
			period: { kind: 'month', year: 2026, month: 3 },
			sharePath: '/shift-work/calendar',
			patternLabel: '2 on / 2 off',
			clock: fixedClock,
		})
		expect(month.bounds.from).toBe('2026-03-01')
		expect(month.bounds.to).toBe('2026-03-31')
		expect(month.monthCells.length).toBeGreaterThan(28)
		expect(month.intervals.length).toBeGreaterThan(0)
		expect(month.sourceUrl).toContain('https://first-calc.com/shift-work/calendar')
		expect(month.sourceUrl).not.toContain('?')

		const year = buildExportModel({
			schedule,
			period: { kind: 'year', year: 2024 },
			sharePath: '/shift-work/calendar',
			clock: fixedClock,
		})
		expect(year.bounds.from).toBe('2024-01-01')
		expect(year.bounds.to).toBe('2024-12-31')
		expect(year.yearMonths).toHaveLength(12)
	})

	it('includes override effects and overnight intervals', () => {
		const schedule = createScheduleFromPreset({
			presetId: '24-on-48-off',
			anchorDate: '2026-03-01',
			timezone: 'America/New_York',
			cycleOffset: 0,
			idFactory: createIncrementalIdFactory('export-night'),
			clock: fixedClock,
			name: '24/48',
		})
		const overrides = emptyOverrideMap()
		overrides['2026-03-05'] = cancelAssignmentOverride('2026-03-05')
		const model = buildExportModel({
			schedule,
			overrides,
			period: { kind: 'month', year: 2026, month: 3 },
			sharePath: '/shift-work/firefighter/calendar',
			clock: fixedClock,
		})
		expect(
			model.intervals.some((item) => item.endLocal.date > item.startLocal.date),
		).toBe(true)
		expect(
			model.intervals.every((item) => item.assignmentDate !== '2026-03-05'),
		).toBe(true)
	})
})

describe('Phase 5B ICS', () => {
	it('emits CRLF, UTC Z, exclusive DTEND, folded lines, and stable UIDs', () => {
		const schedule = sampleSchedule()
		const model = buildExportModel({
			schedule,
			period: { kind: 'month', year: 2026, month: 1 },
			sharePath: '/shift-work/calendar',
			clock: fixedClock,
		})
		const ics = serializeIcsCalendar(model)
		expect(ics.includes('\r\n')).toBe(true)
		expect(ics).toContain('BEGIN:VCALENDAR')
		expect(ics).toMatch(/DTSTART:\d{8}T\d{6}Z/)
		expect(ics).toMatch(/DTEND:\d{8}T\d{6}Z/)
		expect(ics).not.toContain('VALUE=DATE')
		expect(ics).toContain(`URL:${model.sourceUrl}`)
		expect(ics).not.toMatch(/URL:[^\r\n]*\?/)
		const uid = buildIcsUid(schedule.id, model.intervals[0]!.assignmentId)
		expect(uid).toContain('@first-calc.com')
		expect(uid).not.toContain(model.intervals[0]!.shiftDefinitionId)
		expect(escapeIcsText('a;b,c\n')).toBe('a\\;b\\,c\\n')
		expect(formatIcsUtc('2026-01-01T05:00:00.000Z')).toBe('20260101T050000Z')
		const long = `DESCRIPTION:${'ä'.repeat(80)}`
		const folded = foldIcsLine(long)
		expect(folded.includes('\r\n ')).toBe(true)
	})

	it('uses persisted schedule identity for distinct stable ICS UIDs', () => {
		const scheduleA = sampleSchedule('ics-a')
		const scheduleB = sampleSchedule('ics-b')
		const modelA = buildExportModel({
			schedule: { ...scheduleA, id: 'ui_1' },
			period: { kind: 'month', year: 2027, month: 1 },
			sharePath: '/shift-work/calendar',
			clock: fixedClock,
			persistedScheduleId: 'QA5D_PRIVATE_A',
		})
		const modelB = buildExportModel({
			schedule: { ...scheduleB, id: 'ui_1' },
			period: { kind: 'month', year: 2027, month: 1 },
			sharePath: '/shift-work/calendar',
			clock: fixedClock,
			persistedScheduleId: 'QA5D_PRIVATE_B',
		})
		expect(modelA.scheduleId).toBe('QA5D_PRIVATE_A')
		expect(modelB.scheduleId).toBe('QA5D_PRIVATE_B')
		const uidA = buildIcsUid(
			modelA.scheduleId,
			modelA.intervals[0]!.assignmentId,
		)
		const uidB = buildIcsUid(
			modelB.scheduleId,
			modelB.intervals[0]!.assignmentId,
		)
		expect(uidA).not.toBe(uidB)
		expect(uidA.startsWith('QA5D_PRIVATE_A-')).toBe(true)
		const again = buildExportModel({
			schedule: { ...scheduleA, id: 'ui_1' },
			period: { kind: 'month', year: 2027, month: 1 },
			sharePath: '/shift-work/calendar',
			clock: fixedClock,
			persistedScheduleId: 'QA5D_PRIVATE_A',
		})
		expect(
			buildIcsUid(again.scheduleId, again.intervals[0]!.assignmentId),
		).toBe(uidA)
	})
})

describe('Phase 5B CSV', () => {
	it('protects formula injection including leading whitespace/controls', () => {
		expect(neutralizeCsvFormulaInjection('=1+1')).toBe("'=1+1")
		expect(neutralizeCsvFormulaInjection('  =cmd')).toBe("'  =cmd")
		expect(neutralizeCsvFormulaInjection('\t@x')).toBe("'\t@x")
		expect(neutralizeCsvFormulaInjection('+123')).toBe("'+123")
		expect(escapeCsvField('hello, "world"')).toBe('"hello, ""world"""')
		const schedule = sampleSchedule()
		const model = buildExportModel({
			schedule,
			period: { kind: 'month', year: 2026, month: 2 },
			sharePath: '/shift-work/calendar',
			clock: fixedClock,
		})
		const csv = serializeCsv(model)
		expect(csv.startsWith('\uFEFF')).toBe(true)
		expect(csv).toContain('assignment_id,assignment_date')
		expect(csv).toContain('nominal_duration_minutes')
	})
})

describe('Phase 5B PDF', () => {
	it('generates month/year PDFs with clickable source link annotations', async () => {
		const schedule = sampleSchedule()
		const monthModel = buildExportModel({
			schedule,
			period: { kind: 'month', year: 2026, month: 6 },
			sharePath: '/shift-work/calendar',
			paperSize: 'a4',
			patternLabel: '2 on / 2 off',
			clock: fixedClock,
		})
		const monthPdf = await generateShiftWorkPdf(monthModel)
		expect(monthPdf.bytes.byteLength).toBeGreaterThan(1000)
		expect(monthPdf.pageCount).toBe(1)
		expect(monthPdf.hasClickableSourceLink).toBe(true)
		expect(countPdfLinkAnnotations(monthPdf.bytes)).toBeGreaterThan(0)
		const asLatin = Buffer.from(monthPdf.bytes).toString('latin1')
		expect(asLatin).toMatch(/\/Subtype\s*\/Link/)
		expect(asLatin).toMatch(/\/S\s*\/URI/)
		expect(asLatin).toContain('first-calc.com')
		// Production PDFs must not include the Unicode regression probe string.
		expect(asLatin).not.toContain('Unicode check')
		expect(monthModel.legend.elapsedNote).toMatch(/actual duration/i)
		expect(monthModel.legend.elapsedNote).toMatch(/DST/i)

		const yearModel = buildExportModel({
			schedule,
			period: { kind: 'year', year: 2026 },
			sharePath: '/shift-work/calendar',
			paperSize: 'letter',
			clock: fixedClock,
		})
		const yearPdf = await generateShiftWorkPdf(yearModel)
		// Prefer one annual overview page; allow two balanced pages max.
		expect(yearPdf.pageCount).toBeGreaterThanOrEqual(1)
		expect(yearPdf.pageCount).toBeLessThanOrEqual(2)
		expect(countPdfLinkAnnotations(yearPdf.bytes)).toBeGreaterThan(0)

		const outDir = join(process.cwd(), 'qa-artifacts', 'phase-5b')
		mkdirSync(outDir, { recursive: true })
		writeFileSync(join(outDir, 'sample-month.pdf'), monthPdf.bytes)
		writeFileSync(join(outDir, 'sample-year.pdf'), yearPdf.bytes)
		writeFileSync(
			join(outDir, 'sample-month.ics'),
			serializeIcsCalendar(monthModel),
		)
		writeFileSync(join(outDir, 'sample-month.csv'), serializeCsv(monthModel))
	}, 60_000)

	it('embeds Unicode schedule labels without throwing (regression only)', async () => {
		const schedule = sampleSchedule()
		const model = buildExportModel({
			schedule,
			period: { kind: 'month', year: 2026, month: 1 },
			sharePath: '/shift-work/nurse/calendar',
			patternLabel: 'Größe São Paulo Férias',
			clock: fixedClock,
		})
		const pdf = await generateShiftWorkPdf(model)
		expect(pdf.bytes.byteLength).toBeGreaterThan(500)
		const asLatin = Buffer.from(pdf.bytes).toString('latin1')
		expect(asLatin).not.toContain('Unicode check')
	}, 60_000)
})

describe('Phase 5B share helpers', () => {
	it('builds personal preview payloads with public-only source URLs', () => {
		const payload = buildScheduleSharePayload({
			toolName: 'Shift Work Calendar',
			patternLabel: '2 on / 2 off',
			periodLabel: '2026-06',
			timezone: 'UTC',
			occupiedDays: 10,
			freeDays: 20,
			nominalHoursLabel: '120',
			elapsedHoursLabel: '120',
			sourceUrl: buildPublicToolSourceUrl('en', '/shift-work/calendar'),
		})
		expect(payload.containsPersonalData).toBe(true)
		expect(payload.sourceUrl).toBe('https://first-calc.com/shift-work/calendar')
		expect(payload.summaryText).toContain('Occupied work days: 10')
		expect(payload.sourceUrl).not.toContain('anchor')
	})
})
