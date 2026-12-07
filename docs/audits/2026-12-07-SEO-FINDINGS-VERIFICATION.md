# Targeted SEO findings verification — 2026-12-07

**Mode:** Read-only verification plus audit documentation  
**Repository examined:** `D:\petProject\first-calc-shift-work` @ `a9d0fe3448aa93b3c1b493d1b578080e482a1ed3` (`feature/morse-code-tools`)  
**Production examined:** `https://first-calc.com`  
**Production SHA recorded by Shift Work STATUS:** `3f67285800f47d223d6c5703145fc905a53d4337`  
**Original Qwen audit:** not recovered; see [`2026-12-07-QWEN-SEO-AUDIT.md`](./2026-12-07-QWEN-SEO-AUDIT.md)  
**Verdict:** `BLOCKED` for Qwen claim-by-claim review; independent checklist verification completed with the evidence below

Approved localization, privacy, monetization, and freemium decisions were treated as constraints, not defects.

## Evidence reused

- Live `robots.txt` and `sitemap.xml` fetched 2026-12-07
- Live HTML heads for homepage, Shift Work hubs/calendars, calculators, and legacy tools
- Phase 8D.3 sitemap/SEO evidence: 59 Shift Work URLs, EN 24 + pt-BR 17 + de 18
- Phase 9A.2 Option B analytics closeout
- Phase 7D app-ecosystem decision: RuStore off on EN/pt-BR/de; Google Play unpublished
- Calculator locale gate in `calculatorContentLocales()` / `hasLocalizedCalculatorContent()`
- `languageAlternates()` defaulting to `routingLocales`

Interactive browser inspection of hydrated Share / ICS / store controls did not complete: the production tab failed to snapshot and later returned `ERR_CONNECTION_CLOSED`. SSR/HTML and later rendered-markdown fetches were used instead. Hydrated click-through remains **UNVERIFIED**.

## Findings table

| ID | Check | Classification | Evidence | Notes |
|---|---|---|---|---|
| F-01 | Original Qwen audit preserved | **UNVERIFIED** | Search log in the recovery record | Cannot save verbatim original text that was not found |
| F-02 | Production `robots.txt` allows crawl and points at the production sitemap | **ALREADY RESOLVED** | `Allow: /`; sitemap `https://first-calc.com/sitemap.xml` | No `Disallow: /` |
| F-03 | Published Shift Work hubs/calendars use self-canonicals | **ALREADY RESOLVED** | `/shift-work`, `/pt-BR/shift-work`, `/de/shift-work`, calendar locale variants | Sampled URLs returned 200 with matching canonicals |
| F-04 | Published Shift Work hreflang is reciprocal for real equivalents | **ALREADY RESOLVED** | EN ↔ pt-BR ↔ de hub and calendar alternates; 48/96 is EN+de only | pt-BR 48/96 correctly 404s; national-only omission matches approved policy |
| F-05 | Homepage / site hubs advertise only real locale URLs | **CONFIRMED** | Homepage hreflang includes `pt-BR=https://first-calc.com/pt-BR` and `de=https://first-calc.com/de`; both 404. `/es/calculators` also advertises `/pt-BR/calculators` and `/de/calculators`; both 404 | `languageAlternates('/')` defaults to `routingLocales`, which includes Shift Work market locales that have no site homepage |
| F-06 | Incomplete ES/TR/HI categorized calculator pages stay non-indexable | **ALREADY RESOLVED** | `/es/calculators/construction/cement-calculator` is `noindex, follow` with EN canonical; ES/TR/HI `/calculators/math/percentage-of-a-number` 404 | Matches calculator content-availability gate. Sitemap has no `/es/calculators/<item>` URLs |
| F-07 | Incomplete ES/TR/HI legacy percentage pages with English fallback are not indexable | **CONFIRMED** | `/es|/tr|/hi/percentage-of-a-number` return 200, English H1/title/FAQ, self-canonical, no robots `noindex` | Not in sitemap. Still crawlable/indexable if discovered via homepage locale hreflang. Repo `limited-locale-metadata` describes noindex + EN canonical, but production legacy landings do not emit that policy |
| F-08 | ES/TR/HI hubs with mixed/fallback copy | **CONFIRMED** | `/es` title is Spanish, H1 remains `Free Online Calculators & Tools`. `/es/calculators` title remains `Online Calculators` while H1 is `Calculadoras` | Hubs are in the sitemap. This is incomplete localization, not a Shift Work market-locale issue |
| F-09 | RU categorized percentage page policy | **CONFIRMED** | `/ru/calculators/math/percentage-of-a-number` has Russian H1/body, `noindex, follow`, canonical to the English categorized URL | Repo currently has no `locales/ru/calculators/items/percentage-of-a-number.json`. If production copy is treated as localized, canonical/noindex may be over-strict; if copy is fallback-derived, policy matches the calculator gate. Needs owner/content confirmation |
| F-10 | Legacy vs categorized calculator duplication | **CONFIRMED** | Both `/percentage-of-a-number` and `/calculators/math/percentage-of-a-number` return 200, self-canonical, and appear in the sitemap | Distinct titles, same intent. Reciprocal canonical is absent, so this is a real duplicate/canonical conflict |
| F-11 | Sitemap lists only live URLs | **CONFIRMED** | Sitemap contains `https://first-calc.com/calculators/everyday/numbers-to-words`; live URL 404s. Live tool is `/numbers-to-words` | Calculator registry emits a categorized slug that has no public categorized route |
| F-12 | Homepage Organization / WebSite schema | **CONFIRMED** | Homepage JSON-LD count = 0. `/about` has `AboutPage` + nested `WebSite`, no `Organization`, and no canonical link | Sitewide Organization/WebSite markup is absent |
| F-13 | Localized Shift Work WebApplication metadata | **CONFIRMED** | pt-BR/de hubs render localized H1/title, but WebApplication `name`/`description` remain English | Breadcrumb JSON-LD is localized; application schema is not |
| F-14 | Calculator SoftwareApplication metadata is localized where content is localized | **ALREADY RESOLVED** | RU cement calculator JSON-LD name/description are Russian; EN percentage uses English | Uses page title/description, not a separate English-only schema path |
| F-15 | Methodology page is live and states calculation contracts | **ALREADY RESOLVED** | `/shift-work/methodology` 200, indexable, Article + breadcrumbs | Rendered copy describes implemented contracts and limitations |
| F-16 | Methodology bibliographic / source list in rendered UI | **UNVERIFIED** | Fetched rendered methodology copy has contracts and “cited source or focused tests” language, but no clear source list in the markdown extract | HTML heading match was inconclusive after later network failures |
| F-17 | Share and ICS exist on the calendar surface | **ALREADY RESOLVED** for SSR/rendered copy; **UNVERIFIED** for hydrated clicks | Calendar HTML/markdown includes Share and ICS/PDF/CSV local-export language; Share is described as tool-link only | Matches approved Share/export decisions. Interactive confirmation blocked by browser/network failure |
| F-18 | App-store links on current EN/pt-BR/de Shift Work pages | **INTENTIONAL DECISION** | Calendar HTML has no RuStore or Google Play URL | Phase 7D: RuStore hidden on international pages; Play listing unpublished. Do not add an unpublished Play destination |
| F-19 | Analytics Option B is inactive / Metrika absent | **FALSE POSITIVE** if claimed | Homepage and calendar emit `data-analytics-policy="option-b"`; calendar also `data-privacy-surface="shift-work"` | Phase 9A.2 production activation is live. Ads scripts were absent on the sampled clean requests |
| F-20 | Shift Work advertising is live | **FALSE POSITIVE** if claimed | Sampled Shift Work HTML had no ads script markers | `SHIFT_WORK_ADVERTISING_ENABLED=false` remains the approved posture |
| F-21 | Qwen-specific findings not present in the recovered original | **UNVERIFIED** | Original audit missing | Re-open only after the verbatim audit is supplied |

## Corrections to likely inaccurate audit themes

These corrections apply if an audit claims the opposite:

1. **Analytics Option B is production-active**, not merely prepared. Minimal Metrika is independent of prior analytics consent unless the visitor stored an explicit refusal. Advertising remains separately consent-gated.
2. **Share, ICS, PDF, and CSV already exist** on Shift Work calendar flows. They are local/browser exports; personal schedules are not uploaded.
3. **Missing store buttons are not an unfinished 7D implementation.** International RuStore promotion is intentionally hidden; Google Play stays off until a verified public listing exists.
4. **Shift Work 59-URL hreflang/canonical sample is healthy.** The homepage/site-hub hreflang leak of `/pt-BR` and `/de` is a different, site-chrome bug.
5. **Categorized ES/TR/HI calculator items are generally not indexable fallback pages.** The confirmed fallback-indexability problem is on some legacy locale URLs and incomplete hubs.

## Minimal remediation plan

No implementation was performed in this review.

| Priority | Fix | Effort | Preserve |
|---|---|---|---|
| P0 | Restrict site-chrome `languageAlternates()` defaults to locales that actually exist for that path. Homepage/calculators hubs must not emit `/pt-BR` or `/de` 404 alternates | 2–4 h | Shift Work market-locale hreflang stays on Shift Work pages only |
| P0 | Remove or redirect sitemap URL `/calculators/everyday/numbers-to-words`; keep the live legacy `/numbers-to-words` canonical | 1–2 h | Do not invent a new categorized tool unless product wants that URL |
| P1 | Apply the incomplete-locale policy to ES/TR/HI legacy landings: `noindex,follow` and EN canonical, matching calculator pages and the local `limited-locale-metadata` helper | 2–3 h | Do not publish English fallback as a translation; do not add incomplete locales to sitemap |
| P1 | Choose one indexable percentage URL. Either 301 the legacy landing to the categorized calculator, or keep the legacy URL and canonical/noindex the duplicate | 2–4 h | Preserve inbound legacy equity; do not delete without a redirect |
| P2 | Localize Shift Work WebApplication `name`/`description` from the same SEO dictionaries used for titles | 2–3 h | Keep truthful free-offer markup; no ratings |
| P2 | Add sitewide Organization + WebSite JSON-LD and a self-canonical on `/about` | 2–3 h | No invented ratings, awards, or legal claims |
| P3 | Finish ES/TR/HI hub title/H1 localization or noindex incomplete hubs until copy is genuine | 3–6 h | International-first does not authorize fallback publication |
| P3 | Confirm RU percentage content provenance, then either index with RU canonical or keep noindex until a real item file exists | 1–2 h | English fallback must not masquerade as translated content |

## Deferred growth opportunities

These are recorded in the Shift Work backlog. They are not current implementation scope:

- Sitewide Organization/WebSite entity graph after the P2 schema fix
- Genuine ES/TR/HI calculator localization before those locales become indexable
- Additional Shift Work locales already listed as Phase 9 work
- Verified Google Play listing before any store CTA
- Future Russian Shift Work surface before RuStore promotion is re-enabled
- Crawler / AI-search readiness review after P0/P1 technical SEO fixes

## Production constraints left unchanged

- No deploy, merge, or metadata change
- Morse pages on this worktree remain a separate unpublished program
- Freemium, privacy, Option B analytics, and Shift Work ads-off decisions remain in force
