/**
 * Phase 2A privacy controls for Shift Work UI.
 *
 * Real personal-data interaction stays disabled until runtime privacy
 * verification against Metrika/Ads isolation passes with synthetic markers.
 */

/** Document attribute set by the privacy root layout. */
export const SHIFT_WORK_PRIVACY_SURFACE = 'shift-work'

/**
 * Runtime privacy verification (Playwright + Chromium CDP, 2026-11-27)
 * confirmed Metrika/Ads absence on Shift Work documents and no synthetic
 * marker leakage. Real in-browser schedule interaction is therefore enabled.
 * Persistence / accounts remain out of scope until later phases.
 *
 * Synthetic markers must only be injected by tests — never by product UI.
 */
export const SHIFT_WORK_REAL_DATA_ENABLED = true

/** Synthetic personal-data markers used in privacy network inspections. */
export const PRIVACY_SYNTHETIC_MARKERS = [
	'PRIVACY_MARKER_SHIFT_LABEL_ALPHA',
	'PRIVACY_MARKER_NOTE_BETA',
	'PRIVACY_MARKER_TZ_PROBE',
] as const
