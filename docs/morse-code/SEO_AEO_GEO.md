# Morse Code Tools — SEO, AEO & GEO Posture

**Status:** W4 — registry, SSR metadata, and EN/RU AEO/GEO content shipped; pages remain unpublished  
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

| Surface | Indexing posture | Rationale |
|---|---|---|
| EN/RU hub, translator, alphabet, audio | **noindex,nofollow** | W4 implemented; W4.1/W5 gates not passed |
| `/de`, `/es`, `/fr`, `/pt-BR`, `/it`, `/pl`, `/tr`, `/id` Morse URLs | **404 / unpublished** | W4.1 localization and FR/IT/PL/ID routing still required |
| Sitemap / IndexNow | Morse URLs excluded | `releaseStatus` is `implemented`, not `release-approved` |

Hreflang lists only EN and RU. Planned W4.1 locales are recorded on the registry and are not advertised.

SSR owns H1, definitions, methodology, FAQ, engine tables, breadcrumbs, internal links, and JSON-LD. Interactive conversion and playback remain client islands. Tables are generated from the W1 catalog, not a second mapping.

Open Graph and Twitter cards reuse the same localized title/description as the document metadata.
