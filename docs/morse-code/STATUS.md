# Morse Code Tools — Live Status

**Last updated:** 2026-12-07 (Phase W6 trainer and practice deployed and production-verified)  
**Update rule:** Refresh this file after each implementation or governance phase before handoff.

---

## Current program state

| Field | Value |
|---|---|
| **Phase** | **PHASE W6 DEPLOYED — PRODUCTION VERIFIED — READY FOR W7** |
| **Next** | W7 Koch / Farnsworth after owner brief |
| **Branch** | `main` |
| **Deployed SHA** | `fc3225923b2f123890c481c7e6058c326dfdc8b4` |
| **CI** | Merge [`47862628018`](https://github.com/alex1c/first-calc/actions/runs/47862628018) success |
| **Deploy** | [`47864554249`](https://github.com/alex1c/first-calc/actions/runs/47864554249) success |
| **Rollback** | Previous live HEAD `204bbb53d6857fc6a7026255cd2b41dba190951d`; image `sha256:e12db5d9e420b0140dde35983e0f340b7d064dc557f0cef7ed1fa5a7f15db3fd` tagged `first-calc:rollback` |
| **W6 implementation HEAD** | `8776195d2ba6836bfe94f44a9b0f34eb6c71af2c` |
| **W6 release SHA** | `a33a673753f15ccd8aa1cd094e4b61b00f4632d1` |
| **Mobile source SHA** | `c589522441a8b29bf3732a54c750f34899458d3a` (`release/rustore-1.1.0`) |
| **Public routes** | 60 indexed Morse variants, including 20 trainer/practice URLs |
| **W6 source pin** | `alex1c/morseCodeRuStore` @ `c589522441a8b29bf3732a54c750f34899458d3a` |
| **Indexing** | Morse pages `index,follow`; exactly 60 Morse URLs in the sitemap |
| **IndexNow** | 20 new W6 URLs submitted; HTTP 200 accepted. Acceptance is not indexing |
| **User-text privacy** | Conversion, playback, WAV export, Share, trainer answers, and practice answers stay local |
| **Ads / Metrika on Morse** | Platform defaults: Option B Metrika; advertising consent-gated. Webvisor and click maps off |
| **Store promotion** | Verified RuStore listing only; Google Play unpublished and unlinked |
| **Release notes** | [`PHASE_W6_PRODUCTION_RELEASE.md`](./PHASE_W6_PRODUCTION_RELEASE.md) |
| **SEO remediation baseline** | Previous live SHA `204bbb53d6857fc6a7026255cd2b41dba190951d` |

---

## W6 release delivered

- Merged W6 through PR #27 and deployed exact SHA `fc3225923b2f123890c481c7e6058c326dfdc8b4`
- Opened indexing and sitemap inclusion for the 20 localized trainer and practice routes
- Confirmed live sitemap totals of 60 Morse and 59 Shift Work variants
- Production-verified localized metadata, canonical, hreflang, internal links, and representative trainer/practice flows
- Submitted the 20 new URLs through the existing IndexNow integration after production verification
- Preserved Option B analytics, consent-gated ads, local progress, and verified RuStore promotion

## Agent operating reminder

Do not link unpublished Play listings. Do not modify `morseCodeRuStore`. Do not claim standards-compliant effective WPM. Do not send user-entered Morse text as analytics data. Shift Work advertising remains off unless a later owner decision changes that exception. Acceptance of IndexNow is not the same as indexing.
