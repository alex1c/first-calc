# Morse Code Tools — Live Status

**Last updated:** 2026-12-07 (Phase W7 Koch and Farnsworth implemented, unpublished)  
**Update rule:** Refresh this file after each implementation or governance phase before handoff.

---

## Current program state

| Field | Value |
|---|---|
| **Phase** | **PHASE W7 COMPLETE — READY FOR RELEASE REVIEW** |
| **Next** | Owner W7 release review (indexing / sitemap / deploy stay gated) |
| **Branch** | `feature/morse-w7-koch-farnsworth` |
| **Production HEAD** | `fc3225923b2f123890c481c7e6058c326dfdc8b4` (W6 still live) |
| **W7 implementation HEAD** | `910324d34604662c6f73f667825adf6edd190cf4` |
| **W7 implementation base** | `0d1f5e843d74e5252c670293b7c8809362e8641e` (`origin/main` / W6 docs checkpoint) |
| **Mobile domain pin** | `c589522441a8b29bf3732a54c750f34899458d3a` |
| **Koch + ARRL PARIS pin** | `af979f6696ee0bd167408638e3440f86cf8cc1db` (descendant; mobile repo not modified) |
| **Public indexed routes** | 60 Morse + 59 Shift Work sitemap variants unchanged |
| **W7 routes** | 20 localized Koch/Farnsworth URLs — `implemented`, `noindex`, outside sitemap/IndexNow |
| **Indexing** | Existing Morse pages remain `index,follow`; W7 tools stay `noindex,nofollow` until release approval |
| **User-text privacy** | Conversion, playback, WAV, Share, trainer/practice/Koch/Farnsworth answers stay local |
| **Ads / Metrika on Morse** | Platform defaults: Option B Metrika; advertising consent-gated |
| **Store promotion** | Verified RuStore listing only; Google Play unpublished and unlinked |
| **Provenance** | [`lib/morse-code/koch/PROVENANCE.md`](../../lib/morse-code/koch/PROVENANCE.md) |

---

## W7 delivered (unpublished)

- `/morse-code/koch-trainer` and `/morse-code/farnsworth-trainer` in all 10 Morse languages
- Koch progressive order, 20-question sessions, ≥90% promotion, per-alphabet local progress
- Farnsworth independent character / effective WPM with ARRL PARIS spacing (not the simplified gap multiplier)
- Reused Morse domain, Web Audio, receive scoring, progress storage, analytics, consent ads, Share, RuStore promo
- LATIN/RU alphabet selection remains independent of interface locale
- SSR methodology, metadata, canonical, hreflang, JSON-LD, and hub internal links added
- Existing 60 Morse and 59 Shift Work sitemap variants preserved

## Agent operating reminder

Do not merge, deploy, or IndexNow W7 until owner release GO. Do not modify `morseCodeRuStore`. Do not link unpublished Play listings. Do not send user-entered Morse text as analytics data.
