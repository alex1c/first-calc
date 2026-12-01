/**
 * Locale-aware export / share copy interfaces (Phase 6B).
 *
 * Machine-readable ICS timestamps, UID stability, and CSV injection guards
 * stay locale-independent. Only human-facing labels pass through this layer.
 */

import type { Dictionary, RoutingLocale } from '@/lib/i18n'
import { createT } from '@/lib/i18n'
import { unwrapShiftWorkUiDictionary } from './completeness'

export type ShiftWorkExportLegendCopy = {
	occupied: string
	free: string
	carryIn: string
	nominalNote: string
	elapsedNote: string
}

export type ShiftWorkCsvHeaderCopy = {
	date: string
	status: string
	start: string
	end: string
	durationMinutes: string
	notes: string
}

export type ShiftWorkShareCopy = {
	toolName: string
	sourceLabel: string
}

export type ShiftWorkExportCopy = {
	locale: RoutingLocale
	legend: ShiftWorkExportLegendCopy
	csvHeaders: ShiftWorkCsvHeaderCopy
	share: ShiftWorkShareCopy
}

const EN_FALLBACK_LEGEND: ShiftWorkExportLegendCopy = {
	occupied: 'Occupied work day',
	free: 'Fully free day',
	carryIn: 'Overnight carry-in',
	nominalNote:
		'Nominal hours are scheduled length before daylight-saving effects.',
	elapsedNote:
		'Elapsed hours are the actual duration between start and end instants, accounting for DST — not wall-clock duration.',
}

const EN_FALLBACK_CSV: ShiftWorkCsvHeaderCopy = {
	date: 'Date',
	status: 'Status',
	start: 'Start',
	end: 'End',
	durationMinutes: 'Duration (minutes)',
	notes: 'Notes',
}

const EN_FALLBACK_SHARE: ShiftWorkShareCopy = {
	toolName: 'Shift Work Calendar',
	sourceLabel: 'Source',
}

/**
 * Resolve export/share strings from a loaded Shift Work UI dictionary.
 * Missing keys fall back to English literals (visible, never empty).
 */
export function resolveShiftWorkExportCopy (
	locale: RoutingLocale,
	dict: Dictionary = {},
): ShiftWorkExportCopy {
	const ui = unwrapShiftWorkUiDictionary(dict)
	const wrapped = { 'shift-work': { ui } }
	const t = createT(wrapped)

	function pick (key: string, fallback: string): string {
		const value = t(key)
		if (!value || value === key) return fallback
		return value
	}

	return {
		locale,
		legend: {
			// Prefer calendar detail strings so export legend matches prior EN copy.
			occupied: pick(
				'shift-work.ui.calendar.occupied',
				EN_FALLBACK_LEGEND.occupied,
			),
			free: pick(
				'shift-work.ui.calendar.fullyFree',
				EN_FALLBACK_LEGEND.free,
			),
			carryIn: pick(
				'shift-work.ui.calendar.carryIn',
				EN_FALLBACK_LEGEND.carryIn,
			),
			nominalNote: pick(
				'shift-work.ui.stats.nominalHint',
				EN_FALLBACK_LEGEND.nominalNote,
			),
			elapsedNote: pick(
				'shift-work.ui.stats.elapsedHint',
				EN_FALLBACK_LEGEND.elapsedNote,
			),
		},
		csvHeaders: {
			date: pick('shift-work.ui.export.csvDate', EN_FALLBACK_CSV.date),
			status: pick('shift-work.ui.export.csvStatus', EN_FALLBACK_CSV.status),
			start: pick('shift-work.ui.export.csvStart', EN_FALLBACK_CSV.start),
			end: pick('shift-work.ui.export.csvEnd', EN_FALLBACK_CSV.end),
			durationMinutes: pick(
				'shift-work.ui.export.csvDuration',
				EN_FALLBACK_CSV.durationMinutes,
			),
			notes: pick('shift-work.ui.export.csvNotes', EN_FALLBACK_CSV.notes),
		},
		share: {
			toolName: pick(
				'shift-work.ui.calendar.title',
				EN_FALLBACK_SHARE.toolName,
			),
			sourceLabel: pick(
				'shift-work.ui.export.sourceLabel',
				EN_FALLBACK_SHARE.sourceLabel,
			),
		},
	}
}

/**
 * Apply resolved legend copy onto an export model legend field.
 * ICS/CSV machine fields remain unchanged by this helper.
 */
export function applyExportLegendCopy (
	legend: ShiftWorkExportLegendCopy,
): ShiftWorkExportLegendCopy {
	return { ...legend }
}
