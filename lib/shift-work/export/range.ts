/**
 * Export range validation (Architecture §6.8 / FR-EXPORT-05).
 */

import {
	MAX_EXPORT_RANGE_DAYS,
	ShiftWorkDomainError,
	assertPublicCivilDate,
	isValidPublicCivilDate,
} from '@/lib/shift-work/domain'
import {
	monthCivilReportingBounds,
	yearCivilReportingBounds,
} from '@/lib/shift-work/ui-reporting-bounds'

export type ExportPeriodKind = 'month' | 'year'

export type ExportPeriod =
	| { kind: 'month'; year: number; month: number }
	| { kind: 'year'; year: number }

export type PaperSize = 'a4' | 'letter'

export type ExportBounds = {
	from: string
	to: string
	kind: ExportPeriodKind
	year: number
	month?: number
}

/** Inclusive civil-day count for YYYY-MM-DD from/to. */
export function inclusiveCivilDayCount (from: string, to: string): number {
	const a = Date.UTC(
		Number(from.slice(0, 4)),
		Number(from.slice(5, 7)) - 1,
		Number(from.slice(8, 10)),
	)
	const b = Date.UTC(
		Number(to.slice(0, 4)),
		Number(to.slice(5, 7)) - 1,
		Number(to.slice(8, 10)),
	)
	return Math.floor((b - a) / 86_400_000) + 1
}

export function resolveExportBounds (period: ExportPeriod): ExportBounds {
	if (period.kind === 'month') {
		if (
			!Number.isInteger(period.year) ||
			!Number.isInteger(period.month) ||
			period.month < 1 ||
			period.month > 12 ||
			period.year < 1900 ||
			period.year > 2100
		) {
			throw new ShiftWorkDomainError(
				'INVALID_REPORTING_RANGE',
				'Export month is outside the public civil-date range',
			)
		}
		const bounds = monthCivilReportingBounds(period.year, period.month)
		assertExportSpan(bounds.from, bounds.to)
		return {
			...bounds,
			kind: 'month',
			year: period.year,
			month: period.month,
		}
	}
	if (
		!Number.isInteger(period.year) ||
		period.year < 1900 ||
		period.year > 2100
	) {
		throw new ShiftWorkDomainError(
			'INVALID_REPORTING_RANGE',
			'Export year is outside the public civil-date range',
		)
	}
	const bounds = yearCivilReportingBounds(period.year)
	assertExportSpan(bounds.from, bounds.to)
	return { ...bounds, kind: 'year', year: period.year }
}

export function assertExportSpan (from: string, to: string): void {
	if (!isValidPublicCivilDate(from) || !isValidPublicCivilDate(to)) {
		throw new ShiftWorkDomainError(
			'INVALID_REPORTING_RANGE',
			'Export dates must be public civil dates',
		)
	}
	assertPublicCivilDate(from)
	assertPublicCivilDate(to)
	if (from > to) {
		throw new ShiftWorkDomainError(
			'INVALID_REPORTING_RANGE',
			'Export from must be on or before to',
		)
	}
	const days = inclusiveCivilDayCount(from, to)
	if (days > MAX_EXPORT_RANGE_DAYS) {
		throw new ShiftWorkDomainError(
			'INVALID_REPORTING_RANGE',
			`Export range exceeds maximum of ${MAX_EXPORT_RANGE_DAYS} civil days`,
		)
	}
}
