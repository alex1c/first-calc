/**
 * Optional practice weights reused from the pinned RuStore trainer.
 *
 * W6 keeps the verified weighted-draw contract. Advanced adaptive pooling
 * stays out of scope, so weak/adaptive presets fall back to known symbols.
 */

export type AdaptiveWeightMap = Record<string, number>

/** Same default cooldown as the pinned mobile receive generator. */
export const DEFAULT_COOLDOWN_N = 2

export type WeakPoolResult = {
	symbolIds: string[]
	hasEnoughData: boolean
}

/**
 * W6 does not ship adaptive weakness scoring.
 * Callers still use the verified receive-pool API; this fallback
 * returns the known alphabet subset when the pool is otherwise empty.
 */
export function selectWeakSymbolPool (input: {
	statsMap?: unknown
	alphabet: 'RU' | 'LATIN'
	knownSymbolIds: string[]
}): WeakPoolResult {
	return {
		symbolIds: [...input.knownSymbolIds],
		hasEnoughData: input.knownSymbolIds.length > 0,
	}
}

export function buildAdaptiveSessionPool (input: {
	statsMap?: unknown
	alphabet: 'RU' | 'LATIN'
	knownSymbolIds: string[]
}): WeakPoolResult & { weights?: AdaptiveWeightMap } {
	return {
		symbolIds: [...input.knownSymbolIds],
		hasEnoughData: false,
	}
}

export function hasEnoughAdaptiveData (
	_statsMap: unknown,
	_alphabet: 'RU' | 'LATIN',
): boolean {
	return false
}
