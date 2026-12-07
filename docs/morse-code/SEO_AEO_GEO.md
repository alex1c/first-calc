# Morse Code Tools — SEO, AEO & GEO Posture

**Status:** W7 Koch and Farnsworth indexed after production release — 2026-12-07  
**Site SEO:** [`docs/SEO.md`](../SEO.md)  
**Code registry:** `lib/morse-code/seo/`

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
6. Farnsworth trainer copy may cite ARRL PARIS effective WPM; do not revive the simplified gap-multiplier claim.
7. IndexNow / sitemap inclusion only after the public release gate (W5).

---

## Reserved cluster (W4 / W4.1)

| ID | Path | Intent |
|---|---|---|
| MC-HUB | `/morse-code` | Hub |
| MC-TR | `/morse-code/translator` | Text ↔ Morse |
| MC-AB | `/morse-code/alphabet` | Interactive alphabet |
| MC-AU | `/morse-code/audio-generator` | Playback of encoded text |
| MC-TRN | `/morse-code/trainer` | Character learning and audio recognition |
| MC-PR | `/morse-code/practice` | Letters, digits, mixed groups, words, and phrases |
| MC-KOCH | `/morse-code/koch-trainer` | Progressive Koch character introduction |
| MC-FARN | `/morse-code/farnsworth-trainer` | ARRL PARIS Farnsworth recognition practice |

80 variants are release-approved: the original 40 tools, 20 trainer/practice URLs, and 20 Koch/Farnsworth URLs.

---

## Current runtime posture

| Surface | Indexing posture | Rationale |
|---|---|---|
| EN, RU, DE, ES, FR, PT-BR, IT, PL, TR, ID hub / translator / alphabet / audio / trainer / practice / koch-trainer / farnsworth-trainer | **index,follow** | W7 release opened the 20 new Koch/Farnsworth variants |
| `/hi/morse-code` | **404 / unpublished** | Hindi is a site chrome locale and is outside the W4.1 ten-language gate |
| `/de`, `/pt-BR`, `/fr`, `/it`, `/pl`, `/id` non-Morse market URLs | **404** | Market locales route Morse pages only |
| Sitemap / IndexNow | 80 Morse URLs in the sitemap; 20 new W7 URLs submitted after production verification | All eight Morse page types are `release-approved` |

Hreflang lists the ten shipped Morse locales plus `x-default`. Planned locales are empty. Site homepage hreflang stays on `siteLocales` and does not advertise Morse-only markets.

SSR owns H1, definitions, methodology, FAQ, engine tables, breadcrumbs, internal links, and JSON-LD. Interactive conversion and playback remain client islands. Tables are generated from the W1 catalog, not a second mapping.

Open Graph and Twitter cards reuse the same localized title/description as the document metadata. JSON-LD includes `inLanguage` matching the page locale.
