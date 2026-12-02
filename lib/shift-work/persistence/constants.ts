/**
 * Phase 5A persistence constants (Architecture §9).
 *
 * Storage keys and backup interchange identifiers are distinct so a
 * downloaded backup file can never be mistaken for a raw storage envelope.
 */

/** localStorage key for the versioned workspace envelope. */
export const WORKSPACE_STORAGE_KEY = 'first-calc.shift-work.v1.workspace'

/** localStorage key for lightweight UI preferences. */
export const PREFS_STORAGE_KEY = 'first-calc.shift-work.v1.prefs'

/** Internal storage envelope version (not the public backup format). */
export const STORAGE_ENVELOPE_VERSION = 1

/** Persisted workspace schema version inside the envelope. */
export const WORKSPACE_SCHEMA_VERSION = 1

/** Public JSON backup format id (Architecture §9.4). */
export const BACKUP_FORMAT_ID = 'first-calc.shift-work.backup'

/** Public JSON backup format version. */
export const BACKUP_FORMAT_VERSION = 1

/** Maximum accepted backup JSON size in bytes (1.5 MiB). */
export const MAX_BACKUP_BYTES = Math.floor(1.5 * 1024 * 1024)

/** Maximum string field length in backup / workspace payloads. */
export const MAX_BACKUP_STRING_LENGTH = 2_000

/** Maximum nesting depth for imported backup JSON. */
export const MAX_BACKUP_NESTING_DEPTH = 8

/** Dangerous keys rejected during import sanitization. */
export const DANGEROUS_OBJECT_KEYS = new Set([
	'__proto__',
	'constructor',
	'prototype',
])
