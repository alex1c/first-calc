# Morse Code Tools — Live Status

**Last updated:** 2026-12-07 (Phase W6 trainer and practice implemented; unpublished pending release review)  
**Update rule:** Refresh this file after each implementation or governance phase before handoff.

---

## Current program state

| Field | Value |
|---|---|
| **Phase** | **PHASE W6 COMPLETE — READY FOR RELEASE REVIEW** |
| **Next** | Owner release review for W6 trainer/practice |
| **Branch** | `feature/morse-w6-trainer-practice` |
| **W6 SHA** | `02859b7990aaa9b0ceefc6488944809f47d64005` |
| **Production baseline** | `204bbb53d6857fc6a7026255cd2b41dba190951d` |
| **Deployed SHA** | `204bbb53d6857fc6a7026255cd2b41dba190951d` |
| **CI** | `47850977186` success on the deployed SHA |
| **Deploy** | `47853409890` success after one pre-checkout GitHub fetch failure (`47852774986`) |
| **Rollback** | Previous live HEAD `7e231a07d85aaafb624f2a242a3b892d794f8073`; image `sha256:722aeaf6a5ba352455c5a88740212e391c6b1ba56df57b7b8c3552bee4776303` tagged `first-calc:rollback` |
| **W5C baseline** | Deployed SHA `7e231a07d85aaafb624f2a242a3b892d794f8073`; CI `47821856664`; deploy `47823737999`; prior rollback image `sha256:f2c46d9df857711079e0cb195c323b9b0a12c608fc126253b365b57bc2ed59d9` |
| **W5B baseline** | Deployed SHA `4a62237596a7b8d913f59f614a2005b83781f4be`; CI `47816689775`; deploy `47818276589`; prior rollback HEAD `3f67285800f47d223d6c5703145fc905a53d4337` |
| **Mobile source SHA** | `c589522441a8b29bf3732a54c750f34899458d3a` (`release/rustore-1.1.0`) |
| **Public routes** | 40 indexed variants remain live. W6 adds 20 unpublished trainer/practice variants |
| **W6 source pin** | `alex1c/morseCodeRuStore` @ `c589522441a8b29bf3732a54c750f34899458d3a` |
| **W6 indexing** | Trainer and practice stay `noindex` and outside sitemap/IndexNow until a later release approval |
| **Indexing** | Morse pages `index,follow`; exactly 40 Morse URLs in the sitemap |
| **IndexNow** | 40 URLs submitted; HTTP 200 accepted. Acceptance is not indexing |
| **User-text privacy** | Conversion, playback, WAV export, and Share keep user text in client memory |
| **Ads / Metrika on Morse** | Platform defaults: Option B Metrika; advertising consent-gated. Webvisor and click maps off |
| **Store promotion** | Verified RuStore listing only; Google Play unpublished and unlinked |
| **Release notes** | [`PHASE_W5C_SEARCH_NOTIFICATION_AND_MONETIZATION.md`](./PHASE_W5C_SEARCH_NOTIFICATION_AND_MONETIZATION.md) |
| **SEO remediation** | Deployed SHA `204bbb53d6857fc6a7026255cd2b41dba190951d`; 40 Morse sitemap variants remain 200 and indexable |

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

## W6 delivered

- Ported verified learning, receive-session, and practice-content algorithms from the pinned RuStore SHA
- Shipped `/morse-code/trainer` and `/morse-code/practice` in all 10 Morse languages
- Kept LATIN/RU alphabet selection independent of interface language
- Reused Web Audio, Share, Option B analytics, consent-gated ads, and verified RuStore promotion
- Kept answers and lesson progress in local browser storage only
- Left the 20 new routes noindex and out of sitemap pending release review
- Koch/Farnsworth, adaptive learning, accounts, cloud sync, and multilingual corpus expansion stay out of scope

## Agent operating reminder

Do not link unpublished Play listings. Do not modify `morseCodeRuStore`. Do not claim standards-compliant effective WPM. Do not send user-entered Morse text as analytics data. Shift Work advertising remains off unless a later owner decision changes that exception. Acceptance of IndexNow is not the same as indexing.
