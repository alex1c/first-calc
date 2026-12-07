# Morse Code Tools — Live Status

**Last updated:** 2026-12-07 (Phase W7 Koch and Farnsworth deployed and production-verified)  
**Update rule:** Refresh this file after each implementation or governance phase before handoff.

---

## Current program state

| Field | Value |
|---|---|
| **Phase** | **PHASE W7 DEPLOYED — PRODUCTION VERIFIED — MORSE CORE PRODUCT COMPLETE** |
| **Next** | W8 SEO cluster expansion based on demand (owner-gated) |
| **Branch** | `main` (W7 merged via PR #28); docs checkpoint on `feature/morse-w7-koch-farnsworth` |
| **Production HEAD** | `e6d7cc6ee1608bdc66dc1015888a9eff753431f9` |
| **W7 release branch tip** | `3f72ad038808c573c10b14139384539b7f6050c8` (includes Koch Я / shared-symbol fixes) |
| **Mobile domain pin** | `c589522441a8b29bf3732a54c750f34899458d3a` |
| **Koch + ARRL PARIS pin** | `af979f6696ee0bd167408638e3440f86cf8cc1db` (descendant; mobile repo not modified) |
| **Public indexed routes** | 80 Morse + 59 Shift Work sitemap variants |
| **W7 routes** | 20 localized Koch/Farnsworth URLs — `release-approved`, `index,follow`, in sitemap/IndexNow |
| **Indexing** | All eight Morse page types `index,follow` |
| **User-text privacy** | Conversion, playback, WAV, Share, trainer/practice/Koch/Farnsworth answers stay local |
| **Ads / Metrika on Morse** | Platform defaults: Option B Metrika; advertising consent-gated |
| **Store promotion** | Verified RuStore listing only; Google Play unpublished and unlinked |
| **CI / deploy** | Merge CI `47895419769`; Deploy `47897590939` |
| **Rollback image** | `sha256:f1c56a3831db485a251200799f9e221324f94aa405e03e408cf3381eeceb8733` as `first-calc:rollback` |
| **Provenance** | [`lib/morse-code/koch/PROVENANCE.md`](../../lib/morse-code/koch/PROVENANCE.md) |
| **Release report** | [`PHASE_W7_PRODUCTION_RELEASE.md`](./PHASE_W7_PRODUCTION_RELEASE.md) |

---

## W7 delivered (production)

- `/morse-code/koch-trainer` and `/morse-code/farnsworth-trainer` in all 10 Morse languages
- Koch progressive order, 20-question sessions, ≥90% promotion, per-alphabet local progress
- Farnsworth independent character / effective WPM with ARRL PARIS spacing (not the simplified gap multiplier)
- Reused Morse domain, Web Audio, receive scoring, progress storage, analytics, consent ads, Share, RuStore promo
- LATIN/RU alphabet selection remains independent of interface locale
- SSR methodology, metadata, canonical, hreflang, JSON-LD, and hub internal links live
- Sitemap totals: 80 Morse and 59 Shift Work; IndexNow accepted the 20 new URLs

## Agent operating reminder

Do not modify `morseCodeRuStore`. Do not link unpublished Play listings. Do not send user-entered Morse text as analytics data. Do not reorder W8/W9 without owner approval.
