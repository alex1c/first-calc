/**
 * Reproducible FIFO template statistics for SSR tables (Phase 4D).
 */

import {
	computeScheduleStatistics,
	type ScheduleStatistics,
} from '@/lib/shift-work/domain'
import { buildScheduleFromCustomDraft } from '@/lib/shift-work/ui-custom-cycle'
import { PUBLIC_EXAMPLE } from '@/lib/shift-work/seo/public-examples'
import {
	buildFifoTemplateDraft,
	getFifoTemplate,
	type FifoTemplateId,
} from './templates'

export type FifoTemplateYearStats = {
	templateId: FifoTemplateId
	label: string
	siteDays: number
	homeDays: number
	hoursPerSiteDay: number
	catalogMirrored: boolean
	stats: ScheduleStatistics
}

export function buildFifoTemplatePublicSchedule (templateId: FifoTemplateId) {
	const draft = buildFifoTemplateDraft(templateId)
	return buildScheduleFromCustomDraft({
		draft,
		anchorDate: PUBLIC_EXAMPLE.anchorDate,
		timezone: PUBLIC_EXAMPLE.timezone,
		cycleOffset: PUBLIC_EXAMPLE.cycleOffset,
		clock: () => new Date('2026-01-01T00:00:00.000Z'),
	})
}

export function buildFifoTemplateYearStats (
	templateId: FifoTemplateId,
): FifoTemplateYearStats {
	const meta = getFifoTemplate(templateId)
	const schedule = buildFifoTemplatePublicSchedule(templateId)
	const stats = computeScheduleStatistics(schedule, {
		from: PUBLIC_EXAMPLE.reportingFrom,
		to: PUBLIC_EXAMPLE.reportingTo,
		reportingTimezone: schedule.timezone,
	})
	return {
		templateId,
		label: meta.label,
		siteDays: meta.siteDays,
		homeDays: meta.homeDays,
		hoursPerSiteDay: meta.hoursPerSiteDay,
		catalogMirrored: meta.catalogMirrored,
		stats,
	}
}
