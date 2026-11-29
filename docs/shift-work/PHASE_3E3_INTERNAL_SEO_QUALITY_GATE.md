# Phase 3E.3 — Internal SEO Quality Gate

**Date:** 2026-11-29  
**Branch:** `feature/shift-work-tools`  
**Base HEAD at start:** `4ee6e15801608dd615af377cd1fcb7b41edd1c20`  
**Worktree:** `D:\petProject\first-calc-shift-work`  
**Status:** **ACCEPTED** by project owner (2026-11-29) — Git Checkpoint #7

---

## Scope and non-negotiables honored

- No indexability / releaseStatus / robots / sitemap / IndexNow / deploy changes.
- No new pages, presets, languages, dependencies, analytics, or product features.
- Audit + automated gate only; product copy unchanged except via tests/docs/config for the gate itself.
- Playwright `testDir` is `./e2e` — suite lives at `e2e/shift-work-3e3.spec.ts` (not `tests/e2e/`).

---

## Route inventory (implemented = 17)

| Route | Registry ID | releaseStatus | Indexable | Sitemap |
|---|---|---|---|---|
| `/shift-work` | SW-001 | implemented | no | no |
| `/shift-work/calendar` | SW-002 | implemented | no | no |
| `/shift-work/calendar-2027` | SW-003 | implemented | no | no |
| `/shift-work/schedules` | SW-SCH-INDEX | implemented | no | no |
| `/shift-work/schedules/2-on-2-off` | SW-SCH-2-2 | implemented | no | no |
| `/shift-work/schedules/3-on-3-off` | SW-SCH-3-3 | implemented | no | no |
| `/shift-work/schedules/4-on-4-off` | SW-SCH-4-4 | implemented | no | no |
| `/shift-work/schedules/5-on-2-off` | SW-SCH-5-2 | implemented | no | no |
| `/shift-work/schedules/7-on-7-off` | SW-SCH-7-7 | implemented | no | no |
| `/shift-work/schedules/14-on-14-off` | SW-SCH-14-14 | implemented | no | no |
| `/shift-work/schedules/21-on-21-off` | SW-SCH-21-21 | implemented | no | no |
| `/shift-work/schedules/28-on-28-off` | SW-SCH-28-28 | implemented | no | no |
| `/shift-work/schedules/24-48` | SW-SCH-24-48 | implemented | no | no |
| `/shift-work/schedules/48-96` | SW-SCH-48-96 | implemented | no | no |
| `/shift-work/schedules/24-72` | SW-SCH-24-72 | implemented | no | no |
| `/shift-work/methodology` | SW-METHODOLOGY | implemented | no | no |
| `/shift-work/compare-schedules` | SW-COMPARE-SCHEDULES | implemented | no | no |

**Still candidate (absent from public nav/sitemap):** `SW-TOOL-AM-I-WORKING`, `SW-RESEARCH-HUB`.  
**No page is `release-approved`.**

---

## Acceptance table

| Check | Result |
|---|---|
| Every implemented route HTTP 200 | **PASS** |
| Exactly one H1 | **PASS** |
| Unique title/description | **PASS** |
| Absolute self-canonical | **PASS** |
| noindex preserved | **PASS** |
| Sitemap Shift Work contribution = 0 | **PASS** |
| Candidates absent from nav/sitemap | **PASS** |
| No silent release-approved | **PASS** |
| Hreflang EN-only (`en` + `x-default`, no `/en`) | **PASS** |
| JSON-LD parses; BreadcrumbList + primary type | **PASS** |
| Breadcrumbs match registry parents | **PASS** |
| SSR without JS (H1/defs/tables/links) | **PASS** |
| No broken internal Shift Work links | **PASS** |
| No PII/synthetic markers in URL/SSR/meta/OG/JSON-LD | **PASS** |
| No Metrika/Webvisor/ads/third-party tracking | **PASS** |
| Deterministic public examples = engine fixtures | **PASS** |
| Multi-day semantics 24/48, 48/96, 24/72 | **PASS** |
| No horizontal overflow @320 / ~390 | **PASS** |
| Keyboard visible focus (hub) | **PASS** |
| Compare ≠ Days Off Together product | **PASS** |
| Methodology assumptions visible | **PASS** |
| Natural English / no public engineering jargon | **PASS** (methodology keeps technical definitions) |

---

## Calculation sample matrix (exact)

Assumptions unless noted: timezone UTC, anchor `2027-01-01`, offset `0`, year `2027-01-01` → `2027-12-31`.

| Preset | Starts | Days with work | Full days off | Nominal min | Elapsed min | Clipped min | Avg weekly hrs |
|---|---:|---:|---:|---:|---:|---:|---:|
| 2-on-2-off | 183 | 183 | 182 | 131760 | 131760 | 131760 | 42 |
| 4-on-4-off | 184 | 184 | 181 | 132480 | 132480 | 132480 | 42 |
| 24-48 | 122 | 244 | 121 | 175680 | 175680 | 175680 | 56 |
| 48-96 | 61 | 183 | 182 | 175680 | 175680 | 175680 | 56 |
| 24-72 | 92 | 183 | 182 | 132480 | 132480 | 132000 | 42 |

**America/New_York DST fixture:** 24/48 anchor `2027-03-13`, window `2027-03-13`→`2027-03-15`  
starts=1, occupied=2, free=1, nominal=1440, elapsed=1380, clipped=1380 (23h wall across spring-forward).

**Multi-day carry-in fixture:** 48/96 UTC anchor `2027-01-01`, window `2027-01-02`→`2027-01-03`  
starts=0, occupied=2, free=0, nominal=0, elapsed=0, clipped=1920.

Tolerance: exact integers / exact engine minutes (no approximation).

---

## Evidence paths

- Screenshots: `qa-artifacts/phase-3e3/screenshots/`
- Failures dir: `qa-artifacts/phase-3e3/failures/` (empty on green run)
- Playwright logs: `qa-artifacts/phase-3e3-playwright-full.txt`, `qa-artifacts/phase-3e3-playwright-rerun.txt`

---

## Defects found during the gate

| Severity | Item | Disposition |
|---|---|---|
| P2 (test) | Breadcrumb current crumb is non-link; last `<a>` ≠ self | Fixed in `e2e/shift-work-3e3.spec.ts` |
| P2 (test) | Compare disclaimer mentions “days off together” as unavailable | Assertion corrected to require disclaimer |
| — | Product P0/P1 SEO/privacy/calculation defects | **None found** |

---

## Commands / results summary

| Command | Result |
|---|---|
| `npm ci` | PASS |
| `npm run test -- --run` | **285 passed** |
| `npx tsc --noEmit` | PASS |
| `npm run lint` | PASS (pre-existing unrelated warnings) |
| `npm run build` | PASS |
| `npx playwright install --with-deps` | PASS |
| `npx playwright test --workers=1` | **142 passed** (chromium + mobile-chrome for 3E.3) |

---

## Remaining risks

1. Indexability flip still blocked until owner + 3F.  
2. Hreflang is approved `en-only` (en + x-default), not literal empty hreflang set.  
3. Color-not-only calendar check is heuristic (text/ARIA presence), not WCAG audit.  
4. Full keyboard audit of interactive calendar editor remains deeper UX backlog.  
5. Year-calendar compact mobile overview remains UX backlog.

---

## Governance updates

STATUS / ROADMAP / BACKLOG updated to mark 3E.3 complete for review. No DECISIONS change required beyond recording gate completion if owner accepts.
