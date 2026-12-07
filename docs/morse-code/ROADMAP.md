# Morse Code Tools — Roadmap

**Status:** W0 CLOSED — W1 COMPLETE — W2 COMPLETE — W3 COMPLETE — W4 COMPLETE — W4.1 COMPLETE — W5A COMPLETE — W5B COMPLETE — W5C COMPLETE — PHASE W5 COMPLETE — POST-W5 SEO REMEDIATION DEPLOYED — PRODUCTION VERIFIED — PHASE W6 DEPLOYED — PRODUCTION VERIFIED — PHASE W7 DEPLOYED — PRODUCTION VERIFIED — MORSE CORE PRODUCT COMPLETE  

**Live status:** [`STATUS.md`](./STATUS.md)  
**W5A notes:** [`PHASE_W5A_RELEASE_READINESS.md`](./PHASE_W5A_RELEASE_READINESS.md)  
**W5B notes:** [`PHASE_W5B_PRODUCTION_RELEASE.md`](./PHASE_W5B_PRODUCTION_RELEASE.md)  
**W5C notes:** [`PHASE_W5C_SEARCH_NOTIFICATION_AND_MONETIZATION.md`](./PHASE_W5C_SEARCH_NOTIFICATION_AND_MONETIZATION.md)  
**W6 release notes:** [`PHASE_W6_PRODUCTION_RELEASE.md`](./PHASE_W6_PRODUCTION_RELEASE.md)  
**W7 release notes:** [`PHASE_W7_PRODUCTION_RELEASE.md`](./PHASE_W7_PRODUCTION_RELEASE.md)

---

## Approved sequence

| Phase | Intent | Status |
|---|---|---|
| **W0** | Project establishment, governance, reserved URLs | **CLOSED** |
| **W1** | Domain engine (catalog, codec, timing, timeline) | **COMPLETE** |
| **W2** | Translator and interactive alphabet, EN/RU | **COMPLETE** |
| **W3** | Audio generator, responsive UX, Share | **COMPLETE** |
| **W4** | SEO/AEO/GEO, registry, localized content | **COMPLETE** |
| **W4.1** | Complete localization EN, RU, DE, ES, FR, PT-BR, IT, PL, TR, ID | **COMPLETE** |
| **W5A** | Release readiness: QA, privacy, SEO gate prep, deploy/rollback plan | **COMPLETE — READY FOR W5B** |
| **W5B** | Owner-gated merge, exact-SHA deploy, indexing/sitemap, IndexNow prepared | **COMPLETE — PRODUCTION VERIFIED** |
| **W5C** | IndexNow submission and platform-default analytics/ads | **COMPLETE — READY FOR W6** |
| **W6** | Trainer + Practice | **DEPLOYED — PRODUCTION VERIFIED — READY FOR W7** |
| **W7** | Koch / Farnsworth (verified effective timing) | **DEPLOYED — PRODUCTION VERIFIED — MORSE CORE PRODUCT COMPLETE** |
| **W8** | SEO cluster expansion based on demand | Pending |
| **W9** | Traffic, monetization, and app conversion analysis | Pending |

Do not reorder without an owner decision.

## W6 exit criteria

- Trainer and practice reuse verified RuStore learning/session/practice algorithms with recorded provenance.
- `/morse-code/trainer` and `/morse-code/practice` exist in all 10 approved languages.
- LATIN/RU alphabet selection stays independent of interface language.
- Speed, replay, session statistics, and local progress persistence work without sending answers to analytics.
- New routes stayed noindex and outside sitemap until the owner release GO.
- Existing 40 Morse and 59 Shift Work sitemap variants remained unchanged during implementation.
- W6 release opened indexing/sitemap for the 20 new routes, deployed exact SHA, and submitted IndexNow after production verification.

---

## W4.1 public release gate

Target **40 localized page variants**:

- Hub `/morse-code`
- Translator `/morse-code/translator`
- Alphabet `/morse-code/alphabet`
- Audio generator `/morse-code/audio-generator`

across **EN, RU, DE, ES, FR, PT-BR, IT, PL, TR, ID**.

Shipped. W5B opened indexing and sitemap inclusion for the 40 validated variants. W5C submitted those 40 URLs through IndexNow and reused platform-default analytics and advertising.

English public URLs omit `/en`. Other locales use existing locale prefixes (`/ru/...`, `/de/...`, `/pt-BR/...`, …). FR, IT, PL, and ID are Morse market routing locales, not site chrome locales.

---

## W4.1 exit criteria

- All ten languages ship genuine Morse UI, SEO, FAQ, SSR explanation, and navigation copy.
- 40 page variants return 200 with self-canonicals, reciprocal hreflang, language attributes, and localized JSON-LD.
- Market locales stay off site homepage hreflang and unpublished non-Morse surfaces.
- LATIN/RU alphabet selection stays independent of interface locale.
- Morse pages stayed `noindex,nofollow` and out of sitemap/IndexNow until W5B.
- English fallback does not masquerade as a translation.

## W5C exit criteria

- W5B SHA, CI/deploy IDs, and rollback reference recorded.
- Live sitemap still contains exactly 40 indexable Morse URLs.
- The 40 URLs are submitted through the existing IndexNow integration and the result is saved.
- Morse pages reuse Option B Metrika and consent-gated advertising.
- Webvisor and click maps stay disabled; user-entered text is not analytics data.
- Platform-default analytics/monetization decision is recorded; exceptions require concrete justification.
- Exact-SHA deploy is production-verified; STATUS and ROADMAP are updated.

## W5B exit criteria

- Merge to `main`, green CI on the exact SHA, and exact-SHA production deploy completed.
- Exactly 40 validated Morse variants are `release-approved`, indexable, and sitemap-included.
- Canonical, reciprocal hreflang, robots, and sitemap release gates passed on HTTPS.
- Verified RuStore promotion is live; unpublished Google Play listings stay unlinked.
- Production smoke covered HTTPS, 40 routes, metadata, functional tools, and existing site sections.
- IndexNow payload for the 40 URLs was prepared in W5B and submitted in W5C.

## W5A exit criteria

- W4.1 SHA, localization coverage, and existing test evidence are confirmed.
- All 40 localized routes pass SSR/canonical/hreflang/metadata/JSON-LD checks.
- Translator, alphabet, playback, WAV, Share, and mobile smoke checks pass.
- User-text privacy and vendor-free Morse HTML are verified.
- Published store listings are recorded without linking unpublished apps.
- Option B reuse is assessed; Morse analytics/ads stay off.
- SEO release gate, exact-SHA deploy, and rollback are documented for W5B.
- No merge, deploy, IndexNow, or indexing activation in W5A.

## W4 exit criteria

- Morse SEO registry covers MC-HUB, MC-TR, MC-AB, and MC-AU.
- EN/RU pages emit unique titles/descriptions, self-canonicals, and reciprocal hreflang.
- AEO/GEO copy, FAQ, and catalog tables are server-rendered from the W1 engine.
- Pages stay `noindex,nofollow` and out of sitemap/IndexNow until W5 after W4.1.
- W4.1 ten-language localization remains a mandatory public release gate.

## W3 exit criteria

- EN/RU audio generator routes work with existing locale routing.
- Playback uses the W1 timeline and a shared Web Audio adapter.
- WAV export, Share, and playback stay client-side.
- User text never appears in shared URLs or telemetry payloads.
- Morse pages stay out of public indexing and sitemap until W4/W5.
- Farnsworth / effective WPM were delivered in W7.

## W7 exit criteria

- Koch and Farnsworth trainers reuse verified mobile algorithms with dual-SHA provenance.
- `/morse-code/koch-trainer` and `/morse-code/farnsworth-trainer` exist in all 10 approved languages.
- Farnsworth timing uses ARRL PARIS redistribution, not the simplified gap multiplier.
- LATIN/RU alphabet selection stays independent of interface language.
- New routes stayed noindex and outside sitemap until the owner release GO.
- Existing 60 Morse and 59 Shift Work sitemap variants remained unchanged during implementation.
- W7 release opened indexing/sitemap for the 20 new routes, deployed exact SHA `e6d7cc6ee1608bdc66dc1015888a9eff753431f9`, and submitted IndexNow after production verification.
- Live sitemap totals are 80 Morse and 59 Shift Work variants.

## W2 exit criteria

- EN/RU hub, translator, and alphabet routes work with existing locale routing.
- Conversion uses the W1 domain engine; mappings are not duplicated.
- User text stays in client memory; no URL, persistence, server processing, or telemetry payloads.
- Morse pages stay out of public indexing and sitemap until W4/W5.
- Audio controls remain unimplemented until W3.

## W1 exit criteria

- Domain modules ported with provenance SHA.
- Round-trip, ambiguity, whitespace, invalid input, timing, and input-limit tests pass.
- User text remains client-side in the engine design.
- No UI, merge, or deploy in W1.
