# Morse Code Tools — Decisions Log

**Rule:** Append-only for approved decisions. Supersessions cite the prior ID.

---

### D-20261206-01 — Establish Morse Code Tools on first-calc.com

- **Status:** Approved  
- **Authority:** Owner Phase W0/W1 brief  
- **Summary:** Start Morse Code Tools as a first-calc.com product. Reuse the verified mobile domain engine. Keep the mobile repository unmodified.  
- **Source:** Owner W0/W1 brief 2026-12-06  

### D-20261206-02 — Approved W1–W9 roadmap

- **Status:** Approved  
- **Authority:** Owner  
- **Summary:** W1 domain engine; W2 translator + alphabet EN/RU; W3 audio/UX/Share; W4 SEO/AEO/GEO; **W4.1 mandatory** 10-language localization (40 variants); W5 release QA/privacy/deploy/search notification; W6 Trainer+Practice; W7 Koch/Farnsworth; W8 demand-based SEO expansion; W9 traffic/monetization/app conversion.  
- **Source:** Owner W0/W1 brief  

### D-20261206-03 — Reserved Morse URLs

- **Status:** Approved  
- **Authority:** Owner  
- **Summary:** Reserve `/morse-code`, `/morse-code/translator`, `/morse-code/alphabet`, `/morse-code/audio-generator`. English unprefixed; other locales follow existing prefix conventions. Routes are not implemented in W1.  

### D-20261206-04 — Mobile engine pin

- **Status:** Approved  
- **Authority:** Engineering under owner brief  
- **Summary:** Port from `alex1c/morseCodeRuStore` branch `release/rustore-1.1.0` at immutable SHA `c589522441a8b29bf3732a54c750f34899458d3a`. No shared npm package. No new dependencies.  

### D-20261206-05 — Client-side user text

- **Status:** Approved  
- **Authority:** Owner  
- **Summary:** All user text processing stays in the browser. No network transmission, analytics payloads, URL parameters, or server processing of message content.  

### D-20261206-06 — Simplified Farnsworth is a W7 limitation

- **Status:** Approved (limitation recorded)  
- **Authority:** Owner W1 brief  
- **Summary:** Preserve verified mobile timing. Document simplified Farnsworth gap scaling. Do not claim standards-compliant effective WPM without W7 verification.  

### D-20261206-07 — W4.1 is the public release gate

- **Status:** Approved  
- **Authority:** Owner  
- **Summary:** Do not publicly release Morse pages until 40 genuinely localized variants exist for hub, translator, alphabet, and audio generator in EN, RU, DE, ES, FR, PT-BR, IT, PL, TR, ID. Unvalidated or fallback-only pages stay unpublished.

### D-20261206-08 — Vendor-free Morse root for W2 interactive pages

- **Status:** Approved  
- **Authority:** Engineering under owner W2 brief  
- **Summary:** Ship EN/RU hub, translator, and alphabet on a new `(morse)` root that omits Metrika, ads, and other third-party scripts. Global analytics and advertising policy on other surfaces is unchanged. Hard navigation is used when entering or leaving Morse pages.

### D-20261206-09 — Interface locale stays separate from Morse alphabet

- **Status:** Approved  
- **Authority:** Engineering under owner W2 brief  
- **Summary:** Page language (`en`/`ru`) and Morse alphabet (`LATIN`/`RU`) are independent controls. RU pages default to `RU`; EN pages default to `LATIN`. Users may switch either control without changing the other. Conversion uses the W1 domain engine only.

### D-20261206-10 — W2 pages stay unpublished until W4/W5

- **Status:** Approved  
- **Authority:** Owner W2 brief  
- **Summary:** Implemented Morse URLs emit `noindex,nofollow` and stay out of the sitemap. Public indexing waits for W4 SEO work and the W4.1/W5 release gates. Audio generator remains reserved and unimplemented until W3.

### D-20261206-11 — Shared Web Audio adapter for W3 playback

- **Status:** Approved  
- **Authority:** Engineering under owner W3 brief  
- **Summary:** Live playback and WAV export consume the W1 timeline. Scheduling uses the AudioContext clock and short gain ramps. One adapter is reused by the audio generator, translator, and alphabet. Farnsworth and effective WPM controls stay deferred to W7.

### D-20261206-12 — Share publishes the canonical tool URL only

- **Status:** Approved  
- **Authority:** Owner W3 brief  
- **Summary:** Morse Share uses existing Web Share helpers and a copy-link fallback. The payload contains the public tool URL and generic tool copy. User message text is never placed in query parameters, hash fragments, or telemetry.

### D-20261206-13 — Playback duration and WAV allocation bounds

- **Status:** Approved  
- **Authority:** Engineering under owner W3 brief  
- **Summary:** Keep the 4000-character input cap. Playback and WAV export also fail closed above 180 seconds or 12 MiB so a slow long message cannot allocate unbounded audio buffers.

### D-20261207-14 — W4 reuses Shift Work SEO gates and keeps Morse unpublished

- **Status:** Approved  
- **Authority:** Engineering under owner W4 brief  
- **Summary:** Ship a Morse SEO registry, canonical/hreflang metadata, SSR AEO/GEO content, and JSON-LD for implemented EN/RU pages. Keep `releaseStatus` at `implemented`, `noindex,nofollow`, and sitemap/IndexNow exclusion until W4.1 genuine localization and the W5 public release gate. Planned W4.1 locales are recorded and not advertised.  
- **Source:** Owner W4 resume brief 2026-12-07  

### D-20261207-15 — W4.1 ships ten Morse locales as market routes, still unpublished

- **Status:** Approved  
- **Authority:** Engineering under owner W4.1 brief  
- **Summary:** Add FR, IT, PL, and ID as Morse market routing locales following the Shift Work pattern. Keep `siteLocales` unchanged. Ship genuine UI/SEO copy for EN, RU, DE, ES, FR, PT-BR, IT, PL, TR, and ID so all 40 variants exist. Advertise those locales only on Morse hreflang. Keep Morse `noindex,nofollow` and sitemap/IndexNow exclusion until W5. LATIN/RU alphabet defaults stay independent of interface locale; only UI locale `ru` defaults to RU. Market-locale Home crumbs point at `/` because those locales have no site homepage.  
- **Source:** Owner W4.1 brief 2026-12-07  

### D-20261207-16 — W5A readiness does not open the public release

- **Status:** Approved  
- **Authority:** Engineering under owner W5A brief  
- **Summary:** W5A verifies the 40 unpublished variants, privacy isolation, SEO gate wiring, and exact-SHA deploy/rollback procedure. Morse stays `implemented` / `noindex` / sitemap-excluded. Option B and ads stay off Morse pages. No store links are added. Merge, deploy, indexing, and IndexNow remain W5B owner gates. The production pipeline still requires main ancestry and a successful CI run before SHA dispatch.  
- **Source:** Owner W5A brief 2026-12-07  

### D-20261207-17 — W5B production release opens indexing and RuStore promotion

- **Status:** Approved  
- **Authority:** Owner W5B brief  
- **Summary:** Merge Morse Code Tools to `main`, deploy exact SHA `4a62237596a7b8d913f59f614a2005b83781f4be`, and open indexing plus sitemap inclusion for exactly 40 validated variants. Promote the verified RuStore listing on shipped Morse locales. Keep unpublished Google Play listings unlinked. Preserve vendor-free Morse routing; do not activate Morse analytics or ads. Prepare IndexNow for the 40 URLs and wait for a separate owner GO before submission.  
- **Source:** Owner W5B brief 2026-12-07  

### D-20261207-18 — Analytics and monetization are platform defaults

- **Status:** Approved  
- **Authority:** Owner W5C brief  
- **Summary:** Morse Code Tools reuse the existing sitewide Option B Metrika integration and the existing consent-gated advertising policy. Webvisor and click maps stay disabled. User-entered Morse text is never sent as analytics data. No Morse-specific analytics architecture or additional consent mechanism is introduced. Analytics and monetization are platform defaults; exceptions require concrete justification. Shift Work advertising remains a documented platform exception. W5B vendor-free Morse isolation is superseded for analytics/ads by this decision; user-text privacy remains in force.  
- **Source:** Owner W5C brief 2026-12-07  
- **Supersedes:** Morse vendor-free analytics/ads posture in D-20261206-08 and D-20261207-17 for the public Morse surface only  

### D-20261207-19 — W5C IndexNow submission for 40 Morse URLs

- **Status:** Approved  
- **Authority:** Owner W5C brief  
- **Summary:** After confirming the live sitemap contains exactly 40 indexable Morse URLs, submit those URLs through the existing IndexNow integration. Save the submission result. IndexNow acceptance is not the same as indexing.  
- **Source:** Owner W5C brief 2026-12-07  

---

### D-20261207-20 — W6 ships trainer and practice unpublished

- **Status:** Approved  
- **Authority:** Owner W6 brief  
- **Summary:** Implement `/morse-code/trainer` and `/morse-code/practice` in all 10 Morse languages. Reuse verified learning, session, and practice algorithms from `alex1c/morseCodeRuStore` at SHA `c589522441a8b29bf3732a54c750f34899458d3a`. Keep LATIN/RU selection independent of interface language. Persist answers and progress locally only. Keep the 20 new routes `noindex` and outside sitemap/IndexNow until a later release approval. Koch/Farnsworth, adaptive learning, accounts, cloud sync, and multilingual corpus expansion stay out of scope. No merge or deploy in W6.  
- **Source:** Owner W6 brief 2026-12-07  

### D-20261207-21 — W6 release publishes trainer and practice

- **Status:** Approved  
- **Authority:** Owner W6 release brief  
- **Summary:** Publish Morse Trainer and Practice in all 10 languages. Open indexing and sitemap inclusion for the 20 new routes. Preserve Option B analytics, consent-gated ads, local answers/progress, and verified RuStore promotion. Merge, exact-SHA deploy `fc3225923b2f123890c481c7e6058c326dfdc8b4`, production-verify, then submit the 20 new URLs through IndexNow. Sitemap totals become 60 Morse and 59 Shift Work variants. IndexNow acceptance is not indexing.  
- **Source:** Owner W6 release brief 2026-12-07  
- **Supersedes:** W6 unpublished/noindex posture in D-20261207-20 for the 20 trainer and practice routes  

### D-20261207-22 — W7 ships Koch and Farnsworth unpublished

- **Status:** Approved  
- **Authority:** Owner W7 brief  
- **Summary:** Implement `/morse-code/koch-trainer` and `/morse-code/farnsworth-trainer` in all 10 Morse languages. Reuse Koch order/promotion and ARRL PARIS Farnsworth timing verified on `alex1c/morseCodeRuStore` at SHA `af979f6696ee0bd167408638e3440f86cf8cc1db`, with domain/receive provenance still citing the immutable W1/W6 pin `c589522441a8b29bf3732a54c750f34899458d3a`. Do not use the simplified `characterWpm / effectiveWpm` multiplier for Farnsworth trainer claims. Keep LATIN/RU independent of UI locale. Persist Koch levels and Farnsworth settings locally only. Keep the 20 new routes `noindex` and outside sitemap/IndexNow until a later release approval. Preserve 60 Morse and 59 Shift Work indexed variants. No accounts, cloud sync, subscriptions, or advanced adaptive learning. Commit and push only; no merge or deploy in W7.  
- **Source:** Owner W7 brief 2026-12-07  
- **Supersedes:** D-20261206-06 limitation that standards-compliant effective WPM remains deferred; simplified multiplier stays legacy-only  

### D-20261207-23 — W7 release publishes Koch and Farnsworth

- **Status:** Approved  
- **Authority:** Owner W7 release brief  
- **Summary:** Publish Koch and Farnsworth trainers in all 10 Morse languages. Open indexing and sitemap inclusion for the 20 new routes. Preserve Option B analytics, consent-gated ads, local answers/progress, and verified RuStore promotion. Release from `feature/morse-w7-koch-farnsworth` including the Koch shared-symbol / Я follow-up (`0ddb626…`), not only the earlier docs checkpoint `62027d9…`. Merge, exact-SHA deploy, production-verify, then submit the 20 new URLs through IndexNow. Sitemap totals become 80 Morse and 59 Shift Work variants. IndexNow acceptance is not indexing.  
- **Source:** Owner W7 release brief 2026-12-07  
- **Supersedes:** W7 unpublished/noindex posture in D-20261207-22 for the 20 Koch and Farnsworth routes  

---

## Open questions

1. Google Play listing for `com.calculatorplatform.morsecodetrainer` remains unpublished and unlinked.  
2. Whether FR/IT/PL/ID later become site chrome locales after dedicated homepage dictionaries exist.  
3. Pre-existing ES/TR/HI footer dictionaries remain missing; TR Morse chrome still falls back on shared site footer copy until that site gap is closed.  


