/**
 * RFC 5545 ICS export — UTC Z timestamps, exclusive DTEND, octet folding.
 */

import type { WorkInterval } from '@/lib/shift-work/domain'
import type { ShiftWorkExportModel } from './model'

/** UTF-8 byte length (Node Buffer or TextEncoder). */
function utf8Bytes (text: string): Uint8Array {
	if (typeof TextEncoder !== 'undefined') {
		return new TextEncoder().encode(text)
	}
	return Uint8Array.from(Buffer.from(text, 'utf8'))
}

/**
 * Fold a content line at 75 octets per RFC 5545 §3.1.
 * Continuation lines begin with a single space.
 */
export function foldIcsLine (line: string): string {
	const bytes = utf8Bytes(line)
	if (bytes.length <= 75) return line
	const chunks: string[] = []
	let offset = 0
	let first = true
	while (offset < bytes.length) {
		const limit = first ? 75 : 74 // continuation has leading space
		let end = Math.min(offset + limit, bytes.length)
		// Do not split a multi-byte UTF-8 sequence.
		while (end > offset && (bytes[end]! & 0xc0) === 0x80) {
			end -= 1
		}
		if (end === offset) {
			// Safety: advance at least one code unit if misaligned.
			end = Math.min(offset + 1, bytes.length)
		}
		const slice = bytes.slice(offset, end)
		const part =
			typeof TextDecoder !== 'undefined'
				? new TextDecoder('utf-8').decode(slice)
				: Buffer.from(slice).toString('utf8')
		chunks.push(first ? part : ` ${part}`)
		first = false
		offset = end
	}
	return chunks.join('\r\n')
}

/** Escape TEXT values per RFC 5545 §3.3.11. */
export function escapeIcsText (value: string): string {
	return value
		.replace(/\\/g, '\\\\')
		.replace(/;/g, '\\;')
		.replace(/,/g, '\\,')
		.replace(/\r\n/g, '\\n')
		.replace(/\n/g, '\\n')
		.replace(/\r/g, '\\n')
}

/** Format an ISO instant as UTC basic DATETIME with Z. */
export function formatIcsUtc (isoInstant: string): string {
	const d = new Date(isoInstant)
	if (Number.isNaN(d.getTime())) {
		throw new Error(`Invalid instant for ICS: ${isoInstant}`)
	}
	const y = d.getUTCFullYear().toString().padStart(4, '0')
	const m = (d.getUTCMonth() + 1).toString().padStart(2, '0')
	const day = d.getUTCDate().toString().padStart(2, '0')
	const hh = d.getUTCHours().toString().padStart(2, '0')
	const mm = d.getUTCMinutes().toString().padStart(2, '0')
	const ss = d.getUTCSeconds().toString().padStart(2, '0')
	return `${y}${m}${day}T${hh}${mm}${ss}Z`
}

/**
 * Stable UID from scheduleId + assignmentId (assignment-date based).
 * Does not embed mutable shiftDefinitionId.
 */
export function buildIcsUid (
	scheduleId: string,
	assignmentId: string,
): string {
	const safe = `${scheduleId}-${assignmentId}`
		.replace(/[^A-Za-z0-9_-]/g, '-')
		.slice(0, 180)
	return `${safe}@first-calc.com`
}

function eventSummary (interval: WorkInterval): string {
	return `Shift ${interval.startLocal.time}–${interval.endLocal.time}`
}

/**
 * Serialize work intervals that overlap the export model range.
 * Off-day events are never emitted.
 */
export function serializeIcsCalendar (model: ShiftWorkExportModel): string {
	const lines: string[] = [
		'BEGIN:VCALENDAR',
		'VERSION:2.0',
		'PRODID:-//First Calc//Shift Work Tools//EN',
		'CALSCALE:GREGORIAN',
		'METHOD:PUBLISH',
		`X-WR-CALNAME:${escapeIcsText(model.scheduleName)}`,
		`X-WR-TIMEZONE:${escapeIcsText(model.timezone)}`,
	]

	const stamp = formatIcsUtc(model.generatedAt)
	for (const interval of model.intervals) {
		const uid = buildIcsUid(model.scheduleId, interval.assignmentId)
		const summary = escapeIcsText(eventSummary(interval))
		const description = escapeIcsText(
			`Assignment ${interval.assignmentDate} · shift ${interval.shiftDefinitionId} · timezone ${model.timezone}. File import is not continuous calendar synchronization.`,
		)
		lines.push('BEGIN:VEVENT')
		lines.push(`UID:${uid}`)
		lines.push(`DTSTAMP:${stamp}`)
		lines.push(`DTSTART:${formatIcsUtc(interval.startInstant)}`)
		// Exclusive DTEND matches half-open real intervals.
		lines.push(`DTEND:${formatIcsUtc(interval.endInstant)}`)
		lines.push(`SUMMARY:${summary}`)
		lines.push(`DESCRIPTION:${description}`)
		// Public canonical tool URL only — never personal schedule parameters.
		lines.push(`URL:${model.sourceUrl}`)
		lines.push('END:VEVENT')
	}

	lines.push('END:VCALENDAR')
	return `${lines.map(foldIcsLine).join('\r\n')}\r\n`
}

export function downloadIcsFile (
	icsText: string,
	filename = 'first-calc-shift-work.ics',
): void {
	if (typeof window === 'undefined') return
	const blob = new Blob([icsText], {
		type: 'text/calendar;charset=utf-8',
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
