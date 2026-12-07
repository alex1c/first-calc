/**
 * Web input bounds for the Morse domain engine (Phase W1).
 *
 * User text stays in the browser. These limits prevent unbounded
 * encode/decode/timeline work on oversized paste or generated input.
 * They are a First Calc safety delta on top of the mobile engine,
 * which did not enforce a public length cap.
 */

/** Maximum UTF-16 code units accepted by encode/decode/timeline helpers. */
export const MORSE_MAX_INPUT_LENGTH = 4000

/**
 * True when `text` is within the published web input cap.
 * Empty strings are allowed and handled by the codec.
 */
export function isWithinMorseInputLimit (text: string): boolean {
	return typeof text === 'string' && text.length <= MORSE_MAX_INPUT_LENGTH
}
