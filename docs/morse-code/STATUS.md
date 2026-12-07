# Morse Code Tools — Live Status

**Last updated:** 2026-12-07 (Post-W5 SEO remediation ready for owner review; W5C production SHA unchanged)  
**Update rule:** Refresh this file after each implementation or governance phase before handoff.

---

## Current program state

| Field | Value |
|---|---|
| **Phase** | **PHASE W5 COMPLETE — READY FOR W6** |
| **Next** | W6 Trainer + Practice |
| **Branch** | `main` (merged from `feature/morse-w5c`) |
| **Deployed SHA** | `7e231a07d85aaafb624f2a242a3b892d794f8073` |
| **CI** | `47821856664` success on the deployed SHA |
| **Deploy** | `47823737999` success |
| **Rollback** | Previous live HEAD `4a62237596a7b8d913f59f614a2005b83781f4be`; image `sha256:f2c46d9df857711079e0cb195c323b9b0a12c608fc126253b365b57bc2ed59d9` tagged `first-calc:rollback` |
| **W5B baseline** | Deployed SHA `4a62237596a7b8d913f59f614a2005b83781f4be`; CI `47816689775`; deploy `47818276589`; prior rollback HEAD `3f67285800f47d223d6c5703145fc905a53d4337` |
| **Mobile source SHA** | `c589522441a8b29bf3732a54c750f34899458d3a` (`release/rustore-1.1.0`) |
| **Public routes** | 40 indexed variants: hub, translator, alphabet, audio generator × EN, RU, DE, ES, FR, PT-BR, IT, PL, TR, ID |
| **Indexing** | Morse pages `index,follow`; exactly 40 Morse URLs in the sitemap |
| **IndexNow** | 40 URLs submitted; HTTP 200 accepted. Acceptance is not indexing |
| **User-text privacy** | Conversion, playback, WAV export, and Share keep user text in client memory |
| **Ads / Metrika on Morse** | Platform defaults: Option B Metrika; advertising consent-gated. Webvisor and click maps off |
| **Store promotion** | Verified RuStore listing only; Google Play unpublished and unlinked |
| **Release notes** | [`PHASE_W5C_SEARCH_NOTIFICATION_AND_MONETIZATION.md`](./PHASE_W5C_SEARCH_NOTIFICATION_AND_MONETIZATION.md) |
| **SEO remediation** | `feature/post-w5-seo-remediation` @ `9682ddc74e7a88f90c5b5848233a080b9ce4d65a` is ready for owner review; 40 Morse sitemap variants preserved; not merged or deployed |

---

## W5C delivered

- Recorded the W5B SHA, CI/deploy IDs, and rollback reference
- Confirmed all 40 Morse URLs remain in the live sitemap and indexable
- Submitted the 40 URLs through the existing IndexNow integration and saved the result
- Reused sitewide Option B Metrika on Morse pages
- Enabled advertising under the existing consent-gated advertising policy
- Kept Webvisor and click maps disabled; user-entered text is not analytics data
- Recorded that analytics and monetization are platform defaults; exceptions need concrete justification
- Merged, exact-SHA deployed, and production-verified Morse analytics/ads

---

## Agent operating reminder

Do not link unpublished Play listings. Do not modify `morseCodeRuStore`. Do not claim standards-compliant effective WPM. Do not send user-entered Morse text as analytics data. Shift Work advertising remains off unless a later owner decision changes that exception. Acceptance of IndexNow is not the same as indexing.
