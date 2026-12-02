# Phase 6A — International Localization Planning

**Status:** PHASE 6A COMPLETE — OWNER REVIEWED (Option B approved)  
**Date:** 2026-12-01  
**Branch:** `feature/shift-work-tools`  
**Worktree:** `D:\petProject\first-calc-shift-work`  
**Baseline HEAD:** `744f7ce44fdf71cec5e91ac501ae4ee0b5a31453`  
**Authority:** Owner Phase 6A brief; Phase 0C Implementation Plan Phase 6; D-20261127-03 (**superseded for pt-BR/de timing by D-20261201-26**); STRATEGY International First; Deep Research 2026-11-28  

This phase was **planning and technical audit only**. No mass translation in 6A.

### Owner supersession (recorded after 6A)

**Option B approved (D-20261201-26):** Phase 6 includes pt-BR and de before first production release. Sequence: 6A → 6B architecture → 6C EN/AU → 6D pt-BR → 6E de → 6F gate. Historical D-20261127-03 text preserved; timing of pt-BR/de no longer Phase 9.

---

## 1. Approved Phase 6 scope (do not silently replace)

| Source | Binding guidance |
|---|---|
| Implementation Plan §Phase 6 | EN completeness audit; `Intl`; weekStart; **national-only hreflang/x-default helper adaptation**; no fake EN URLs; `useClientT` loop regressions |
| D-20261127-03 → D-20261201-26 | English-first retained; **pt-BR/de moved into Phase 6** (Option B) |
| STRATEGY | International First; national pages without fake EN URLs |
| ROADMAP | Phase 6 subdivision 6A–6F |
| SEO_AEO_GEO | Hreflang only for real equivalents; no invented volumes/KD/traffic |
| Deep Research 2026-11-28 | Qualitative market order (**hypothesis**): EN → AU/FIFO EN vertical → pt-BR → de → fr → es → pl → it |

**Classification reminder:** research findings ≠ approved publication quotas. Page counts ~15–20 per market are **estimates**.

---

## 2. Technical localization audit

### 2.1 Site locales and URLs (reusable)

| Item | Current state |
|---|---|
| Site locales | Exactly `en`, `ru`, `es`, `tr`, `hi` (`lib/i18n.ts`) |
| URL rule | EN omits `/en`; others use `/<locale>/…` (middleware rewrite) |
| Shift Work routes | Under `app/(privacy)/[locale]/shift-work/**` |
| Locale gate | Implemented pages call `notFound()` when `params.locale !== 'en'` |
| Registry | All implemented pages: `availableLocales: ['en']`, `hreflangPolicy: 'en-only'`, release-controlled `indexabilityPolicy` |

**Gap:** Site has ru/es/tr/hi chrome, but Shift Work has **no** non-EN dictionaries or routes. Privacy root is compatible with future `/ru/shift-work/…` etc., provided registry `availableLocales` and page gates expand together.

### 2.2 Dictionaries and hardcoded strings

| Surface | State |
|---|---|
| `locales/en/shift-work/ui.json` | Present — calendar / persistence / export / profession UI |
| `locales/*/shift-work/**` (non-EN) | **Absent** |
| SEO titles/descriptions | Mostly `titleFallback` / `descriptionFallback` English strings in registry; `titleKey` exists but EN SEO namespace for Shift Work is incomplete vs fallbacks |
| SSR marketing copy | Pattern landings / methodology / compare / Days Off Together — substantial **hardcoded English** in `page.tsx` files |
| Days Off Together UI | Mix of `useClientT` + many hardcoded English labels/status strings |
| Share / export text builders | English tool names and summary lines (`lib/share`, export model) |

**Reusable:** `loadNamespaces` / `useClientT` with EN fallback (must remain **visible** fallback, never silent masquerade).  
**Gap:** No Shift Work namespace parity outside EN; SSR content not dictionary-driven.

### 2.3 Metadata, hreflang, sitemap, indexability

| Item | State |
|---|---|
| Canonical | `localeUrl(locale, route)` — correct EN shape |
| Hreflang | `languageAlternates(route, availableLocales)`; `national-only` policy returns **no** languages until real pages exist |
| x-default | Site helper currently points x-default at **English** same-path URL — Architecture §13 notes future **adaptation** for national-only pages without EN |
| Sitemap | Shift Work excluded until release-approved + indexability gates |
| Robots | Unreleased / non-indexable → `noindex,nofollow` |

**Phase 6 prerequisite (design):** adapt `localizedContentMetadata` / alternates for national-only pages so nonexistent EN/`x-default` targets are never emitted.

### 2.4 Formatting, week start, PDF, export, persistence

| Item | State | Gap |
|---|---|---|
| Civil dates / TZ | Domain uses IANA + ICU `Intl.DateTimeFormat` (often `en-US` pattern for parts) | Locale-aware display formatting for UI strings |
| weekStart | Domain supports `0` \| `1`; factories default **Monday-first** | Market default (US Sunday-first) not productized as preference |
| Numbers / hours | Mostly plain JS formatting in UI | Need `Intl.NumberFormat` per locale for display |
| PDF | Self-hosted **Noto Sans**; 5B spike accepted DE + pt-BR characters | Still English copy in PDF body; font coverage OK for first BR/DE wave |
| ICS/CSV | Locale-neutral data; English headers/labels in CSV | Localize headers when shipping non-EN tools |
| Share | Public tool URL is locale-aware helper; summary text English | Localize share templates with public-only URLs |
| Persistence | Single workspace key; locale-agnostic JSON | Compatible across locales; **do not** fork storage per locale |

### 2.5 Navigation / internal links

Shift Work hub links and `HardNavLink` paths are absolute site paths without locale prefix (correct for EN). Non-EN will need `localePath` consistently. Site nav already localizes for ru/es/tr/hi but Shift Work entry still leads to EN-only content.

### 2.6 Audit summary — reusable vs gaps

**Reusable now:** App Router `[locale]` + privacy root; registry release/index/hreflang fields; namespace loader + client `t`; Noto Sans PDF font; persistence envelope; comparison/export engines (locale-agnostic math).

**Must build before non-EN publication:** Shift Work dictionaries (ui + seo/content); remove/replace hardcoded SSR/UI English; locale gates + `availableLocales`; national-only hreflang helper; Intl display helpers; translation QA; privacy/noindex regression on every new locale path.

---

## 3. Market prioritization (research-backed, no invented volumes)

### Evidence classes

| Class | Meaning |
|---|---|
| **Confirmed product decision** | DECISIONS / ROADMAP / Phase 0C |
| **Qualitative research finding** | Deep Research competitor/terminology observations |
| **Hypothesis / recommended order** | Research editorial recommendation — needs owner INCLUDE |
| **Unverified** | Keyword volumes, KD, traffic — **not** in deposited package |

### Markets

| Market | Locale code | Evidence class | Role vs Phase 6 |
|---|---|---|---|
| US / UK / Canada English | `en` (single EN surface) | Confirmed — English-first | **Phase 6 core:** EN completeness; country-aware copy only where entity differs (not mirror sites) |
| Australia FIFO | `en` vertical | Confirmed product (Phase 4 FIFO done); research AU demand | **Phase 6 enrichment (EN):** terminology/editorial; no separate `en-AU` locale unless owner adds locale |
| Brazil | **`pt-BR` (not in site locales today)** | Decision: Phase 9; research: escala 12x36 / plantão / 6x1 | **Later wave** unless owner expands Phase 6 + adds locale |
| Germany | **`de` (not in site locales)** | Decision: Phase 9; research: Schichtkalender / Dienstplan / Kontischicht | **Later wave** unless owner expands |
| France | `fr` (not in site locales) | Research next wave | After BR/DE |
| Spain | Site has `es` (LatAm/ES generic) | Research: turnos / cuadrante; site `es` ≠ automatic Shift Work | Later; do not treat existing `es` chrome as Shift Work readiness |
| Poland | `pl` (not in site locales) | Research mobile apps / grafik zmianowy | Later |
| Italy | `it` (not in site locales) | Research weaker than DE/BR | Later |
| Site `ru` / `tr` / `hi` | Existing site locales | No Shift Work research package prioritizing them | **English-only Shift Work for now** (no automatic SW translation) |

**Recommended strategic order (research hypothesis, aligned with decisions):**  
1) Phase 6 EN completeness + intl architecture  
2) EN Australia FIFO editorial depth (already have tools)  
3) Phase 9 (or owner-expanded Phase 6B+): **pt-BR** then **de**  
4) fr → es → pl → it after local pattern validation  

---

## 4. Localized page matrix (24 implemented pages)

**Legend — wave**

| Wave | Meaning |
|---|---|
| **W0** | Phase 6 technical/EN completeness (same EN URLs) |
| **W1** | First non-EN publication candidates (pt-BR / de) — **blocked until owner expands beyond Phase 9 deferral + locale addition** |
| **W2** | Later non-EN (fr/es/pl/it/…) |
| **EN-only** | Keep English; no localization now |
| **Blocked** | Needs domain/market validation or not implemented |

All proposed non-EN URLs remain **privacy-isolated + noindex** until release gate. EN paths omit `/en`.

### 4.1 Hub, tools, methodology

| ID | EN route | Intent / terminology notes | Wave | Market adaptation | Calc support | Missing domain | Proposed localized URL (when approved) | Hreflang eligible when |
|---|---|---|---|---|---|---|---|---|
| SW-001 | `/shift-work` | Hub — “plan life around shifts” | W0 then W1 | Local product name/positioning | N/A | — | `/pt-BR/shift-work`, `/de/shift-work` | Real locale pages exist |
| SW-002 | `/shift-work/calendar` | Primary interactive calendar | W0 / W1 | weekStart default; labels | Full EN engine | — | `/…/calendar` | Same |
| SW-003 | `/shift-work/calendar-2027` | Seasonal year page | W0; W1 selective | Year utility local | Engine year view | New years need approval | `/…/calendar-2027` | Same |
| SW-SCH-INDEX | `/shift-work/schedules` | Pattern index | W0 / W1 | Local pattern names | N/A | Local pattern set | `/…/schedules` | Same |
| SW-METHODOLOGY | `/shift-work/methodology` | Trust / AEO | W0 / W1 | Careful legal tone | Engine definitions | — | `/…/methodology` | Same |
| SW-COMPARE-SCHEDULES | `/shift-work/compare-schedules` | Public pattern compare ≠ DOT | W0 / W1 | Local examples | Shared examples | Local presets | `/…/compare-schedules` | Same |
| SW-DAYS-OFF-TOGETHER | `/shift-work/tools/days-off-together` | Personal comparison (5C/5E) | W0 / W1 | High moat; research-backed | Full compare engine | — | `/…/tools/days-off-together` | Same |
| SW-TOOL-AM-I-WORKING | `/shift-work/tools/am-i-working` | Registry candidate | **Blocked / deferred** | Standalone deferred (D-20261128-15) | Integrated in calendar | Distinct landing | — | N/A until implemented |
| SW-RESEARCH-HUB | `/shift-work/research` | Future research | **Blocked** | — | — | Content program | — | N/A |

### 4.2 Verified pattern landings (EN)

| ID | EN route | Local intent notes | Wave | Adaptation | Calc | Missing | Localized URL later | Hreflang |
|---|---|---|---|---|---|---|---|---|
| SW-SCH-2-2 | `…/2-on-2-off` | Generic on/off | W0; W1 select markets | Native name | Preset verified | — | slug may stay numeric or localize carefully | Only true equivalents |
| SW-SCH-3-3 | `…/3-on-3-off` | Same | W0 / W1 | Same | Verified | — | Same | Same |
| SW-SCH-4-4 | `…/4-on-4-off` | Same; ES research mentions 4x4 | W0 / W2 es | Terminology | Verified | — | Same | Same |
| SW-SCH-5-2 | `…/5-on-2-off` | Common EN | W0 / W1 | Same | Verified | — | Same | Same |
| SW-SCH-7-7 | `…/7-on-7-off` | FIFO-adjacent | W0 + AU EN | Link FIFO hub | Verified | — | Same | Same |
| SW-SCH-14-14 | `…/14-on-14-off` | FIFO swing | W0 + AU EN | FIFO vocabulary | Verified | — | Same | Same |
| SW-SCH-21-21 | `…/21-on-21-off` | Long swing | W0 + AU EN | Same | Verified | — | Same | Same |
| SW-SCH-28-28 | `…/28-on-28-off` | Long swing | W0 + AU EN | Same | Verified | — | Same | Same |
| SW-SCH-24-48 | `…/24-48` | Fire/EMS | W0; DE/PL later | Crew labels local | Verified | Local crew conventions | Same | Same |
| SW-SCH-48-96 | `…/48-96` | Fire/EMS | W0; later | Same | Verified | Same | Same | Same |
| SW-SCH-24-72 | `…/24-72` | Fire/EMS | W0; later | Same | Verified | Same | Same | Same |

**Brazil-specific patterns (not in catalog):** escala **12x36**, **6x1**, **5x2** (as BR plantão framing) — **Blocked** as releasable presets until verified sources + owner INCLUDE. Do **not** invent presets. Until then: EN-only custom drafts / future national templates only after validation.

**Germany-specific:** Kontischicht / Wechselschicht / Früh-/Spät-/Nachtschicht terminology — editorial + template validation **Blocked** as new presets; DE UI can start with verified universal patterns + custom editor.

### 4.3 Profession hubs/tools

| ID | EN route | Wave | Notes |
|---|---|---|---|
| SW-FF-HUB / SW-FF-TOOL | `/firefighter`, `/firefighter/calendar` | W0; W1 selective | UK/US crew framing; DE/PL fire services need local validation before claiming equivalence |
| SW-NU-HUB / SW-NU-TOOL | `/nurse`, `/nurse/calendar` | W0; W1 selective | D/E/N templates are planning conventions — localize labels carefully |
| SW-FIFO-HUB / SW-FIFO-TOOL | `/fifo`, `/fifo/calendar` | **W0 AU EN priority** | Already implemented; research AU competitors (FIFO Clock, FlyInFlyOut). pt-BR/de FIFO less primary than 12x36 / Schicht |

### 4.4 Classification counts (planning)

| Class | Approx. page handling |
|---|---|
| **First-wave (Phase 6)** | All **24 EN pages** stay; focus **EN completeness** + architecture for ~24 dictionary/SSR surfaces; AU FIFO editorial on FIFO + long-swing subset (**~6–8** pages deepened, still EN) |
| **Later-wave (Phase 9 / owner-expanded)** | Target **~15–20** true equivalents for pt-BR and de hubs/tools/methodology/DOT/calendar + selected patterns — **not** automatic 24×N |
| **English-only for now** | Site locales ru/es/tr/hi Shift Work; fr/pl/it until research+locale |
| **Blocked pending validation** | Am I Working standalone; Research hub; BR 12x36/6x1/5x2 presets; DE Kontischicht presets; Panama/Pitman/DuPont |

**Do not assume every page in every language.**

---

## 5. Implementation roadmap (bounded stages)

Aligned with approved Phase 6 wording; publication of pt-BR/de remains **Phase 9** unless owner expands.

### Stage 6A — Planning (this deliverable)

- Evidence-based plan + matrix + owner decision list.  
- **Status:** complete (review).

### Stage 6B — EN completeness & international architecture (recommended first implementation)

**Technical prerequisites**

1. Audit/extract all hardcoded Shift Work UI + SSR strings into namespaces (`shift-work/ui`, `shift-work/seo` / page content).  
2. Design/adapt **national-only hreflang + x-default** helpers (Architecture §13).  
3. `Intl` display helpers (dates, numbers) + optional weekStart preference plumbing.  
4. Regression: `useClientT` no state loops; privacy/noindex; sitemap exclusion; persistence unchanged across locale chrome.  
5. PDF/share: confirm Noto coverage; keep English until non-EN tools ship.

**Editorial**

- EN copy pass for hub, methodology, FIFO AU vocabulary consistency.  
- No new presets.

**Quality gates**

- i18n key parity for new namespaces; no silent EN masquerade.  
- Unit + Playwright privacy/calendar/export/DOT regressions.  
- SEO: still noindex until release; no fake alternates.

**Git checkpoint:** after 6B acceptance (suggested Checkpoint #17).

### Stage 6C — Owner-optional acceleration (requires DECISIONS)

Only if owner expands Phase 6 to include national publication prep:

1. Add site locales `pt-BR` and/or `de` (or map carefully — **pt-BR ≠ site `es`**).  
2. First-wave page set (proposal): hub, calendar, methodology, schedules index, DOT, FIFO hub/tool (EN-AU already), plus **only** patterns with verified local intent.  
3. Native terminology; legal/CLT claims **out of scope** without primary sources.  
4. Still noindex/privacy until release gate.

Otherwise defer to **Phase 9**.

### Stage 9 (approved deferred) — pt-BR / de publication

- Full national clusters; hreflang reciprocity; sitemap when release-approved.  
- Pattern validation for 12x36 / German continuous shifts before releasable catalog entries.

### Translation quality gates (any non-EN wave)

- Native review (not MT-only).  
- Mobile overflow check.  
- Terminology glossary (Schicht vs Dienstplan; escala vs plantão; FIFO R&R).  
- Visible EN fallback marking if incomplete.  
- Functional parity: calendar, overrides, persistence, export, DOT.

### SEO / AEO / GEO acceptance (localized)

- Unique localized title/description/H1.  
- Self-canonical; reciprocal hreflang only for real equivalents.  
- No thin translated clones; engine-backed claims preserved.  
- Remain noindex until owner release/indexing gate.

### Remaining research gaps (explicit)

1. Quantitative demand for pt-BR vs de priority (unverified volumes).  
2. Primary Brazilian legal sources before any CLT copy.  
3. Verified definitions for 12x36 / 6x1 / 5x2 as releasable presets.  
4. German Kontischicht / local fire-service crew maps.  
5. Whether site `es` should ever host Shift Work or wait for es-ES research.  
6. Whether `en-AU` / `en-GB` locale split is ever warranted (default: single EN).  
7. weekStart product default by market.

---

## 6. Decisions requiring owner approval

| ID | Question | Default if undecided |
|---|---|---|
| O-6A-1 | Keep Phase 6 = EN completeness + hreflang architecture only (pt-BR/de in Phase 9)? | **Superseded — Option B / D-20261201-26** |
| O-6A-2 | Expand Phase 6 to implement pt-BR and/or de page waves? | **Yes — Option B** (6D/6E) |
| O-6A-3 | Add `pt-BR` / `de` as routable market locales? | **Yes in 6B** (`shiftWorkMarketLocales`; not chrome `siteLocales`) |
| O-6A-4 | First non-EN page set size (hub+tools only vs +patterns)? | Still open — ~15–20 estimate |
| O-6A-5 | Authorize research spike for BR 12x36 / DE Kontischicht verification? | Separate INCLUDE |
| O-6A-6 | Productize weekStart preference (US Sunday-first)? | Pref fields in 6B; UI wiring later |
| O-6A-7 | Localize FIFO as EN-AU vertical only in 6C? | **Recommended yes** |

---

## 7. Constraints preserved

- All **24** existing English pages and Phase 5 functionality preserved.  
- No mass translation / new routes / new dependencies / new presets in 6A.  
- Localized pages (when built) stay **privacy-isolated, noindex, sitemap-excluded** until approved release.  
- No invented keyword volumes or competition scores.  
- No early B2B expansion.

---

**STATUS: PHASE 6A COMPLETE — READY FOR OWNER REVIEW**
