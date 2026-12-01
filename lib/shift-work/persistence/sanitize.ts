/**
 * Strip dangerous prototype-pollution keys and enforce nesting / string caps
 * for untrusted backup and storage JSON.
 */

import {
	DANGEROUS_OBJECT_KEYS,
	MAX_BACKUP_NESTING_DEPTH,
	MAX_BACKUP_STRING_LENGTH,
} from './constants'

export type SanitizeResult =
	| { ok: true; value: unknown }
	| { ok: false; errors: string[] }

/**
 * Deep-clone JSON-compatible input while rejecting dangerous keys, oversized
 * strings, and excessive nesting. Arrays and plain objects only.
 */
export function sanitizeJsonValue (
	input: unknown,
	depth = 0,
): SanitizeResult {
	const errors: string[] = []

	function walk (value: unknown, currentDepth: number): unknown {
		if (currentDepth > MAX_BACKUP_NESTING_DEPTH) {
			errors.push(
				`JSON nesting exceeds maximum depth of ${MAX_BACKUP_NESTING_DEPTH}`,
			)
			return null
		}
		if (value === null || typeof value === 'boolean') {
			return value
		}
		if (typeof value === 'number') {
			if (!Number.isFinite(value)) {
				errors.push('Non-finite number rejected')
				return null
			}
			return value
		}
		if (typeof value === 'string') {
			if (value.length > MAX_BACKUP_STRING_LENGTH) {
				errors.push(
					`String exceeds maximum length of ${MAX_BACKUP_STRING_LENGTH}`,
				)
				return value.slice(0, MAX_BACKUP_STRING_LENGTH)
			}
			return value
		}
		if (Array.isArray(value)) {
			return value.map((item) => walk(item, currentDepth + 1))
		}
		if (typeof value === 'object') {
			const proto = Object.getPrototypeOf(value)
			if (proto !== Object.prototype && proto !== null) {
				errors.push('Non-plain object rejected')
				return null
			}
			const out: Record<string, unknown> = Object.create(null)
			for (const key of Object.keys(value as Record<string, unknown>)) {
				if (DANGEROUS_OBJECT_KEYS.has(key)) {
					errors.push(`Dangerous key rejected: ${key}`)
					continue
				}
				out[key] = walk(
					(value as Record<string, unknown>)[key],
					currentDepth + 1,
				)
			}
			// Convert null-prototype object to a plain object for consumers.
			return { ...out }
		}
		errors.push(`Unsupported JSON type: ${typeof value}`)
		return null
	}

	const value = walk(input, depth)
	if (errors.length > 0) {
		return { ok: false, errors }
	}
	return { ok: true, value }
}

/** Measure UTF-8 byte length of a string (for backup size caps). */
export function utf8ByteLength (text: string): number {
	if (typeof TextEncoder !== 'undefined') {
		return new TextEncoder().encode(text).length
	}
	// Fallback for non-browser unit environments.
	return Buffer.from(text, 'utf8').length
}
