# Phase 4E.1 — Professional Tools Internal Quality Gate

**Status:** PHASE 4E.1 COMPLETE — READY FOR INDEPENDENT CODEX AUDIT  
**Date:** 2026-12-01  
**Branch:** `feature/shift-work-tools`  
**Worktree:** `D:\petProject\first-calc-shift-work`  
**Baseline HEAD:** `e1f0ab2cb2e3925f476b412b1c507000fbdad38d`

This gate does **not** self-approve Phase 4 completion. Independent Codex audit remains required.

---

## Executive recommendation

**Recommend proceed to independent Codex audit.**  

Mandatory remediations A–D are closed with fail-before/pass-after evidence. No unresolved P0/P1 defects remain from this internal gate. Residual limitations are documented below (not blocking).

---

## 1. Mandatory remediations

### A. Advanced settings consistency — **CLOSED**

| | |
|---|---|
| **Finding** | Disabled Advanced start/duration inputs showed stale `config.*` preset values while a custom/profession draft drove the domain (P1 UX/data honesty). |
| **Fail-before** | Custom FIFO/nurse drafts left disabled inputs at preset `09:00`/`10` (or initial config) while summary/domain used draft `08:00`/`12` or mixed starts. |
| **Fix** | `resolveEffectiveAdvancedScheduleFields()` in `ui-schedule-summary.ts`; Advanced UI shows draft-backed read-only values or `Mixed (…)` labels; help text points to Edit schedule. |
| **Files** | `lib/shift-work/ui-schedule-summary.ts`, `components/shift-work/shift-calendar-app.tsx`, `locales/en/shift-work/ui.json`, `tests/unit/shift-work/ui-schedule-summary.test.ts`, `e2e/shift-work-4e1.spec.ts` |
| **Pass-after** | Unit + e2e: rotating nurse shows Mixed; FIFO pristine shows `08:00` / `12`. |

### B. FIFO overnight first-Home boundary — **CLOSED**

| | |
|---|---|
| **Finding** | Coverage gap: overnight carry onto first Home roster date lacked a dedicated regression (acceptance clarified occupancy is correct). |
| **Fix** | Dedicated unit test: FIFO 7/7, anchor `2027-01-01`, `20:00`×12h UTC, no breaks/overrides → `2027-01-08` Home + carry-in + occupied; month/year stats consistent. |
| **Files** | `tests/unit/shift-work/fifo-templates.test.ts` |

### C. ISO datetime validation — **CLOSED**

| | |
|---|---|
| **Finding** | `isTrustworthyIso8601Date` accepted impossible times matching the regex (e.g. `2026-11-29T99:99:99Z`) — P1 structured-data debt. |
| **Fail-before** | Clock components were not range-checked. |
| **Fix** | Validate hour 0–23, minute/second 0–59 after civil YMD check. |
| **Files** | `lib/shift-work/seo/iso-date.ts`, `tests/unit/shift-work/phase-3f1-structured-data.test.ts` |
| **Pass-after** | Rejects `T99:99:99Z`, `T24:00:00Z`, `T12:60:00Z`; accepts valid date-only and date-times. No fabricated dates. |

### D. Calendar ARIA grid / keyboard — **CLOSED (scoped)**

| | |
|---|---|
| **Finding** | Month calendar used isolated `gridcell` buttons without row structure or arrow-key navigation (mandatory pre-release a11y). |
| **Fix** | `role="grid"` with header `row`/`columnheader`, week `row`s, roving `tabIndex`, arrow/Home/End/PageUp/PageDown navigation, focus preservation, visible focus styles retained. |
| **Files** | `components/shift-work/shift-calendar-app.tsx`, `e2e/shift-work-4e1.spec.ts` |
| **Evidence** | Playwright: rows/headers/cells present; ArrowRight moves focus; focus cue visible. |
| **Limitation** | Automated tests do **not** claim full WCAG compliance. Formal WCAG-oriented pass remains deferred. |

---

## 2. Professional calculation verification (summary)

Independently checked against template/catalog definitions (not only shared-function identity):

| Family | Patterns | Result |
|---|---|---|
| Firefighter | 24/48 offsets 0/1/2; 48/96 offsets 0/2/4; 24/72 offsets 0/1/2/3 | Covered by existing crew/coverage unit + 4B e2e; DST continuity limitation unchanged (D-20261201-01) |
| Nurse | Seven template packs; overnight + mixed summaries | Existing nurse unit + 4C e2e; Advanced Mixed display added |
| FIFO | Six templates; S/H vs occupancy; 8/6 & 14/7 template-only | Existing FIFO unit + Home overnight test + 4D e2e |

Cross-cutting: wraparound, leap year, DST reporting, carry-in/out, nominal vs elapsed, overrides, invalid config/`lastValid`, reporting bounds — preserved via existing Phase 1–3F suites (still green).

---

## 3. Data-loss prevention

Discard confirmation on customized drafts/overrides remains shared across generic + profession calendars. Untouched templates switch without dialog. Cancel preserves state (4C/4D e2e). Phase 5 persistence must keep this contract (BACKLOG).

---

## 4. Shared UX improvements (targeted)

| Item | Outcome |
|---|---|
| Effective Advanced fields | Implemented (A) |
| FIFO S/H in year view | Implemented (compact corner marks) |
| Separate Site/Home roster stats | Implemented (`shift-work-fifo-roster-stats`) distinct from occupancy |
| Public copy jargon | Softened FIFO/Nurse hub “engine drafts” / “releasable catalog” wording |
| Compact mobile annual calendar | **Deferred as layout limitation:** existing `min-[420px]:grid-cols-2` retained; true dense 320px two-column year not shipped to protect touch targets/readability |
| Redundant warnings | Partial copy cleanup only; further consolidation deferred |

---

## 5. SEO / AEO / GEO audit (23 pages)

Registry + Playwright 3E.3 chromium: unique titles/descriptions, canonicals, noindex, empty sitemap contribution, SSR H1/content without JS, internal links resolve, no candidate leaks. Profession sources and assumptions remain on hubs/tools. Indexing **not** activated.

---

## 6. Privacy / Share

Profession calendars: `data-privacy-surface="shift-work"`, no Metrika/Ads scripts (4E.1 e2e). Share remains public canonical path only (existing profession tool behavior). Tracked routes untouched.

---

## 7. Quality gate totals (executed)

| Gate | Result |
|---|---|
| Full repo unit | **358 passed** |
| Shift Work unit | **237 passed** |
| `tsc --noEmit` | Pass |
| ESLint | Pass — pre-existing `react/no-unescaped-entities` on tracked standards/calculator files; **no new Shift Work errors** |
| i18n validate | Pass with **75 pre-existing** locale warnings |
| Production build | Pass |
| Playwright chromium: 4E.1 + 4D + 4C + 4B + 3E.3 + 3F.1 | **78 passed** |

---

## 8. Screenshot filenames (`qa-artifacts/phase-4e1/`)

- `firefighter-month-1440-viewport.png` / `…-full.png`
- `nurse-month-768-viewport.png` / `…-full.png`
- `fifo-year-390-viewport.png` / `…-full.png`
- `fifo-month-320-viewport.png` / `…-full.png`

---

## 9. Remaining limitations (deferred, not P0/P1)

1. Formal WCAG audit beyond interaction smoke.  
2. Dense 320px two-column year calendar (readability/touch).  
3. Further disclaimer de-duplication across hubs.  
4. Phase 5 persistence not started.  
5. Indexing remains off by design.

---

## 10. Confirmed defects vs improvements vs deferred

| Class | Items |
|---|---|
| **Confirmed defects fixed** | A Advanced stale values; C ISO clock validation; D ARIA grid/keyboard gap; B missing Home overnight regression |
| **Improvements** | Year S/H marks; FIFO roster-position stats; public copy wording |
| **Deferred** | Dense mobile year layout; formal WCAG; further warning consolidation; indexing |

---

## Handoff

**STATUS: PHASE 4E.1 COMPLETE — READY FOR INDEPENDENT CODEX AUDIT**  

Do **not** treat this document as Phase 4 completion approval. No commit/push performed in this phase unless separately commanded.
