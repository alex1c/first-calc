# Morse Code Tools — Roadmap

**Status:** W0 CLOSED — W1 COMPLETE — W2 COMPLETE — W3 COMPLETE — W4 COMPLETE — W4.1 COMPLETE — READY FOR W5  
**Live status:** [`STATUS.md`](./STATUS.md)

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
| **W5** | Release QA, privacy, deployment, search-engine notification | Pending — ready after W4.1 |
| **W6** | Trainer + Practice | Pending |
| **W7** | Koch / Farnsworth (verified effective timing) | Pending |
| **W8** | SEO cluster expansion based on demand | Pending |
| **W9** | Traffic, monetization, and app conversion analysis | Pending |

Do not reorder without an owner decision.

---

## W4.1 public release gate

Target **40 localized page variants**:

- Hub `/morse-code`
- Translator `/morse-code/translator`
- Alphabet `/morse-code/alphabet`
- Audio generator `/morse-code/audio-generator`

across **EN, RU, DE, ES, FR, PT-BR, IT, PL, TR, ID**.

Shipped. Pages remain unpublished / `noindex,nofollow` until W5.

English public URLs omit `/en`. Other locales use existing locale prefixes (`/ru/...`, `/de/...`, `/pt-BR/...`, …). FR, IT, PL, and ID are Morse market routing locales, not site chrome locales.

---

## W4.1 exit criteria

- All ten languages ship genuine Morse UI, SEO, FAQ, SSR explanation, and navigation copy.
- 40 page variants return 200 with self-canonicals, reciprocal hreflang, language attributes, and localized JSON-LD.
- Market locales stay off site homepage hreflang and unpublished non-Morse surfaces.
- LATIN/RU alphabet selection stays independent of interface locale.
- Morse pages stay `noindex,nofollow` and out of sitemap/IndexNow until W5.
- English fallback does not masquerade as a translation.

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
- Farnsworth / effective WPM remain deferred to W7.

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
