# Morse Code Tools — Live Status

**Last updated:** 2026-12-07 (W5B production release verified; IndexNow waiting for owner GO)  
**Update rule:** Refresh this file after each implementation or governance phase before handoff.

---

## Current program state

| Field | Value |
|---|---|
| **Phase** | **PHASE W5B COMPLETE — PRODUCTION VERIFIED — READY FOR INDEXNOW** |
| **Next** | Separate owner GO for IndexNow submission of the 40 Morse URLs |
| **Branch** | `main` (merged from `feature/morse-code-tools`) |
| **Deployed SHA** | `4a62237596a7b8d913f59f614a2005b83781f4be` |
| **CI** | `47816689775` success on the deployed SHA |
| **Deploy** | `47818276589` success |
| **Rollback** | Previous live HEAD `3f67285800f47d223d6c5703145fc905a53d4337`; image `sha256:bd6674fd2ed3a91d3d0f8306eb884d378c0fa5d0e136a0dd9aec5aa2d1f0db02` tagged `first-calc:rollback` |
| **W5A baseline** | `18c9aa4d76d4d161c487b4bf65ec4ed662f864ec` |
| **Mobile source SHA** | `c589522441a8b29bf3732a54c750f34899458d3a` (`release/rustore-1.1.0`) |
| **Public routes** | 40 indexed variants: hub, translator, alphabet, audio generator × EN, RU, DE, ES, FR, PT-BR, IT, PL, TR, ID |
| **Indexing** | Morse pages `index,follow`; exactly 40 Morse URLs in the sitemap |
| **IndexNow** | 40-URL payload prepared; **not submitted** |
| **User-text privacy** | Conversion, playback, WAV export, and Share keep user text in client memory |
| **Ads / Metrika on Morse** | Not mounted; vendor-free `(morse)` root |
| **Store promotion** | Verified RuStore listing only; Google Play unpublished and unlinked |
| **Release notes** | [`PHASE_W5B_PRODUCTION_RELEASE.md`](./PHASE_W5B_PRODUCTION_RELEASE.md) |

---

## W5B delivered

- Merged Morse Code Tools into `main` after W5A readiness
- Enabled `release-approved`, indexing, and sitemap inclusion for exactly 40 validated variants
- Promoted the verified RuStore listing on shipped Morse locales
- Kept unpublished Google Play listings unlinked
- Preserved vendor-free Morse routing with analytics and ads off
- Verified HTTPS, canonical, reciprocal hreflang, robots, sitemap, functional smoke, and existing site sections
- Prepared IndexNow for the 40 URLs and stopped before submission

---

## Agent operating reminder

IndexNow submission still waits for a separate owner GO. Do not activate Morse analytics or advertising. Do not link unpublished Play listings. Do not modify `morseCodeRuStore`. Do not claim standards-compliant effective WPM. Acceptance of IndexNow is not the same as indexing.
