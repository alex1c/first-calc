# Phase 8A–8B — Release Readiness Report

**Status:** PHASE 8D.1 COMPLETE — MAIN CI GREEN — READY FOR MANUAL PRODUCTION DEPLOYMENT  
**Manual deploy SHA:** `66bff5d00c72508068503411394cadbd5df687f8`  
**Date:** 2026-12-02  
**Branch:** `feature/shift-work-tools`  
**Worktree:** `D:\petProject\first-calc-shift-work`  
**Baseline HEAD (Checkpoint #26 tip):** `9e1410d1db3b64d21aac53ce67a9e3b95c70e7f9`  
**Checkpoint #27 immutable RC:** `bece09f7acfa2f61d05ac888af13b2bfd6fe7bac`  
**Tip at 8C.1 start:** `8924d454da5c69c57c8685a1ff16198bdf410021`  
**Checkpoint #28 final immutable RC:** `ce74a4f564678b45d84e34fa8700da994f136773`  
**merge-base with `origin/main`:** `73ce02abf450de27af78592f00cac61cc687c656` (= `origin/main`; feature contains main)

**Verdict:** Scenario B product/privacy remains release-ready under noindex. Independent Phase 8C audit recorded a **deploy NO-GO** ([`PHASE_8C_INDEPENDENT_AUDIT.md`](./PHASE_8C_INDEPENDENT_AUDIT.md)); Phase 8C.1 remediates controlled SHA deploy, rollback, and DE/pt-BR Home breadcrumbs ([`PHASE_8C1_RELEASE_REMEDIATION.md`](./PHASE_8C1_RELEASE_REMEDIATION.md)). Indexing, merge, controlled deploy, Shift Work analytics/ads, and Scenario B public go-live remain **owner-gated**.

Companion checklist: [`PHASE_8_RELEASE_CHECKLIST.md`](./PHASE_8_RELEASE_CHECKLIST.md)

---

## 1. Governance baseline

| Item | Result |
|---|---|
| AGENTS / PROJECT_STRATEGY / FREEMIUM / shift-work STRATEGY–BACKLOG | Read; Product First → Market First → SaaS Later preserved |
| Scenario B (D-20261202-11/12) | Shift Work analytics **off**; advertising **off**; global prior opt-in Consent Manager; consent cannot override SW flags |
| Phase 7 audits | 7E.3 gate + Checkpoint #26 accepted; residual same-origin storage risk preserved |
| Unrelated worktrees | Not modified |
| Strategic decisions | Preserved; no scope expansion |

---

## 2. Release inventory (59 page×locale)

**Counts:** EN **24** + pt-BR **17** + de **18** = **59**  
**Registry status:** all `implemented` (none `release-approved`)  
**Indexability:** all **noindex**; sitemap eligibility **false** for every combination  
**Candidates excluded from release:** `SW-TOOL-AM-I-WORKING`, `SW-RESEARCH-HUB` (not linked from public hub)

### English (24)

| ID | Path | Kind |
|---|---|---|
| SW-001 | `/shift-work` | hub |
| SW-002 | `/shift-work/calendar` | tool |
| SW-003 | `/shift-work/calendar-2027` | year-calendar |
| SW-SCH-INDEX | `/shift-work/schedules` | schedule-index |
| SW-SCH-2-2 | `/shift-work/schedules/2-on-2-off` | schedule-pattern |
| SW-SCH-3-3 | `/shift-work/schedules/3-on-3-off` | schedule-pattern |
| SW-SCH-4-4 | `/shift-work/schedules/4-on-4-off` | schedule-pattern |
| SW-SCH-5-2 | `/shift-work/schedules/5-on-2-off` | schedule-pattern |
| SW-SCH-7-7 | `/shift-work/schedules/7-on-7-off` | schedule-pattern |
| SW-SCH-14-14 | `/shift-work/schedules/14-on-14-off` | schedule-pattern |
| SW-SCH-21-21 | `/shift-work/schedules/21-on-21-off` | schedule-pattern |
| SW-SCH-28-28 | `/shift-work/schedules/28-on-28-off` | schedule-pattern |
| SW-SCH-24-48 | `/shift-work/schedules/24-48` | schedule-pattern |
| SW-SCH-48-96 | `/shift-work/schedules/48-96` | schedule-pattern |
| SW-SCH-24-72 | `/shift-work/schedules/24-72` | schedule-pattern |
| SW-FF-HUB | `/shift-work/firefighter` | profession |
| SW-FF-TOOL | `/shift-work/firefighter/calendar` | profession |
| SW-NU-HUB | `/shift-work/nurse` | profession |
| SW-NU-TOOL | `/shift-work/nurse/calendar` | profession |
| SW-FIFO-HUB | `/shift-work/fifo` | profession |
| SW-FIFO-TOOL | `/shift-work/fifo/calendar` | profession |
| SW-METHODOLOGY | `/shift-work/methodology` | methodology |
| SW-COMPARE-SCHEDULES | `/shift-work/compare-schedules` | compare-patterns |
| SW-DAYS-OFF-TOGETHER | `/shift-work/tools/days-off-together` | tool |

### Brazilian Portuguese (17)

Localized paths under `/pt-BR/…` for: hub, calendar, calendar-2027, schedules index, 2/3/4/5/7-on-off, 24-48, firefighter hub+calendar, nurse hub+calendar, methodology, compare-schedules, days-off-together.  
**Not in pt-BR matrix (EN-only by design):** 14/21/28-on-off, 48-96, 24-72, FIFO hub+tool.

### German (18)

Localized paths under `/de/…` for: hub, calendar, calendar-2027, schedules index, 2/3/4/5/7-on-off, 24-48, **48-96**, firefighter hub+calendar, nurse hub+calendar, methodology, compare-schedules, days-off-together.  
**Not in de matrix (EN-only by design):** 14/21/28-on-off, 24-72, FIFO hub+tool.

### Indexing readiness note

None of the 59 combinations is genuinely ready for **indexing** until owner flips `releaseStatus` → `release-approved` (and year-conditional rules for annual pages). They are product-ready under **noindex** Scenario B.

---

## 3. Product QA results

Representative journeys verified via Playwright Shift Work suites (chromium + mobile-chrome for 3E.3) after Phase 8 selector/contract maintenance:

| Journey | Result |
|---|---|
| First visit / hub | Pass — SSR H1, privacy surface, no vendors |
| Standard schedule configuration | Pass |
| Custom cycles (mutate draft → Apply) | Pass — unchanged Apply remains intentional no-op |
| Month / year navigation | Pass (calendar suites) |
| Shift overrides / cancel assignment | Pass |
| Overnight / DST / timezone | Covered by unit fixtures + calendar projection contracts |
| Work statistics | Pass (calendar / profession / DOT) |
| Am I Working (in-tool) | Pass — no standalone candidate page |
| Saved schedule persistence | Pass (5A) |
| JSON backup / restore | Pass (5A/5E) |
| PDF / CSV / ICS / print / share | Pass (5B); tool Share vs Share results disambiguated in e2e |
| Independent schedule comparison | Pass (compare-schedules ≠ Days Off Together) |
| Professional templates (FF / nurse / FIFO) | Pass (4B–4D) |
| Desktop + mobile + 320px overflow smoke | Pass (3E.3) |
| Keyboard focus cues (hub) | Pass |
| EN / de / pt-BR launch locales | Pass (6F + 7E.3 privacy disclosures) |

**Calculations:** unit suite green (512); domain engine not redesigned.

---

## 4. Privacy and consent (Scenario B gate)

| Check | Result |
|---|---|
| `SHIFT_WORK_ANALYTICS_ENABLED` | `false` |
| `SHIFT_WORK_ADVERTISING_ENABLED` | `false` |
| Global prior opt-in Consent Manager | Present on tracked + privacy roots |
| Consent cannot override SW flags | Confirmed (policy + 7E.2/7E.3 e2e) |
| Local persistence preserved across consent | Pass |
| Dual-root + hard navigation | Pass — Metrika drops on Shift Work hard nav |
| Intercepted vendor requests on SW | Zero after accept-all on tracked |
| Localized privacy disclosures EN/de/pt-BR | Pass |
| Residual same-origin storage risk | Documented; **not** claimed isolated |

**Scenario B public release still requires explicit owner approval.**

---

## 5. SEO / AEO / GEO gate

Verified against Phase 3 strategy and 3E.3 / 6F contracts (still **noindex**):

| Requirement | Result |
|---|---|
| SSR meaningful content without JS | Pass |
| Unique titles / descriptions | Pass across implemented EN set |
| One H1 + heading hierarchy samples | Pass |
| Definitions / direct answers / examples | Pass on pattern + methodology samples |
| Methodology / assumptions / sources | Pass |
| Semantic tables where applicable | Pass |
| Internal links → implemented only | Pass; candidates not in hub |
| Canonical absolute production-style | Pass |
| Reciprocal hreflang + x-default | Pass — mirrors `availableLocales` (+ x-default → EN) |
| Breadcrumbs + BreadcrumbList JSON-LD | Pass |
| Sitemap excludes `/shift-work` | Pass |
| Robots meta noindex on SW | Pass |
| HTTP 200 on all 59 combinations | Pass (6F e2e) |
| No soft-404 / no personal data in indexable URLs | Pass |
| No infinite year URL generation | Preserved annual lifecycle |
| Training crawlers (GPTBot / Google-Extended) | **Unchanged**; owner approval required to alter |
| llms.txt / unsupported AI markup | **Not** introduced |

**Expected after future indexing approval (not applied):** flip eligible pages to `release-approved` → indexable robots + sitemap inclusion for those locales only; keep candidates and unfinished pages out.

---

## 6. Annual calendar (2027)

| Check | Result |
|---|---|
| `/shift-work/calendar-2027` (+ pt-BR / de equivalents) | 200, unique metadata, noindex |
| Year-specific content / calculations | Covered by existing annual + unit contracts |
| Unlimited year pages | Not generated; lifecycle preserved |

---

## 7. Performance and accessibility (laboratory)

**Environment:** Windows standalone production build (`npm run start:standalone:test`), Chromium via Playwright, localhost:3000, vendor hosts intercepted.  
**Not** real-user Core Web Vitals / RUM.

| Surface | HTTP | DCL (nav Timing, ms) | FCP (ms) | Transfer (bytes) |
|---|---|---|---|---|
| Hub desktop | 200 | 621 | 604 | 14553 |
| Calendar desktop | 200 | 609 | 592 | 23295 |
| Calendar 320×640 | 200 | 575 | 556 | 23295 |
| Hub pt-BR | 200 | 452 | 432 | 15050 |
| Hub de | 200 | 431 | 440 | 14950 |
| Privacy EN | 200 | 438 | 424 | 13267 |

Evidence: `docs/shift-work/evidence/phase-8/lab-metrics.json` (+ screenshots).

**A11y:** no release-blocking regressions found in scoped e2e; formal WCAG pass remains backlog.

---

## 8. Full verification summary

| Check | Result |
|---|---|
| Unit tests | **512 / 512** passed |
| Playwright Shift Work | See evidence split below (full-suite vs targeted reruns) |
| TypeScript `tsc --noEmit` | Pass |
| Lint | Pass (pre-existing unrelated warnings only) |
| i18n validate | Pass with **75** pre-existing warnings (non-SW locales) |
| Production build | Pass (existing standalone artifact used for e2e/lab) |
| Non-SW regressions | Consent + calculator smoke in 7E suites pass |
| Deploy | **Not** executed |

### Playwright evidence split (do not conflate)

| Run | Scope | Result |
|---|---|---|
| Full Shift Work suite (chromium + mobile-chrome 3E.3) before last Share fix | `e2e/shift-work*` | **232 passed / 1 failed** (`shift-work-4e3` Share strict-mode ambiguity) |
| Targeted chromium batch after hreflang/DOT/custom/consent/Share fixes | `3e3`, `4b`, `4c`, `7e2`, `shift-work.spec` | **64 / 64 passed** |
| Targeted recheck of remaining failure | `shift-work-4e3.spec.ts:293` | **1 / 1 passed** |
| Checkpoint #27 freeze confirmation | Full `e2e/shift-work` chromium + mobile-chrome | **233 / 233 passed** (2026-12-02) |

Privacy/consent/SEO assertions were **aligned or strengthened** (multi-locale hreflang; require Metrika mount before hard-nav drop proof; consent withdraw awaits post-reload teardown; Share targets public tool link; custom Apply mutates draft). Days Off Together removed only from the *candidate-exclusion* hub check because it is implemented — candidate routes (`am-i-working`, `/research`, panama) remain forbidden.

### Phase 8 e2e maintenance (test debt, not product redesign)

1. Hreflang expectation updated for multi-locale pages (`en`/`pt-BR`/`de` + `x-default`).  
2. Hub candidate test no longer treats Days Off Together as unreleased.  
3. Custom-cycle Apply tests mutate draft (unchanged Apply is a product no-op).  
4. Share clicks target tool share aria-label (vs “Share results”).  
5. Consent withdraw waits for post-reload Metrika teardown; hard-nav Metrika test mocks vendors + requires accept.

---

## 9. Release-blocking defects

**None confirmed** for Scenario B noindex release candidate after e2e maintenance.

---

## 10. Non-blocking backlog (Phase 8 additions / preserved)

- Formal WCAG-oriented calendar pass.  
- Breadcrumb clipping at 320px; compact Share / crew controls.  
- Clarify Share vs Share results naming in UI if product wants.  
- Cross-origin storage isolation (not claimed).  
- GPTBot / Google-Extended opt-out (owner decision).  
- IndexNow only after indexing approval.  
- National patterns (BR 12×36 / 6×1 DEFER; Kontischicht DEFER; BR 5×2 REJECT).  
- Freemium / SaaS / PWA–TWA (Phase 9 research only).  
- Durable comparison persistence; additional locales; vacation / pay tools.

---

## 11. Integration and deployment readiness

| Topic | Notes |
|---|---|
| Integration risk | `origin/main` is ancestor of feature → integrating feature into main should not pull conflicting main-only commits; still require CI on merge PR |
| Deploy path (8C.1) | `.github/workflows/deploy.yml` is **workflow_dispatch + full SHA only** — merge/CI on main does **not** auto-deploy |
| SHA gates | `scripts/verify-deploy-candidate.sh` — main ancestry + successful workflow named `CI` for that exact SHA; fail closed |
| Rollback | Local `first-calc:rollback` tag + `.deploy-state.json`; auto-restore on health fail; `scripts/rollback-production.sh` |
| Docs | [`docs/DEPLOYMENT.md`](../DEPLOYMENT.md) |
| This phase | **No merge, no production deploy, no indexing activation** (local fixture/unit only) |

### Exact registry change for future indexing (owner-only)

1. For each approved page id: set `releaseStatus: 'release-approved'` (keep candidates out).  
2. Confirm `indexabilityPolicy` is `after-release-gate` or valid `year-conditional`.  
3. Rebuild; verify robots lose noindex, sitemap lists approved locale URLs, hreflang reciprocity holds.  
4. Do **not** submit IndexNow / Search Console until owner command.  
5. Keep SW analytics/ads flags false unless separately approved.

**Current branch must remain noindex / sitemap-excluded until that command.**

---

## 12. Recommended final Codex audit scope

Independent Codex (owner-invoked) should focus on:

1. Registry truth: 59 combinations; candidates excluded; no accidental `release-approved`.  
2. Scenario B privacy: dual-root, consent override impossibility, vendor interception proofs.  
3. SEO contracts: SSR, canonical, hreflang, sitemap emptiness, no personal URL state.  
4. Spot-check calculation fixtures vs public examples (not full engine rewrite).  
5. Integration/deploy readiness notes vs actual `main` workflow (without deploying).  
6. Confirm Phase 8 e2e maintenance did not weaken privacy assertions.

---

## 13. Required owner decisions

1. Accept Phase 8A–8B release candidate documentation.  
2. Approve **Scenario B** public release (SW analytics/ads remain off).  
3. Authorize merge of `feature/shift-work-tools` → `main` (separate from indexing).  
4. Authorize production deploy after CI.  
5. Later: authorize indexing flip subset + optional IndexNow.  
6. Later: training-crawler policy; SW vendor activation; Freemium/PWA/national patterns.

---

## Checkpoint #27 note

Committed/pushed: Phase 8 readiness + checklist, STATUS/ROADMAP/BACKLOG updates, e2e gate maintenance, reproducible `scripts/phase8-*.mjs`, and `docs/shift-work/evidence/phase-8/` lab metrics + inventory. Excluded regenerated `qa-artifacts/**`, `playwright-report/**`, `test-results/**`, and temporary overlay JSON.

## STOP

No merge, deploy, indexing, or vendor activation without further owner command.
