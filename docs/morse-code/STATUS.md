# Morse Code Tools — Live Status

**Last updated:** 2026-12-07 (W4.1 ten-language localization complete; 40 unpublished variants)  
**Update rule:** Refresh this file after each implementation or governance phase before handoff.

---

## Current program state

| Field | Value |
|---|---|
| **Phase** | **PHASE W4.1 COMPLETE — READY FOR W5** |
| **Next** | W5 release QA, privacy, deployment, and search-engine notification |
| **Branch** | `feature/morse-code-tools` |
| **Base** | `origin/main` `624b94a0af30b9aa8401fff648090a491cccc20a` |
| **W4 baseline** | `a9d0fe3448aa93b3c1b493d1b578080e482a1ed3` |
| **Mobile source SHA** | `c589522441a8b29bf3732a54c750f34899458d3a` (`release/rustore-1.1.0`) |
| **DevTools** | v1.6.0 @ `a17760fd4b48d7e22fdc09b2893ba71dccd3e46a` |
| **Public routes** | 40 unpublished variants: hub, translator, alphabet, audio generator × EN, RU, DE, ES, FR, PT-BR, IT, PL, TR, ID |
| **Indexing** | Morse pages `noindex,nofollow`; not in sitemap or IndexNow |
| **User-text privacy** | Conversion, playback, WAV export, and Share keep user text in client memory |
| **Ads / Metrika on Morse** | Not mounted; vendor-free `(morse)` root |

---

## W4.1 delivered

- Genuine Morse UI and SEO dictionaries for all ten target languages
- FR, IT, PL, and ID added as Morse market routing locales without expanding `siteLocales`
- Reciprocal hreflang, self-canonicals, `html lang`, and localized JSON-LD `inLanguage` on the 40 variants
- LATIN/RU alphabet selection remains independent of interface locale
- Homepage, calculator, and Shift Work surfaces do not advertise or publish Morse-only locales
- English fallback does not ship as a translated Morse page
- Hindi Morse URLs stay unpublished (`/hi/morse-code` 404)

---

## Agent operating reminder

Do not merge or deploy W4.1. Do not enable indexing, sitemap inclusion, or IndexNow before W5. Do not modify `morseCodeRuStore`. Do not enable third-party scripts on Morse pages until privacy requirements are verified. Do not claim standards-compliant effective WPM.
