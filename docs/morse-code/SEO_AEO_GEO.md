# Morse Code Tools — SEO, AEO & GEO Posture

**Status:** W1 — architecture reserved; pages not published  
**Site SEO:** [`docs/SEO.md`](../SEO.md)

---

## Definitions

| Term | Meaning here |
|---|---|
| **SEO** | Unique indexable tool pages, metadata, internal links, sitemap/robots |
| **AEO** | Answer-shaped explanations of mappings, timing, and alphabet choice |
| **GEO** | Original, crawlable, engine-backed tables rather than scraped copy |

---

## Non-negotiables

1. Product/engine before thin landings.
2. English canonical URLs omit `/en`; other locales use `/<locale>`.
3. Hreflang only for pages that exist in that language.
4. W4.1: 40 variants, genuinely localized, or do not publish.
5. User message text must never appear in URLs, analytics, or sitemap entries.
6. Do not claim effective WPM standards compliance until W7 verification.
7. IndexNow / sitemap inclusion only after the public release gate (W5).

---

## Reserved cluster (W4 / W4.1)

| ID | Path | Intent |
|---|---|---|
| MC-HUB | `/morse-code` | Hub |
| MC-TR | `/morse-code/translator` | Text ↔ Morse |
| MC-AB | `/morse-code/alphabet` | Interactive alphabet |
| MC-AU | `/morse-code/audio-generator` | Playback of encoded text |

Pages stay unpublished / noindex until W5 after W4.1.

---

## Current runtime posture

No Morse routes exist in W1. Production metadata, sitemap, robots, and hreflang are unchanged.
