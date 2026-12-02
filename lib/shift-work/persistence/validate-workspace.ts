/**
 * Validate a PersistedWorkspace shape and effective schedule semantics.
 *
 * Shape checks stay here; building a WorkSchedule reuses UI→domain helpers
 * so persistence never duplicates formula logic.
 */

import {
	assertOverrideMap,
	assertScheduleOverridesValid,
	isValidPublicCivilDate,
	MAX_CYCLE_LENGTH,
	MAX_NOMINAL_DURATION_MINUTES,
	MIN_CYCLE_LENGTH,
	ShiftWorkDomainError,
	type AssignmentOverrideMap,
	type WorkSchedule,
} from '@/lib/shift-work/domain'
import {
	buildScheduleFromCustomDraft,
	type CustomCycleDraft,
	type CycleSlotDraft,
} from '@/lib/shift-work/ui-custom-cycle'
import {
	buildScheduleFromUiConfig,
	type ShiftCalendarConfig,
} from '@/lib/shift-work/ui-schedule-config'
import { WORKSPACE_SCHEMA_VERSION } from './constants'
import type { PersistedPreferences, PersistedWorkspace } from './types'

const SLOT_KINDS = new Set([
	'off',
	'day',
	'evening',
	'night',
	'work',
	'custom',
])

const fixedClock = () => new Date('2026-06-15T12:00:00.000Z')

function isPlainObject (value: unknown): value is Record<string, unknown> {
	return (
		typeof value === 'object' &&
		value !== null &&
		!Array.isArray(value)
	)
}

function assertString (
	value: unknown,
	field: string,
	errors: string[],
	maxLen = 2000,
): string | null {
	if (typeof value !== 'string' || value.length === 0) {
		errors.push(`${field} must be a non-empty string`)
		return null
	}
	if (value.length > maxLen) {
		errors.push(`${field} exceeds maximum length`)
		return null
	}
	return value
}

function assertFiniteNumber (
	value: unknown,
	field: string,
	errors: string[],
): number | null {
	if (typeof value !== 'number' || !Number.isFinite(value)) {
		errors.push(`${field} must be a finite number`)
		return null
	}
	return value
}

function validateConfig (
	raw: unknown,
	errors: string[],
): ShiftCalendarConfig | null {
	if (!isPlainObject(raw)) {
		errors.push('config must be an object')
		return null
	}
	const presetId = assertString(raw.presetId, 'config.presetId', errors, 200)
	const anchorDate = assertString(raw.anchorDate, 'config.anchorDate', errors, 32)
	const startTime = assertString(raw.startTime, 'config.startTime', errors, 16)
	const timezone = assertString(raw.timezone, 'config.timezone', errors, 120)
	const cycleOffset = assertFiniteNumber(
		raw.cycleOffset,
		'config.cycleOffset',
		errors,
	)
	const durationHours = assertFiniteNumber(
		raw.durationHours,
		'config.durationHours',
		errors,
	)
	if (
		!presetId ||
		!anchorDate ||
		!startTime ||
		!timezone ||
		cycleOffset === null ||
		durationHours === null
	) {
		return null
	}
	if (!isValidPublicCivilDate(anchorDate)) {
		errors.push('config.anchorDate is outside the public civil-date range')
	}
	if (!Number.isInteger(cycleOffset) || cycleOffset < 0) {
		errors.push('config.cycleOffset must be a non-negative integer')
	}
	if (durationHours <= 0 || durationHours * 60 > MAX_NOMINAL_DURATION_MINUTES) {
		errors.push('config.durationHours is outside the allowed duration range')
	}
	if (!/^\d{2}:\d{2}$/.test(startTime)) {
		errors.push('config.startTime must be HH:mm')
	}
	if (errors.length > 0) return null
	return {
		presetId,
		anchorDate,
		cycleOffset,
		startTime,
		durationHours,
		timezone,
	}
}

function validateSlot (
	raw: unknown,
	index: number,
	errors: string[],
): CycleSlotDraft | null {
	if (!isPlainObject(raw)) {
		errors.push(`customDraft.slots[${index}] must be an object`)
		return null
	}
	const uiId = assertString(raw.uiId, `slots[${index}].uiId`, errors, 64)
	const kind = assertString(raw.kind, `slots[${index}].kind`, errors, 32)
	const shortName = assertString(
		raw.shortName,
		`slots[${index}].shortName`,
		errors,
		64,
	)
	const name = assertString(raw.name, `slots[${index}].name`, errors, 120)
	const startTime = assertString(
		raw.startTime,
		`slots[${index}].startTime`,
		errors,
		16,
	)
	const colorToken = assertString(
		raw.colorToken,
		`slots[${index}].colorToken`,
		errors,
		64,
	)
	const durationHours = assertFiniteNumber(
		raw.durationHours,
		`slots[${index}].durationHours`,
		errors,
	)
	const breakMinutes = assertFiniteNumber(
		raw.breakMinutes,
		`slots[${index}].breakMinutes`,
		errors,
	)
	if (
		!uiId ||
		!kind ||
		!shortName ||
		!name ||
		!startTime ||
		!colorToken ||
		durationHours === null ||
		breakMinutes === null
	) {
		return null
	}
	if (!SLOT_KINDS.has(kind)) {
		errors.push(`slots[${index}].kind is unsupported`)
		return null
	}
	if (kind !== 'off') {
		if (durationHours <= 0 || durationHours * 60 > MAX_NOMINAL_DURATION_MINUTES) {
			errors.push(`slots[${index}].durationHours is out of range`)
		}
	}
	if (!Number.isInteger(breakMinutes) || breakMinutes < 0) {
		errors.push(`slots[${index}].breakMinutes must be a non-negative integer`)
	}
	if (errors.some((e) => e.includes(`slots[${index}]`))) return null
	return {
		uiId,
		kind: kind as CycleSlotDraft['kind'],
		shortName,
		name,
		startTime,
		durationHours,
		breakMinutes,
		colorToken,
	}
}

function validateCustomDraft (
	raw: unknown,
	errors: string[],
): CustomCycleDraft | null {
	if (raw === null) return null
	if (!isPlainObject(raw)) {
		errors.push('customDraft must be an object or null')
		return null
	}
	if (!Array.isArray(raw.slots)) {
		errors.push('customDraft.slots must be an array')
		return null
	}
	if (
		raw.slots.length < MIN_CYCLE_LENGTH ||
		raw.slots.length > MAX_CYCLE_LENGTH
	) {
		errors.push(
			`customDraft.slots length must be ${MIN_CYCLE_LENGTH}…${MAX_CYCLE_LENGTH}`,
		)
		return null
	}
	const slots: CycleSlotDraft[] = []
	for (let i = 0; i < raw.slots.length; i += 1) {
		const slot = validateSlot(raw.slots[i], i, errors)
		if (!slot) return null
		slots.push(slot)
	}
	const draft: CustomCycleDraft = { slots }
	if (raw.basedOnPresetId !== undefined) {
		const based = assertString(
			raw.basedOnPresetId,
			'customDraft.basedOnPresetId',
			errors,
			200,
		)
		if (based) draft.basedOnPresetId = based
	}
	if (raw.sourceTemplateId !== undefined) {
		const source = assertString(
			raw.sourceTemplateId,
			'customDraft.sourceTemplateId',
			errors,
			200,
		)
		if (source) draft.sourceTemplateId = source
	}
	return draft
}

function validatePreferences (
	raw: unknown,
	errors: string[],
): PersistedPreferences {
	if (raw === undefined || raw === null) return {}
	if (!isPlainObject(raw)) {
		errors.push('preferences must be an object')
		return {}
	}
	const prefs: PersistedPreferences = {}
	if (raw.view !== undefined) {
		if (raw.view !== 'month' && raw.view !== 'year') {
			errors.push('preferences.view must be month or year')
		} else {
			prefs.view = raw.view
		}
	}
	if (raw.year !== undefined) {
		const year = assertFiniteNumber(raw.year, 'preferences.year', errors)
		if (year !== null && Number.isInteger(year) && year >= 1900 && year <= 2100) {
			prefs.year = year
		} else if (year !== null) {
			errors.push('preferences.year is out of public range')
		}
	}
	if (raw.month !== undefined) {
		const month = assertFiniteNumber(raw.month, 'preferences.month', errors)
		if (month !== null && Number.isInteger(month) && month >= 1 && month <= 12) {
			prefs.month = month
		} else if (month !== null) {
			errors.push('preferences.month must be 1…12')
		}
	}
	// Week-start preference is optional and locale-independent (Phase 6B).
	if (raw.weekStart !== undefined) {
		if (raw.weekStart !== 0 && raw.weekStart !== 1) {
			errors.push('preferences.weekStart must be 0 or 1')
		} else {
			prefs.weekStart = raw.weekStart
		}
	}
	if (raw.weekStartSource !== undefined) {
		if (
			raw.weekStartSource !== 'explicit' &&
			raw.weekStartSource !== 'locale-default'
		) {
			errors.push(
				'preferences.weekStartSource must be explicit or locale-default',
			)
		} else {
			prefs.weekStartSource = raw.weekStartSource
		}
	}
	return prefs
}

/**
 * Parse and validate an unknown value into a PersistedWorkspace.
 * Also builds the effective schedule through existing domain helpers.
 */
export function parsePersistedWorkspace (
	raw: unknown,
): { ok: true; workspace: PersistedWorkspace } | { ok: false; errors: string[] } {
	const errors: string[] = []
	if (!isPlainObject(raw)) {
		return { ok: false, errors: ['workspace must be an object'] }
	}
	if (raw.schemaVersion !== WORKSPACE_SCHEMA_VERSION) {
		return {
			ok: false,
			errors: [
				`Unsupported workspace schemaVersion: ${String(raw.schemaVersion)}`,
			],
		}
	}
	const scheduleId = assertString(raw.scheduleId, 'scheduleId', errors, 200)
	const config = validateConfig(raw.config, errors)
	const customDraft = validateCustomDraft(raw.customDraft, errors)
	const preferences = validatePreferences(raw.preferences, errors)

	let nurseTemplateId: string | null = null
	if (raw.nurseTemplateId !== null && raw.nurseTemplateId !== undefined) {
		nurseTemplateId = assertString(
			raw.nurseTemplateId,
			'nurseTemplateId',
			errors,
			200,
		)
	}
	let fifoTemplateId: string | null = null
	if (raw.fifoTemplateId !== null && raw.fifoTemplateId !== undefined) {
		fifoTemplateId = assertString(
			raw.fifoTemplateId,
			'fifoTemplateId',
			errors,
			200,
		)
	}

	/*
	 * Overrides must be a plain object when present. Never silently coerce a
	 * malformed container (string/array/null) into {} — that masked invalid
	 * backups during Phase 5D (wrong-shape reproduction).
	 */
	let overrides: AssignmentOverrideMap | null = null
	if (!('overrides' in raw) || raw.overrides === undefined) {
		overrides = {}
	} else if (!isPlainObject(raw.overrides)) {
		errors.push(
			'overrides must be a plain object map of assignment-date overrides',
		)
	} else {
		try {
			overrides = assertOverrideMap(raw.overrides as never)
		} catch (err) {
			errors.push(
				err instanceof ShiftWorkDomainError
					? err.message
					: 'overrides failed validation',
			)
		}
	}

	if (!scheduleId || !config || errors.length > 0 || overrides === null) {
		return { ok: false, errors }
	}

	// Effective schedule + overrides — reject anything that cannot expand safely.
	let built: WorkSchedule
	try {
		if (customDraft) {
			built = buildScheduleFromCustomDraft({
				draft: customDraft,
				anchorDate: config.anchorDate,
				timezone: config.timezone,
				cycleOffset: config.cycleOffset,
				clock: fixedClock,
			})
		} else {
			built = buildScheduleFromUiConfig(config, fixedClock)
		}
	} catch (err) {
		errors.push(
			err instanceof ShiftWorkDomainError
				? `schedule semantics: ${err.message}`
				: 'schedule semantics: invalid configuration',
		)
		return { ok: false, errors }
	}

	try {
		// Validates unknown shift refs, overlap/conflict, replacement/cancel
		// semantics, and approved domain limits against the effective schedule.
		assertScheduleOverridesValid(built, overrides)
	} catch (err) {
		errors.push(
			err instanceof ShiftWorkDomainError
				? `override semantics: ${err.message}`
				: 'override semantics: invalid effective schedule',
		)
		return { ok: false, errors }
	}

	const workspace: PersistedWorkspace = {
		schemaVersion: 1,
		scheduleId,
		config,
		customDraft,
		nurseTemplateId,
		fifoTemplateId,
		overrides,
		preferences,
	}
	return { ok: true, workspace }
}

/** Clone a workspace into a plain JSON-safe object. */
export function cloneWorkspace (
	workspace: PersistedWorkspace,
): PersistedWorkspace {
	return JSON.parse(JSON.stringify(workspace)) as PersistedWorkspace
}
