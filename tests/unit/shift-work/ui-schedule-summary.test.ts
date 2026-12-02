/**
 * Phase 4C.1 — effective schedule summaries and discard-detection helpers.
 */

import { describe, expect, it } from 'vitest'
import { emptyOverrideMap } from '@/lib/shift-work/domain'
import {
	buildNurseTemplateDraft,
	NURSE_DEFAULT_TEMPLATE_ID,
} from '@/lib/shift-work/nurse'
import {
	areCycleDraftsEquivalent,
	isPristineNurseTemplateDraft,
	resolveEffectiveAdvancedScheduleFields,
	scheduleHasDiscardableUserChanges,
	summarizeActiveSchedule,
	summarizeCustomDraftSchedule,
} from '@/lib/shift-work/ui-schedule-summary'
import { buildFifoTemplateDraft } from '@/lib/shift-work/fifo'

describe('summarizeActiveSchedule', () => {
	it('uses preset fields when no custom draft is active', () => {
		const summary = summarizeActiveSchedule({
			draft: null,
			startTime: '07:00',
			durationHours: 12,
			cycleOffset: 0,
			timezone: 'UTC',
		})
		expect(summary.isMixed).toBe(false)
		expect(summary.text).toBe('07:00 · 12h · offset 0 · UTC')
	})

	it('summarizes a uniform nurse night template from the draft, not stale preset fields', () => {
		const draft = buildNurseTemplateDraft('fixed-12h-night-3-3')
		const summary = summarizeActiveSchedule({
			draft,
			startTime: '07:00',
			durationHours: 12,
			cycleOffset: 0,
			timezone: 'UTC',
		})
		expect(summary.isMixed).toBe(false)
		expect(summary.text).toBe('19:00 · 12h · 6-day cycle · offset 0 · UTC')
	})

	it('summarizes mixed rotating day/evening/night without inventing a single start', () => {
		const draft = buildNurseTemplateDraft('rotating-8h-den')
		const summary = summarizeCustomDraftSchedule(draft, {
			cycleOffset: 0,
			timezone: 'UTC',
		})
		expect(summary.isMixed).toBe(true)
		expect(summary.text).toContain('Mixed')
		expect(summary.text).toContain('day/evening/night')
		expect(summary.text).toContain('8h')
		expect(summary.text).toContain('6-day cycle')
		expect(summary.text).not.toMatch(/^07:00 · 12h/)
	})
})

describe('scheduleHasDiscardableUserChanges', () => {
	it('does not treat an untouched planning template as discardable', () => {
		const draft = buildNurseTemplateDraft(NURSE_DEFAULT_TEMPLATE_ID)
		expect(
			scheduleHasDiscardableUserChanges({
				draft,
				activeNurseTemplateId: NURSE_DEFAULT_TEMPLATE_ID,
				overrides: emptyOverrideMap(),
			}),
		).toBe(false)
		expect(
			isPristineNurseTemplateDraft(draft, NURSE_DEFAULT_TEMPLATE_ID),
		).toBe(true)
		expect(
			areCycleDraftsEquivalent(
				draft,
				buildNurseTemplateDraft(NURSE_DEFAULT_TEMPLATE_ID),
			),
		).toBe(true)
	})

	it('flags assignment overrides even on a pristine template', () => {
		const draft = buildNurseTemplateDraft(NURSE_DEFAULT_TEMPLATE_ID)
		const overrides = {
			...emptyOverrideMap(),
			'2027-01-01': {
				assignmentDate: '2027-01-01',
				kind: 'cancel' as const,
			},
		}
		expect(
			scheduleHasDiscardableUserChanges({
				draft,
				activeNurseTemplateId: NURSE_DEFAULT_TEMPLATE_ID,
				overrides,
			}),
		).toBe(true)
	})

	it('flags a manually customized draft without a template id', () => {
		const draft = buildNurseTemplateDraft('rotating-8h-den')
		delete draft.sourceTemplateId
		draft.slots[0] = {
			...draft.slots[0]!,
			startTime: '06:00',
		}
		expect(
			scheduleHasDiscardableUserChanges({
				draft,
				activeNurseTemplateId: null,
				overrides: emptyOverrideMap(),
			}),
		).toBe(true)
		expect(isPristineNurseTemplateDraft(draft, 'rotating-8h-den')).toBe(false)
	})
})

describe('resolveEffectiveAdvancedScheduleFields', () => {
	it('uses preset config when no custom draft is active', () => {
		const fields = resolveEffectiveAdvancedScheduleFields({
			draft: null,
			startTime: '07:00',
			durationHours: 12,
		})
		expect(fields.isMixed).toBe(false)
		expect(fields.displayStart).toBe('07:00')
		expect(fields.displayDuration).toBe('12')
	})

	it('shows draft start/duration instead of stale preset config', () => {
		const draft = buildFifoTemplateDraft('fifo-14-14')
		const fields = resolveEffectiveAdvancedScheduleFields({
			draft,
			startTime: '09:00',
			durationHours: 10,
		})
		expect(fields.isMixed).toBe(false)
		expect(fields.displayStart).toBe('08:00')
		expect(fields.displayDuration).toBe('12')
		expect(fields.startTime).toBe('08:00')
		expect(fields.durationHours).toBe(12)
	})

	it('uses an accurate mixed representation for rotating nurse packs', () => {
		const draft = buildNurseTemplateDraft('rotating-8h-den')
		const fields = resolveEffectiveAdvancedScheduleFields({
			draft,
			startTime: '07:00',
			durationHours: 12,
		})
		expect(fields.isMixed).toBe(true)
		expect(fields.startTime).toBeNull()
		expect(fields.durationHours).toBeNull()
		expect(fields.displayStart).toMatch(/^Mixed \(/)
		expect(fields.displayDuration).toMatch(/^Mixed \(/)
		expect(fields.displayStart).not.toBe('07:00')
		expect(fields.displayDuration).not.toBe('12')
	})
})
