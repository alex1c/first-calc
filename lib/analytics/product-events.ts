/**
 * Allowlisted Shift Work product events (Phase 7B).
 *
 * Payloads are enums only. The emitter never throws into product UI.
 * While collection is disabled, events are validated and then dropped
 * before any vendor function runs.
 */

import {
	isSitewideMinimalAnalyticsEnabled,
	SHIFT_WORK_ANALYTICS_ENABLED,
} from '@/lib/analytics/policy'
import { YANDEX_METRIKA_COUNTER_ID } from '@/lib/analytics/yandex-metrika'

export const PRODUCT_EVENT_NAMES = [
	'tool_opened',
	'calculation_completed',
	'calculation_failed',
	'preset_selected',
	'export_completed',
	'export_failed',
	/** Browser print handoff — completion cannot be verified. */
	'export_handoff',
	'share_clicked',
	'share_completed',
	'result_copied',
	'comparison_completed',
	'app_store_link_clicked',
	'share_referral_visit',
] as const

export type ProductEventName = (typeof PRODUCT_EVENT_NAMES)[number]

const LOCALES = ['en', 'pt-BR', 'de', 'ru', 'es', 'tr', 'hi'] as const
const RESULT_KINDS = ['month', 'year', 'date_lookup', 'compare', 'days_off'] as const
const ERROR_CLASSES = ['validation', 'overflow', 'unsupported', 'unknown'] as const
const EXPORT_FORMATS = ['pdf', 'ics', 'csv', 'print'] as const
const SHARE_KINDS = ['public_tool', 'personal_result'] as const
const SHARE_CHANNELS = ['web_share', 'clipboard', 'unknown'] as const
const STORES = ['google_play', 'rustore', 'other'] as const
const PLACEMENTS = ['footer', 'hub', 'tool', 'unknown'] as const
const TOOL_IDS = [
	'calendar',
	'calendar-2027',
	'firefighter-calendar',
	'nurse-calendar',
	'fifo-calendar',
	'days-off-together',
	'pattern',
	'other',
] as const

/**
 * Allowlisted analytics preset ids (catalog form).
 * Engine ids such as 24-on-48-off are normalized before emit.
 */
const PRESET_IDS = [
	'2-on-2-off',
	'3-on-3-off',
	'4-on-4-off',
	'5-on-2-off',
	'7-on-7-off',
	'14-on-14-off',
	'21-on-21-off',
	'28-on-28-off',
	'24-48',
	'48-96',
	'24-72',
] as const

/** Map engine / profession preset ids onto catalog analytics enums. */
const PRESET_ID_ALIASES: Record<string, (typeof PRESET_IDS)[number]> = {
	'24-on-48-off': '24-48',
	'48-on-96-off': '48-96',
	'24-on-72-off': '24-72',
}

/**
 * Normalize a UI/engine preset id to an allowlisted analytics preset_id.
 * Returns null when the value is not in the contract.
 */
export function normalizePresetIdForAnalytics (
	presetId: string,
): string | null {
	const aliased = PRESET_ID_ALIASES[presetId]
	if (aliased) {
		return aliased
	}
	if ((PRESET_IDS as readonly string[]).includes(presetId)) {
		return presetId
	}
	return null
}

/**
 * Referral tokens we are willing to count. Empty until a campaign exists,
 * so unknown query strings are never forwarded.
 */
const REFERRAL_TOKENS = [] as const

const PARAM_ENUMS: Record<string, readonly string[]> = {
	locale: LOCALES,
	tool_id: TOOL_IDS,
	result_kind: RESULT_KINDS,
	error_class: ERROR_CLASSES,
	export_format: EXPORT_FORMATS,
	share_kind: SHARE_KINDS,
	channel: SHARE_CHANNELS,
	store: STORES,
	placement: PLACEMENTS,
	preset_id: PRESET_IDS,
	ref: REFERRAL_TOKENS,
	ok: ['true', 'false'],
}

const EVENT_PARAMS: Record<ProductEventName, readonly string[]> = {
	tool_opened: ['tool_id', 'locale'],
	calculation_completed: ['tool_id', 'result_kind', 'ok'],
	calculation_failed: ['tool_id', 'error_class'],
	preset_selected: ['tool_id', 'preset_id'],
	export_completed: ['tool_id', 'export_format', 'ok'],
	export_failed: ['tool_id', 'export_format', 'error_class'],
	export_handoff: ['tool_id', 'export_format'],
	share_clicked: ['tool_id', 'share_kind'],
	share_completed: ['tool_id', 'share_kind', 'channel'],
	result_copied: ['tool_id'],
	comparison_completed: ['tool_id', 'ok'],
	app_store_link_clicked: ['store', 'locale', 'placement'],
	share_referral_visit: ['ref', 'locale', 'tool_id'],
}

export type ProductEventParams = Record<string, string>

export interface ProductEventDraft {
	name: ProductEventName
	params?: ProductEventParams
	/** Stable key to suppress rerender, hydration, and automatic repeats. */
	dedupeKey?: string
}

export interface AnalyticsTransport {
	reachGoal: (name: string, params: ProductEventParams) => void
}

export type EmitResult =
	| { ok: true; sent: boolean; params: ProductEventParams }
	| { ok: false; reason: 'unknown-event' | 'invalid-params' | 'duplicate' }

const DEDUPE_WINDOW_MS = 1500
const seen = new Map<string, number>()

let testTransport: AnalyticsTransport | null = null

/** Test hook. Production code must not set this. */
export function setProductEventTransportForTests (
	transport: AnalyticsTransport | null,
): void {
	testTransport = transport
}

/** Test hook. */
export function resetProductEventDedupeForTests (): void {
	seen.clear()
}

function isSensitiveValue (value: string): boolean {
	if (value.length > 64) return true
	if (/PRIVACY_MARKER/i.test(value)) return true
	if (/https?:\/\//i.test(value)) return true
	if (/[?&=]/.test(value)) return true
	if (/\d{4}-\d{2}-\d{2}/.test(value)) return true
	if (/[{}[\]]/.test(value)) return true
	return false
}

/**
 * Validate a draft. Unknown keys are dropped. Disallowed values reject
 * the whole event so sensitive strings cannot ride along.
 */
export function sanitizeProductEvent (
	draft: ProductEventDraft,
): { ok: true; params: ProductEventParams } | { ok: false; reason: 'unknown-event' | 'invalid-params' } {
	if (!(PRODUCT_EVENT_NAMES as readonly string[]).includes(draft.name)) {
		return { ok: false, reason: 'unknown-event' }
	}
	const allowed = EVENT_PARAMS[draft.name]
	const source = draft.params ?? {}
	const params: ProductEventParams = {}
	for (const key of allowed) {
		const raw = source[key]
		if (raw == null || raw === '') continue
		if (typeof raw !== 'string') {
			return { ok: false, reason: 'invalid-params' }
		}
		if (isSensitiveValue(raw)) {
			return { ok: false, reason: 'invalid-params' }
		}
		const enums = PARAM_ENUMS[key]
		if (!enums || !enums.includes(raw)) {
			return { ok: false, reason: 'invalid-params' }
		}
		params[key] = raw
	}
	for (const key of Object.keys(source)) {
		if (!allowed.includes(key)) {
			const raw = source[key]
			if (typeof raw === 'string' && isSensitiveValue(raw)) {
				return { ok: false, reason: 'invalid-params' }
			}
		}
	}
	return { ok: true, params }
}

function dedupeKeyFor (draft: ProductEventDraft, params: ProductEventParams): string {
	if (draft.dedupeKey) return `${draft.name}:${draft.dedupeKey}`
	return `${draft.name}:${JSON.stringify(params)}`
}

function defaultTransport (): AnalyticsTransport {
	return {
		reachGoal (name, params) {
			if (typeof window === 'undefined') return
			const ym = (window as { ym?: (...args: unknown[]) => void }).ym
			if (!ym) return
			ym(YANDEX_METRIKA_COUNTER_ID, 'reachGoal', name, params)
		},
	}
}

/**
 * Validate and, only when collection is enabled, forward an allowlisted goal.
 * Failures are returned, never thrown.
 */
export function emitProductEvent (
	draft: ProductEventDraft,
	options?: { forceTransport?: boolean },
): EmitResult {
	try {
		const sanitized = sanitizeProductEvent(draft)
		if (!sanitized.ok) return sanitized
		const key = dedupeKeyFor(draft, sanitized.params)
		const now = Date.now()
		const previous = seen.get(key)
		if (previous != null && now - previous < DEDUPE_WINDOW_MS) {
			return { ok: false, reason: 'duplicate' }
		}
		seen.set(key, now)
		/*
		 * Product events use allowlisted enums only (no schedules / inputs).
		 * Transport runs when Option B or the legacy SW switch is on.
		 */
		const send =
			options?.forceTransport === true ||
			isSitewideMinimalAnalyticsEnabled() ||
			SHIFT_WORK_ANALYTICS_ENABLED
		if (!send) {
			return { ok: true, sent: false, params: sanitized.params }
		}
		const transport = testTransport ?? defaultTransport()
		transport.reachGoal(draft.name, sanitized.params)
		return { ok: true, sent: true, params: sanitized.params }
	} catch {
		return { ok: false, reason: 'invalid-params' }
	}
}

/** Map a public tool path to a closed tool id. Unknown paths become `other`. */
export function toolIdFromSharePath (sharePath: string): (typeof TOOL_IDS)[number] {
	if (sharePath.includes('days-off') || sharePath.includes('gemeinsame') || sharePath.includes('folgas')) {
		return 'days-off-together'
	}
	if (sharePath.includes('firefighter') || sharePath.includes('feuerwehr') || sharePath.includes('bombeiro')) {
		return 'firefighter-calendar'
	}
	if (sharePath.includes('nurse') || sharePath.includes('pflege') || sharePath.includes('enfermagem')) {
		return 'nurse-calendar'
	}
	if (sharePath.includes('fifo')) return 'fifo-calendar'
	if (sharePath.includes('2027')) return 'calendar-2027'
	if (sharePath.includes('/schedules/') || sharePath.includes('/escalas/') || sharePath.includes('/schichtplaene/')) {
		return 'pattern'
	}
	if (sharePath.endsWith('/calendar') || sharePath.endsWith('/calendario') || sharePath.endsWith('/schichtkalender')) {
		return 'calendar'
	}
	return 'other'
}

/**
 * Count a share-referral landing only when `ref` is on the allowlist.
 * The raw query string is never stored or forwarded.
 */
export function emitShareReferralFromSearch (
	search: string,
	locale: string,
	toolId: string,
): EmitResult {
	const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
	const ref = params.get('ref')
	if (!ref) return { ok: false, reason: 'invalid-params' }
	return emitProductEvent({
		name: 'share_referral_visit',
		params: { ref, locale, tool_id: toolId },
		dedupeKey: `ref:${ref}:${toolId}`,
	})
}
