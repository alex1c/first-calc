/**
 * Explicit injection boundaries for non-deterministic environment access.
 *
 * Domain calculation code must not call Date.now() or Math.random() directly.
 * Persistence / UI layers supply these factories later.
 *
 * Phase 1B.1: incremental ID factories are instance-local (no shared global
 * counter). Test-only reset helpers are not exported from the domain barrel.
 *
 * Provenance: web-native (Architecture ADR — separate ID/clock from domain).
 */

/** Returns the current instant; inject in tests. */
export type Clock = () => Date

/** Creates opaque string ids; inject a deterministic stub in tests. */
export type IdFactory = () => string

export const systemClock: Clock = () => new Date()

/**
 * Default non-secure id factory for non-crypto contexts.
 * Each factory instance has an independent counter.
 */
export function createIncrementalIdFactory (prefix: string = 'sw'): IdFactory {
	let counter = 0
	return () => {
		counter += 1
		return `${prefix}_${counter}`
	}
}

/**
 * Production-oriented unique id factory using crypto.randomUUID when
 * available, otherwise a time+counter hybrid. Not used inside pure
 * calculation paths — only for schedule identity at creation boundaries.
 */
export function createUniqueIdFactory (prefix: string = 'sw'): IdFactory {
	let counter = 0
	return () => {
		counter += 1
		const cryptoObj =
			typeof globalThis !== 'undefined'
				? (globalThis as { crypto?: { randomUUID?: () => string } }).crypto
				: undefined
		if (cryptoObj && typeof cryptoObj.randomUUID === 'function') {
			return `${prefix}_${cryptoObj.randomUUID()}`
		}
		return `${prefix}_${Date.now().toString(36)}_${counter}`
	}
}
