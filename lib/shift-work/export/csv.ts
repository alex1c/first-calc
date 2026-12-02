/**
 * CSV export — RFC4180 escaping + spreadsheet formula-injection protection.
 */

import type { WorkInterval } from '@/lib/shift-work/domain'
import type { ShiftWorkExportModel } from './model'

export const CSV_COLUMNS = [
	'assignment_id',
	'assignment_date',
	'start_local_date',
	'start_local_time',
	'end_local_date',
	'end_local_time',
	'start_utc',
	'end_utc',
	'timezone',
	'shift_definition_id',
	'short_name',
	'kind',
	'nominal_duration_minutes',
	'elapsed_duration_minutes',
] as const

/** UTF-8 BOM — documented Phase 5B choice for Excel Unicode friendliness. */
export const CSV_BOM = '\uFEFF'

/**
 * Neutralize spreadsheet formula injection including after leading
 * whitespace / control characters (Architecture §10.3).
 */
export function neutralizeCsvFormulaInjection (raw: string): string {
	let value = raw
	// Strip leading whitespace and C0 controls (except we keep content after).
	while (
		value.length > 0 &&
		(value.charCodeAt(0) <= 0x20 || value.charCodeAt(0) === 0x7f)
	) {
		value = value.slice(1)
	}
	if (value.length === 0) return raw
	const first = value[0]!
	if (
		first === '=' ||
		first === '+' ||
		first === '-' ||
		first === '@' ||
		first === '\t' ||
		first === '\r' ||
		first === '\n'
	) {
		return `'${raw}`
	}
	// Unicode formula-ish markers seen in spreadsheet attacks.
	if (
		first === '\uFF1D' || // fullwidth equals
		first === '\uFEFF'
	) {
		return `'${raw}`
	}
	return raw
}

/** RFC4180 field escaping after injection neutralization. */
export function escapeCsvField (raw: string): string {
	const safe = neutralizeCsvFormulaInjection(String(raw))
	if (/[",\r\n]/.test(safe)) {
		return `"${safe.replace(/"/g, '""')}"`
	}
	return safe
}

function intervalShortName (
	interval: WorkInterval,
	nameById: Record<string, { shortName: string; kind: string }>,
): { shortName: string; kind: string } {
	const found = nameById[interval.shiftDefinitionId]
	return found || { shortName: interval.shiftDefinitionId, kind: 'work' }
}

/**
 * Serialize export intervals to CSV.
 * Uses CRLF line endings; includes UTF-8 BOM.
 */
export function serializeCsv (
	model: ShiftWorkExportModel,
	nameById: Record<string, { shortName: string; kind: string }> = {},
): string {
	const rows: string[] = [CSV_COLUMNS.join(',')]
	for (const interval of model.intervals) {
		const meta = intervalShortName(interval, nameById)
		const values = [
			interval.assignmentId,
			interval.assignmentDate,
			interval.startLocal.date,
			interval.startLocal.time,
			interval.endLocal.date,
			interval.endLocal.time,
			interval.startInstant,
			interval.endInstant,
			model.timezone,
			interval.shiftDefinitionId,
			meta.shortName,
			meta.kind,
			String(interval.nominalDurationMinutes),
			String(interval.elapsedDurationMinutes),
		]
		rows.push(values.map(escapeCsvField).join(','))
	}
	return `${CSV_BOM}${rows.join('\r\n')}\r\n`
}

export function downloadCsvFile (
	csvText: string,
	filename = 'first-calc-shift-work.csv',
): void {
	if (typeof window === 'undefined') return
	const blob = new Blob([csvText], {
		type: 'text/csv;charset=utf-8',
	})
	const url = URL.createObjectURL(blob)
	const a = window.document.createElement('a')
	a.href = url
	a.download = filename
	a.rel = 'noopener'
	window.document.body.appendChild(a)
	a.click()
	a.remove()
	URL.revokeObjectURL(url)
}
