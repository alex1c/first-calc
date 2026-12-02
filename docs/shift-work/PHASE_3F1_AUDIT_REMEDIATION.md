# Phase 3F.1 — Independent Audit Remediation

**Status:** ACCEPTED — Phase 3F.2 recheck GO; included in Checkpoint #8  
**Date:** 2026-11-30  
**Base HEAD:** `6f076c8cfcb2cfa7551ea9847bfdd38358154e48`  
**Worktree:** `D:\petProject\first-calc-shift-work`  
**Follow-up:** `PHASE_3F2_INDEPENDENT_RECHECK.md`

---

## Corrections

### P1 — Projection Result types + independent reporting bounds

- Added `lib/shift-work/ui-reporting-bounds.ts` and `lib/shift-work/ui-projection-state.ts`.
- Month/year projection, reporting statistics, and date lookup return explicit `{ status: 'ok' | 'error' }` results.
- Reporting `from`/`to` always come from civil month/year math (`daysInMonth` / `formatCivilDate`), never from cell arrays.
- Failed projection: alert + empty-state copy; **no** StatsPanel; configuration preserved.
- Recovery after correcting start/duration verified in unit + browser tests.
- DST semantics and domain validation unchanged.

### P2 — SSR translations

- `loadShiftWorkUiDictionary` loads `shift-work/ui` via `loadNamespaces`.
- Passed as `initialDict` into `ShiftCalendarApp` from calendar, calendar-2027, and `PatternLanding`.
- JS-disabled Playwright checks assert no raw `shift-work/ui.calendar.*` keys on calendar-bearing routes.

### P2 — Structured data dates

- Separated `contentRevision` (governance) from optional `contentModifiedAt` (ISO only).
- Article JSON-LD uses `resolveArticleDateModified(contentModifiedAt)` and **omits** `dateModified` when no trustworthy ISO date exists.
- Never emits revision tokens such as `2026-11-29-3e2b`.

### P2 — Rest terminology

- Methodology section: continuous elapsed rest vs nominal civil spacing.
- Pattern copy for 24/48, 48/96, 24/72 updated consistently.
- Hub 48/96 blurb aligned. No calculation algorithm changes.

### P3 — A11y assertion

- Replaced tautological count check with assertions on `data-occupancy` cells, aria-labels, and legend text.
- Recorded remaining ARIA grid / arrow-key work in BACKLOG as mandatory pre-release.

---

## Product quality principle (recorded)

> A failed calculation must never silently produce a plausible but incorrect result, substitute an unintended reporting range, or present stale results as current.

---

## Regression coverage

| Area | Evidence |
|---|---|
| Exact March 2025 DST reproduction | `tests/unit/shift-work/phase-3f1-projection-errors.test.ts` + `e2e/shift-work-3f1.spec.ts` |
| Month bounds independent of cells | unit |
| Failed annual projection / date lookup | unit |
| Valid all-off vs failure | unit |
| Recovery after config fix | unit + browser |
| Leap-year / year-boundary ranges | unit |
| SSR translated labels (JS off) | e2e all calendar-bearing routes |
| Structured data date validity | unit + e2e |
| Rest terminology | e2e methodology |
| Meaningful a11y cell names | `e2e/shift-work-3e3.spec.ts` |

---

## Verification (this run)

| Check | Result |
|---|---|
| Unit suite | **301 passed** (includes new 3F.1 tests) |
| `tsc --noEmit` | pass |
| `next lint` | pass (pre-existing unrelated warnings) |
| `i18n:validate` | pass with pre-existing non-EN warnings |
| Production build | pass |
| Playwright 3F.1 (chromium) | pass (DST + SSR + JSON-LD + terminology) |
| Playwright Shift Work suites (chromium) | pass after assertion updates (3e2a terminology, 3e3 a11y) |
| Browser DST screenshots | `qa-artifacts/phase-3f1/screenshots/` |

---

## Remaining mandatory release backlog

1. **ARIA grid structure + arrow-key navigation** for the interactive calendar (mandatory pre-release; recorded in BACKLOG / quality gate).
2. Targeted **independent recheck** of 3F.1 fixes (Codex or designated auditor).
3. Owner acceptance before Phase 4.
4. No indexing / robots / sitemap / IndexNow flip without explicit approval.
5. Prior deferred UX items remain in BACKLOG (unchanged strategic list).

---

## Artifacts

- `qa-artifacts/phase-3f1/screenshots/dst-gap-error-march-2025.png`
- `qa-artifacts/phase-3f1/screenshots/dst-gap-recovered-march-2025.png`
- `qa-artifacts/phase-3f1/VERIFICATION.md`

---

## Restrictions observed

- No Phase 4 implementation.
- No new pages, presets, languages, or unapproved dependencies.
- No persistence/exports/analytics/indexing/merge/deploy.
- Original `first-calc` worktree and Android repository untouched.
- Existing QA artifacts preserved; new artifacts under `phase-3f1/` only.
