/**
 * Reproducible nurse template statistics for SSR tables (Phase 4C).
 *
 * Uses the shared PUBLIC_EXAMPLE year bounds. Figures are planning examples
 * only — not employer roster totals.
 */

import {
	computeScheduleStatistics,
	type ScheduleStatistics,
} from '@/lib/shift-work/domain'
import { buildScheduleFromCustomDraft } from '@/lib/shift-work/ui-custom-cycle'
import { PUBLIC_EXAMPLE } from '@/lib/shift-work/seo/public-examples'
import {
	buildNurseTemplateDraft,
	getNurseTemplate,
	type NurseTemplateId,
} from './templates'

export type NurseTemplateYearStats = {
	templateId: NurseTemplateId
	label: string
	includesOvernight: boolean
	hoursPerShift: 8 | 12
	rotation: 'fixed' | 'rotating'
	stats: ScheduleStatistics
}

/**
 * Build a fixed public-example schedule for one nurse template.
 * Clock is frozen so SSR HTML stays stable across builds.
 */
export function buildNurseTemplatePublicSchedule (templateId: NurseTemplateId) {
	const draft = buildNurseTemplateDraft(templateId)
	return buildScheduleFromCustomDraft({
		draft,
		anchorDate: PUBLIC_EXAMPLE.anchorDate,
		timezone: PUBLIC_EXAMPLE.timezone,
		cycleOffset: PUBLIC_EXAMPLE.cycleOffset,
		clock: () => new Date('2026-01-01T00:00:00.000Z'),
	})
}

/** Year statistics for the shared 2027 UTC public example. */
export function buildNurseTemplateYearStats (
	templateId: NurseTemplateId,
): NurseTemplateYearStats {
	const meta = getNurseTemplate(templateId)
	const schedule = buildNurseTemplatePublicSchedule(templateId)
	const stats = computeScheduleStatistics(schedule, {
		from: PUBLIC_EXAMPLE.reportingFrom,
		to: PUBLIC_EXAMPLE.reportingTo,
		reportingTimezone: schedule.timezone,
	})
	return {
		templateId,
		label: meta.label,
		includesOvernight: meta.includesOvernight,
		hoursPerShift: meta.hoursPerShift,
		rotation: meta.rotation,
		stats,
	}
}
