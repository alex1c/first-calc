# Targeted SEO review after Morse W5 — 2026-12-07

**Mode:** Review, remediation, and production verification  
**Production:** `https://first-calc.com`  
**Live SHA:** `204bbb53d6857fc6a7026255cd2b41dba190951d`  
**CI / deploy:** `47850977186` / `47853409890`  
**Previous live SHA:** `7e231a07d85aaafb624f2a242a3b892d794f8073`  
**Rollback image:** `sha256:722aeaf6a5ba352455c5a88740212e391c6b1ba56df57b7b8c3552bee4776303` as `first-calc:rollback`  
**Analytics / ads:** Option B Metrika active; Morse ads consent-gated; Shift Work ads off  
**IndexNow:** 40 Morse URLs submitted `2026-12-07T12:33:40.370Z`, HTTP 200. Acceptance is not indexing.  
**Original Qwen audit text:** still unrecovered. See [`2026-12-07-QWEN-SEO-AUDIT.md`](./2026-12-07-QWEN-SEO-AUDIT.md).  
**Prior checklist:** [`2026-12-07-SEO-FINDINGS-VERIFICATION.md`](./2026-12-07-SEO-FINDINGS-VERIFICATION.md)

This review re-checked the actionable SEO checklist against current production after W5. Approved localization, analytics, monetization, and freemium decisions were treated as constraints.

## Findings

| ID | Check | Class | Evidence | Notes |
|---|---|---|---|---|
| R-01 | Original Qwen audit preserved verbatim | **UNVERIFIED** | Recovery record; `Downloads/qwen audit firstcalc.tar` is a project snapshot, not an audit report | Claim-by-claim Qwen wording still cannot be verified |
| R-02 | W5C SHA, Option B, Morse ads, IndexNow documented | **RESOLVED** | Morse STATUS, W5C checkpoint, IndexNow evidence | Already recorded before this review |
| R-03 | Site homepage/calculator hreflang advertises only live locale URLs | **RESOLVED** | `/`, `/es`, `/calculators`, `/es/calculators` emit only `en/ru/es/tr/hi`; sampled advertised URLs returned 200 | Earlier 404 `/pt-BR` and `/de` site-hub alternates are no longer present |
| R-04 | Shift Work hreflang is reciprocal for real equivalents | **RESOLVED** | EN/pt-BR/de hubs and calendars; 48/96 is EN+de only | `/pt-BR/shift-work/schedules/48-96` 404 is intentional national omission |
| R-05 | Legacy percentage hreflang stays EN/RU only | **RESOLVED** | `/percentage-of-a-number` and locale variants advertise only EN/RU | ES/TR/HI URLs still exist; see R-07 |
| R-06 | Morse hreflang covers the 10 shipped locales and excludes Hindi | **RESOLVED** | `/morse-code` ten-locale reciprocal set; `/hi/morse-code` 404 | Matches W4.1/W5 release set |
| R-07 | ES/TR/HI legacy percentage pages are untranslated fallback and still indexable | **CONFIRMED** | `/es|/tr|/hi/percentage-of-a-number` 200, English title/H1/FAQ, self-canonical, no `noindex` | Not in sitemap. Still crawlable if discovered |
| R-08 | ES/TR/HI site hubs mix translated titles with English fallback body | **CONFIRMED** | `/es|/tr|/hi` titles localized, H1 remains `Free Online Calculators & Tools`. `/es|/tr|/hi/calculators` titles remain `Online Calculators` | Hubs are in the sitemap |
| R-09 | Incomplete ES/TR/HI categorized calculators stay non-indexable | **RESOLVED** | `/es/calculators/construction/cement-calculator` `noindex, follow` + EN canonical; ES percentage categorized URL 404 | Matches calculator content-availability gate |
| R-10 | RU categorized percentage policy vs live Russian copy | **CONFIRMED** | `/ru/calculators/math/percentage-of-a-number` has Russian H1/schema, `noindex, follow`, EN canonical | No `locales/ru/calculators/items/percentage-of-a-number.json`. Gate treats missing item file as untranslated |
| R-11 | Legacy vs categorized percentage duplication | **CONFIRMED** | Both URLs 200, self-canonical, both in sitemap | Distinct titles, same intent, no reciprocal canonical |
| R-12 | Sitemap lists a 404 categorized numbers-to-words URL | **CONFIRMED** | Sitemap has `/calculators/everyday/numbers-to-words`; live URL 404. Live tool is `/numbers-to-words` | Registry slug `numbers-to-words` in `everyday` has no categorized route |
| R-13 | Homepage Organization / WebSite schema | **CONFIRMED** | Homepage JSON-LD count 0. `/about` has AboutPage + nested WebSite, no Organization, no canonical | Sitewide entity markup is absent |
| R-14 | Localized Shift Work WebApplication metadata | **CONFIRMED** | pt-BR/de hubs and calendars keep English WebApplication `name`/`description` | Visible title/H1 are localized |
| R-15 | Calculator SoftwareApplication metadata follows localized page copy | **RESOLVED** | RU categorized percentage schema is Russian; EN percentage schema is English | Uses page title/description |
| R-16 | Morse WebApplication metadata is localized | **RESOLVED** | `/es/morse-code` and `/tr/morse-code` schema names/descriptions match localized titles | Not a Shift Work schema defect |
| R-17 | Methodology page is live and states calculation contracts | **RESOLVED** | `/shift-work/methodology` 200, indexable, Article + breadcrumbs | Contracts and limitations are rendered |
| R-18 | Methodology published source / bibliography list | **CONFIRMED** | Headings cover contracts; no Sources/References list. Copy mentions cited sources and IANA | Bibliographic references are not published in the UI |
| R-19 | Shift Work ICS export exists and downloads locally | **RESOLVED** | Hydrated calendar: Export panel, `Download calendar (ICS)`, status `Calendar file downloaded`; file is valid `VCALENDAR` | No reimplementation |
| R-20 | Shift Work Share copies the public tool URL | **RESOLVED** | Share click changed the control to `Link copied`; URL stayed `/shift-work/calendar` | Public Share remains tool-link only |
| R-21 | Shift Work store links on EN/pt-BR/de | **INTENTIONAL** | Calendar HTML has no RuStore or Play URL. Play listings for Shift Work and Morse return 404. Shift Work RuStore listing itself is live | Phase 7D keeps international RuStore off; Play stays unlinked until a verified listing exists |
| R-22 | Morse RuStore promotion and unpublished Play | **INTENTIONAL** | Morse pages link the verified RuStore listing; no Play URL | Matches W5B store decision |
| R-23 | Option B inactive / Morse still vendor-free | **FALSE POSITIVE** | Sampled pages emit `data-analytics-policy="option-b"`; Morse surface is `morse-code` | W5C activated platform-default Morse analytics |
| R-24 | Shift Work advertising is live | **FALSE POSITIVE** | Calendar HTML had no store/ads requirement from this review; W5C production browser check found Shift Work ads scripts absent after advertising consent | `SHIFT_WORK_ADVERTISING_ENABLED=false` remains approved |

## Remediation and production verification (2026-12-07)

Implementation branch: `feature/post-w5-seo-remediation`  
Remediation commits: `9682ddc74e7a88f90c5b5848233a080b9ce4d65a`, `44e391691cf325f0c5c9b40367fdf286b5c3769e`  
Merge: PR [#26](https://github.com/alex1c/first-calc/pull/26) → `204bbb53d6857fc6a7026255cd2b41dba190951d`  
CI on the deployment SHA: [`47850977186`](https://github.com/alex1c/first-calc/actions/runs/47850977186) success  
First deploy attempt [`47852774986`](https://github.com/alex1c/first-calc/actions/runs/47852774986) failed before checkout because the server could not reach GitHub. Production stayed on `7e231a07`.  
Exact-SHA deploy: [`47853409890`](https://github.com/alex1c/first-calc/actions/runs/47853409890) success  
Rollback image: `sha256:722aeaf6a5ba352455c5a88740212e391c6b1ba56df57b7b8c3552bee4776303` as `first-calc:rollback`

| ID | Result | Decision / evidence |
|---|---|---|
| R-07 | **FIXED** | ES/TR/HI legacy landings emit `noindex,follow` and an English canonical because the body is English-equivalent fallback. |
| R-08 | **FIXED** | ES/TR/HI homepage, calculators, tools, learn, and standards hubs emit `noindex,follow`, keep a self-canonical, and are omitted from the sitemap and indexable hreflang. These hubs are mixed/incomplete, not clean English duplicates. |
| R-10 | **DEFERRED INDEXING** | RU categorized percentage has genuine Russian copy in `data/calculators.ts`, but there is no `locales/ru/calculators/items/percentage-of-a-number.json` provenance file. The URL also duplicates `/ru/percentage-of-a-number`. It stays `noindex,follow` with a same-locale legacy canonical. |
| R-11 | **FIXED** | Preferred indexable percentage URL is the legacy landing. `docs/SEO.md` keeps legacy URLs stable; homepage featured tools and the legacy related graph already point there. Categorized `/calculators/math/percentage-of-a-number` stays reachable, `noindex,follow`, canonical to the same-locale legacy URL, and out of the sitemap. No 301 was added, so the catalog URL remains live. |
| R-12 | **FIXED** | Sitemap now emits a categorized calculator URL only when `getCalculatorBySlug()` can resolve it. `/calculators/everyday/numbers-to-words` is gone. Live `/numbers-to-words` remains. |
| R-13 | **FIXED** | Homepage emits Organization + WebSite JSON-LD. `/about` has a self-canonical, Organization markup, and no invented ratings, awards, or authors. Non-English About URLs are English duplicates: `noindex,follow` + EN canonical. |
| R-14 | **FIXED** | Shift Work WebApplication `name`/`description` now come from the same locale SEO dictionaries as page metadata. `inLanguage` is set. |
| R-18 | **FIXED** | Methodology pages publish IANA, ECMA-402/`Intl.DateTimeFormat`, ISO 8601, and RFC 5545 references already required by the Architecture/export contracts. |

Unchanged: 59 Shift Work URLs, 40 Morse URLs, Option B / consent-gated ads architecture, Shift Work ads off, privacy isolation, and unpublished Play listings.

Production verification after deploy:

- Sitemap no longer lists `/calculators/everyday/numbers-to-words`; `/numbers-to-words` is 200 and the categorized URL remains 404
- Legacy EN/RU percentage URLs are indexable and self-canonical; categorized and ES fallback percentage URLs are `noindex,follow`
- Homepage hreflang is EN/RU only; ES homepage is `noindex,follow` with self-canonical
- Homepage Organization/WebSite JSON-LD and About self-canonical are live
- pt-BR/de Shift Work WebApplication schema is localized and includes `inLanguage`
- Methodology Sources section is live
- All 59 Shift Work and 40 Morse sitemap URLs returned 200 without `noindex`
- Option B remains active; Shift Work calendar HTML still has no ads scripts
- Production `/`, `/calculators`, and `/about` return 200 with an internal `/en` rewrite and no redirect loop

## Recommended minimal fixes

The table below is the original review recommendation. Implementation status is recorded above.

| Priority | Fix | Effort | Preserve |
|---|---|---|---|
| P0 | Stop emitting sitemap URL `/calculators/everyday/numbers-to-words`; keep live `/numbers-to-words` | 1–2 h | Do not invent a categorized route unless product wants that URL |
| P0 | Apply incomplete-locale policy to ES/TR/HI legacy landings: `noindex,follow` + EN canonical | 2–3 h | Do not publish English fallback as a translation |
| P1 | Choose one indexable percentage URL: 301 legacy to categorized, or keep legacy and canonical/noindex the duplicate | 2–4 h | Preserve inbound legacy equity; do not delete without a redirect |
| P1 | Localize Shift Work WebApplication `name`/`description` from existing SEO dictionaries | 2–3 h | Keep truthful free-offer markup; no ratings |
| P2 | Add sitewide Organization + WebSite JSON-LD and a self-canonical on `/about` | 2–3 h | No invented ratings, awards, or legal claims |
| P2 | Publish a short methodology source list for already-cited contracts | 2–4 h | Do not invent bibliographic claims |
| P3 | Finish ES/TR/HI hub title/H1 localization, or noindex incomplete hubs until copy is genuine | 3–6 h | International-first does not authorize fallback publication |
| P3 | Confirm RU percentage content provenance, then either add the item file and index, or keep the current noindex gate | 1–2 h | English fallback must not masquerade as translated content |

## Unchanged decisions

- Option B analytics and consent-gated advertising remain platform defaults, with Shift Work ads off
- Freemium remains a later direction
- Morse market locales stay Morse-only
- Shift Work market locales stay Shift Work-only
- Unpublished Google Play listings stay unlinked
- International Shift Work RuStore promotion stays off
