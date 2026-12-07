# Morse Code Tools — Architecture

**Phase:** W6 Trainer + Practice  
**Source pin:** `alex1c/morseCodeRuStore` `release/rustore-1.1.0` @ `c589522441a8b29bf3732a54c750f34899458d3a`

---

## Reserved public paths (implemented for EN/RU in W2–W3)

| Page | English (unprefixed) | Other locales |
|---|---|---|
| Hub | `/morse-code` | `/{locale}/morse-code` |
| Translator | `/morse-code/translator` | `/{locale}/morse-code/translator` |
| Alphabet | `/morse-code/alphabet` | `/{locale}/morse-code/alphabet` |
| Audio generator | `/morse-code/audio-generator` | `/{locale}/morse-code/audio-generator` |
| Trainer | `/morse-code/trainer` | `/{locale}/morse-code/trainer` |
| Practice | `/morse-code/practice` | `/{locale}/morse-code/practice` |

English URLs must not use `/en`. Existing middleware rewrite rules apply when pages ship.

Current First Calc routing locales: `en`, `ru`, `es`, `tr`, `hi`, plus Shift Work market locales `pt-BR` and `de`. W4.1 additionally requires `fr`, `it`, `pl`, and `id`.

---

## Layers

| Layer | Location | W1 status |
|---|---|---|
| Domain engine | `lib/morse-code/domain/` | Ported |
| Learning / practice | `lib/morse-code/learning/`, `practice/`, `receive/` | W6 port from the same pin |
| UI / routes | `app/`, `components/` | W2–W3 tools; W6 trainer and practice |
| Localized copy | `locales/` | W4.1 ten-language UI/SEO; W6 trainer/practice copy |
| Audio | Web Audio adapter over the W1 timeline | W3, reused by W6 |
| SEO registry | `lib/morse-code/seo/` following the Shift Work pattern | W5B released 40 variants; W6 release added 20 trainer/practice variants |

Keep UI, domain logic, localized content, and registry data separate.

---

## Domain contracts

- Explicit alphabet context: `LATIN`, `RU`, or `BOTH` for encode. Decode **requires** a primary `LATIN` or `RU`.
- No silent RU ↔ LATIN transliteration.
- Digits and the catalog punctuation set are shared across contexts.
- Word separator in textual Morse: `/`. Letter separator: whitespace.
- Unsupported encode characters become `unsupported` tokens and `?` in the pattern string.
- Unknown decode patterns become `unknown` tokens and `?` in text.
- Ё encodes as `.`; decode of `.` in RU returns **Е**.
- Input longer than 4000 UTF-16 units is rejected (`limitExceeded`).

### Timing

International ratios: dot 1, dash 3, intra 1, letter gap 3, word gap 7.  
PARIS: `unitMs = 1200 / characterWpm`. Durations use `Math.round`.

W7 trainers build timing with `createTimingModelFromEffectiveWpm` (ARRL PARIS): character elements keep `characterWpm`; extra time to reach a slower `effectiveWpm` is placed only into the 19 PARIS spacing units. The legacy helper `farnsworthMultiplierFromSpeeds` (`characterWpm / effectiveWpm`) remains for older callers and must **not** be used for Farnsworth trainer claims. Koch character orders, 90% promotion, and per-alphabet progress live under `lib/morse-code/koch/` (see provenance).

### Mapping notes

International Latin A–Z, digits 0–9, and the catalog punctuation subset match ITU-R M.1677-1. The catalog does **not** include every ITU punctuation mark (for example `!`, `&`, `;`, `_`, `$`, `@`).

Russian letters follow the mobile reference table (33 letters). Ъ is `--.--`. Ь is `-..-` (same pattern as Latin X; decode is context-sensitive).

---

## Privacy

Domain functions are pure and synchronous. Callers must keep user text in memory / local UI state only:

- no `fetch` / analytics events containing message text
- no query or hash encoding of user messages
- no API route that accepts translator input

Share (W3) shares the **tool URL**, not the message.

W6 trainer and practice keep answers and lesson progress in browser localStorage only. Analytics payloads must not include answers, scores, or lesson identifiers.

---

## Future requirements (reuse existing infrastructure)

- Web Audio playback of the timeline (W3)
- Share with source URL, no message in the URL (W3)
- Verified app-store links only after confirmation
- Safe monetization under existing consent policy; Morse uses platform-default Option B Metrika and consent-gated ads
- Original explanatory content (no thin scraped pages)
- SSR, unique titles/descriptions, self-canonical, reciprocal hreflang for real pages
- Sitemap and IndexNow after the W4.1/W5 release gate
- Existing Metrika Option B and advertising consent remain independent of Morse message text
