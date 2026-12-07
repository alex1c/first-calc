# Morse domain provenance (Phase W1)

**Source repository:** `alex1c/morseCodeRuStore` (not modified by this port)  
**Branch inspected:** `release/rustore-1.1.0`  
**Immutable source SHA:** `c589522441a8b29bf3732a54c750f34899458d3a`  
**Commit:** `fix(release): keep production signing after expo prebuild` (2026-12-06)

## Reused modules

Copied from `src/domain/morse/` at the SHA above into `lib/morse-code/domain/`:

| Module | Role |
|---|---|
| `types.ts` | Alphabet / symbol types and small pure helpers |
| `elements.ts` | Dot/dash serialization |
| `catalog.ts` | Canonical Latin, Russian, digit, punctuation table |
| `alphabets.ts` | Explicit RU/LATIN lookup maps |
| `normalize.ts` | Case folding without transliteration |
| `codec.ts` | Encode / decode |
| `timing.ts` | PARIS unit timing; W7 adds ARRL effective-WPM redistribution (also verified at `af979f66…`) |
| `timeline.ts` | Tone/silence event list |
| `validation.ts` | Catalog integrity helpers |

## Licensing

The mobile repository `LICENSE` file at this SHA is the Expo template MIT text, not a separate Morse-engine license. The engine is reused as owner-controlled source from the same GitHub owner (`alex1c`). No new third-party dependency or shared npm package was added.

## First Calc deltas

- `limits.ts`: `MORSE_MAX_INPUT_LENGTH = 4000`; encode/decode fail closed when exceeded.
- Public re-exports live at `@/lib/morse-code/domain`.
- Mobile UI, audio, ads, and trainer modules were **not** ported in W1.
- W3 browser audio lives in `lib/morse-code/audio-player.ts` and `wav.ts`. Those adapters consume the ported timeline; they are First Calc web code, not a mobile audio-module port.

## Mapping sources

- International Latin letters, digits, and the catalog punctuation subset: ITU-R M.1677-1.
- Russian 33-letter telegraph set and contested Ё / Ъ / Ь notes: mobile `docs/morse-reference.md` at the same SHA.

## Privacy

All modules are pure TypeScript. They must not send user text over the network, into analytics payloads, URL query/hash, or server handlers.
