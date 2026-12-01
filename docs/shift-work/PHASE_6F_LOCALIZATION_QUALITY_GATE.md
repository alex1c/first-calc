# Phase 6F — International Localization Quality Gate

**Status:** ACCEPTED — Phase 6 COMPLETE (Checkpoint #21)  
**Date:** 2026-12-01  
**Branch:** `feature/shift-work-tools`  
**Worktree:** `D:\petProject\first-calc-shift-work`  
**Baseline / Checkpoint #20:** `6a4523014f912dd4fb8ef790da624c519e0bfba7`  
**Authority:** Owner Checkpoint #20 + Phase 6F / 6F.1 briefs; D-20261201-26 Option B  
**Companion:** [`PHASE_6F_NATIONAL_PATTERN_PROPOSALS.md`](./PHASE_6F_NATIONAL_PATTERN_PROPOSALS.md)

This gate consolidates editorial, SEO/AEO/GEO, cross-language functionality, export, responsive/a11y, and privacy checks across **all 59** implemented page×locale combinations. It does **not** claim native-speaker certification or formal WCAG certification. Indexing remains off.

---

## 1. Checkpoint #20

Part A completed before Phase 6F implementation:

| Field | Value |
|---|---|
| Commit | `feat(shift-work): introduce German localization` |
| SHA | `6a4523014f912dd4fb8ef790da624c519e0bfba7` |
| Local HEAD | equals `origin/feature/shift-work-tools` |

---

## 2. Inventory (exact counts)

| Locale | Implemented pages |
|---|---|
| EN | **24** |
| pt-BR | **17** |
| de | **18** |
| **Page×locale combinations** | **59** |

Unavailable locale/page pairs and calculator market routes under `/pt-BR` / `/de` continue to **404**. National presets (BR 12×36 / 6×1 / BR 5×2 pack; DE Kontischicht) remain **blocked** — see national proposals companion.

---

## 3. Findings and material fixes

| Area | Finding | Fix |
|---|---|---|
| Profession hubs | Firefighter / Nurse hub CTAs and pattern links hard-coded English `/shift-work/...` paths | Locale-aware `resolveShiftWorkLocalePath` + localized CTA/link copy in `firefighter/page.tsx` and `nurse/page.tsx` |
| Breadcrumbs (6F) | Home crumb always English “Home” on pt-BR/de | Locale labels **Início** / **Start** |
| Breadcrumbs (6F.1) | Intermediate trail segments still English registry fallbacks | `resolveShiftWorkBreadcrumbLabel` reads SEO dictionary `*.breadcrumb` for EN/pt-BR/de; shared by visible crumbs + BreadcrumbList JSON-LD + related links |
| Editorial | Dictionary leaf-key parity EN↔pt-BR↔de for UI/SEO | Confirmed via gate unit tests; no missing Shift Work keys |
| National presets | Risk of silent unblock | Explicit blocked assertions + decision package (DEFER/REJECT); 6F.1 clarifications |

---

## 4. Localization acceptance matrix

| Gate | EN | pt-BR | de | Verdict |
|---|---|---|---|---|
| Dictionary leaf parity (UI/SEO) | baseline | pass | pass | **PASS** |
| Chrome (nav/footer/common) | site | present | present | **PASS** |
| HTTP 200 on implemented routes | 24/24 | 17/17 | 18/18 | **PASS** |
| `html[lang]` on representative pages | en | pt-BR | de | **PASS** |
| Unique title/description/H1 (registry + SSR) | pass | pass | pass | **PASS** |
| Self-canonical + reciprocal hreflang + x-default | pass | pass | pass | **PASS** |
| Unavailable combinations → 404 | n/a | pass | pass | **PASS** |
| Calculator market isolation (no accidental pt-BR/de) | n/a | 404 | 404 | **PASS** |
| noindex + sitemap exclusion | pass | pass | pass | **PASS** |
| Privacy surface / tracking disabled | pass | pass | pass | **PASS** |
| Language switch + week-start preference | pass | pass | pass | **PASS** |
| Localized PDF source URLs | pass | pass | pass | **PASS** |
| Mobile overflow (320 / 390 DE calendar) | — | — | pass | **PASS** |
| National presets unpublished | pass | pass | pass | **PASS** |

**Overall Phase 6F localization gate:** **PASS** for owner review (no indexing activation).

---

## 5. International SEO / AEO / GEO

Verified across the 59 combinations (unit metadata builders + Playwright HTTP sweep):

- Robots: `index: false`, `follow: false`; HTML contains `noindex`.  
- Canonicals under `https://first-calc.com` without `/en/`.  
- Alternates only for `availableLocales`; `x-default` = English.  
- FIFO / long-swing / missing market pages remain gated (null locale resolve → 404).  
- No raw `shift-work.ui.` / `__MISSING_KEY__` leakage in SSR HTML samples.  
- Sitemap eligibility remains false for all Shift Work SEO pages.

No indexing flip. Phase 7 owns monetization / analytics introduction.

---

## 6. Cross-language functionality (representative)

Covered by gate unit + Playwright (and prior Phase 5/6 contracts, not re-audited wholesale):

- Language switch EN ↔ de ↔ pt-BR on calendar equivalents; EN-only FIFO → market hub fallback.  
- Explicit week-start preference preserved across three-language switches.  
- Locale-default week-start: EN Sunday (0); pt-BR/de Monday (1) for **new** prefs.  
- Calculation semantics locale-independent (nominal/elapsed fixture).  
- ICS UID stability / CSV injection / backup invalid rejection remain covered by existing Phase 5 suites (not re-run exhaustively beyond export unit suite in full vitest).

Hard document navigation / unsaved-state contracts remain those accepted in Phase 5E — no regression observed in representative language-switch flows.

---

## 7. Exports and sharing

Playwright generated samples under `qa-artifacts/phase-6f/`:

| Sample | Needle |
|---|---|
| `sample-calendar-en.pdf` | `first-calc.com/shift-work/calendar` |
| `sample-calendario-pt-BR.pdf` | `first-calc.com/pt-BR/shift-work/calendario` |
| `sample-schichtkalender-de.pdf` | `first-calc.com/de/shift-work/schichtkalender` |

PDF binaries start with `%PDF`. Localized public source links are clickable in the generated files. No internal test strings observed in these samples. Accent / umlaut / ß rendering relies on the Noto Sans export stack from Phase 5B (unchanged).

---

## 8. Responsive and accessibility (representative)

- DE Schichtkalender at **320px** and **390px**: no horizontal document overflow; screenshots archived.  
- Keyboard language switch and week-start controls exercised in Playwright.  
- Calendar color is not the sole indicator (existing legend / text labels from prior phases).  
**No formal WCAG certification claimed.**

---

## 9. Privacy

Representative network probes on EN / pt-BR / de hubs:

- `meta[name="first-calc-tracking"]=disabled`  
- `window.ym` absent  
- No Metrika / Ads / GTM / DoubleClick request URLs  

All 59 combinations remain on the privacy-isolated architecture with noindex. Personal schedule data is not placed in public URLs by Share First contracts. Phase 7 remains responsible for any future safe monetization.

---

## 10. National pattern proposals

See [`PHASE_6F_NATIONAL_PATTERN_PROPOSALS.md`](./PHASE_6F_NATIONAL_PATTERN_PROPOSALS.md).

| Pattern | Recommendation |
|---|---|
| BR 12×36 | **DEFER** |
| BR 6×1 | **DEFER** |
| BR 5×2 national pack | **REJECT** (keep international `5-on-2-off`) |
| DE Kontischicht variants | **DEFER** |

**No presets unblocked or published in Phase 6F.**

---

## 11. Verification totals

### Phase 6F gate

| Check | Result |
|---|---|
| Full unit suite | **468** passed; **1** performance smoke failed in full run then **passed** in isolation (see §11.1) |
| Phase 6F unit gate | **12** passed (later **13** after 6F.1 breadcrumb assertions) |
| Playwright Phase 6F | **8** passed (59-route HTTP + SEO/privacy/CTA/week-start/PDF/mobile) |
| Lint | pass (pre-existing unrelated `react/no-unescaped-entities` warnings) |
| i18n:validate | pass with pre-existing site-locale warnings (es/tr/hi) |
| Production build | pass (standalone refreshed before 6F e2e) |
| `npx tsc --noEmit` | pass |

### Phase 6F.1 targeted

| Check | Result |
|---|---|
| `phase6f-localization-quality-gate.test.ts` | **13** passed (intermediate crumb trails) |
| `phase1b2` NY year smoke (isolated) | **passed** (~780 ms wall in isolation recheck) |
| `npx tsc --noEmit` | **pass** |

Artifacts: `qa-artifacts/phase-6f/` (PDF samples + viewport screenshots). Generated QA artifacts are **not** for commit.

### 11.1 Performance smoke stability (6F.1)

| Observation | Value |
|---|---|
| Test | `phase1b2-fixes` — New York daily 8h year projection &lt; **2500** ms |
| Full-suite failure | ~**2816** ms (failed threshold) during concurrent suite load |
| Isolated recheck (6F) | **passed** |
| Isolated recheck (6F.1) | **passed** (~780 ms) |
| Threshold change | **None** — threshold kept at 2500 ms |

**Verdict:** evidence indicates **machine-load / suite-contention sensitivity**, not a product performance regression from Phase 6 localization. FormatToParts call-count gate was not the failing assertion. Do not weaken the wall-clock threshold solely to green the full suite under load.

---

## 12. Remaining limitations

1. No native-speaker certification; no formal WCAG certification.  
2. National presets remain blocked pending separate owner INCLUDE (see clarified DEFER/REJECT package).  
3. All Shift Work pages stay **noindex** / sitemap-excluded until a release gate.  
4. Full-suite performance smoke can contend with machine load; isolated recheck is authoritative for that gate without threshold weakening.  
5. Phase 7+ analytics/monetization not started.

---

## 13. Decisions requiring owner approval

1. Final Phase 6 acceptance (6F + 6F.1) → authorize combined localization commit.  
2. Accept national pattern recommendations (DEFER / REJECT) without unblocking presets.  
3. Phase 6 parent **COMPLETE** → Phase 7 brief when ready.  
4. No merge, deploy, or indexing without explicit owner command.

---

## 14. Readiness for Phase 6 closure

Phase 6F gate + Phase 6F.1 closure (breadcrumb dictionary wiring, performance evidence, national clarifications) are **complete for final Phase 6 acceptance**. **Do not commit, merge, deploy, or index in this handoff.**

**STATUS line:** Phase 6 COMPLETE at Checkpoint #21 — see `STATUS.md`
