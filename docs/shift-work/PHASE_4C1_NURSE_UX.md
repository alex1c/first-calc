# Phase 4C.1 — Nurse calendar acceptance and UX polish

**Status:** ACCEPTED — Checkpoint #10  
**Date:** 2026-12-01  
**Branch:** `feature/shift-work-tools`  
**Authority:** Owner Phase 4C.1 brief (+ discard-confirmation addendum)

---

## 1. Template acceptance (unchanged definitions)

Seven planning packs in `NURSE_TEMPLATES` (civil spacing presets are separate and not counted):

| # | Name | Cycle | Len | Types | Starts / hours | Rest | Style | Overnight |
|---|---|---|---|---|---|---|---|---|
| 1 | Fixed 12h days (3 on / 3 off) | Day×3 + Off×3 | 6 | day | 07:00 / 12h | 3 | Fixed | No |
| 2 | Fixed 12h nights (3 on / 3 off) | Night×3 + Off×3 | 6 | night | 19:00 / 12h | 3 | Fixed | Yes |
| 3 | Fixed 8h days (5 on / 2 off) | Day×5 + Off×2 | 7 | day | 07:00 / 8h | 2 | Fixed | No |
| 4 | Fixed 8h evenings (5 on / 2 off) | Eve×5 + Off×2 | 7 | evening | 15:00 / 8h | 2 | Fixed | No |
| 5 | Fixed 8h nights (5 on / 2 off) | Night×5 + Off×2 | 7 | night | 23:00 / 8h | 2 | Fixed | Yes |
| 6 | Rotating 8h day → evening → night | D, E, N, Off×3 | 6 | day/evening/night | 07:00/8h, 15:00/8h, 23:00/8h | 3 | Rotating | Yes |
| 7 | Rotating 12h day / night blocks | Day×3, Off×3, Night×3, Off×3 | 12 | day/night | 07:00/12h; 19:00/12h | 6 | Rotating | Yes |

All seven pass `assertScheduleStructurallyValid` (includes nominal overlap + wraparound). They remain **editable planning examples**, not employer rosters.

---

## 2. Settings summary mismatch — root cause and fix

**Verdict:** display-only defect (not a calculation bug).

- Interactive schedule was correctly built from `appliedCustomDraft` / nurse templates.
- Closed “More settings” summary still interpolated stale `config.startTime` / `config.durationHours` (initial `07:00` / `12h` from the seed spacing preset), which stayed frozen while custom drafts were active and those inputs were disabled.

**Fix:** `lib/shift-work/ui-schedule-summary.ts` builds an effective summary from the active draft (uniform start/hours or “Mixed …” for multi-kind cycles). Regression tests cover night + rotating templates.

---

## 3. Configuration UX

- One primary **Planning template** selector + first day of cycle.
- One **Edit schedule** action.
- Civil on/off spacing moved under **More settings**.
- Compact status line distinguishes untouched planning example vs customized schedule.
- Reduced vertical chrome before the calendar (tighter page header + controls padding).

---

## 4. Discard confirmation (data-loss prevention)

Switching template or civil spacing **confirms** only when the session has discardable user changes (customized draft and/or assignment overrides). Untouched planning templates switch without a dialog. Cancel keeps the complete current draft, overrides, and calculated results.

Recorded as a shared Phase 5 persistence foreshadow in BACKLOG / DECISIONS.

---

## 5. Calendar visuals

D/E/N color + letter indicators and carry-in `→` preserved. Shared day/evening/night visual system recorded in BACKLOG for reuse on generic calendars later — no unrelated page redesign in 4C.1.

---

## 6. Quality gates

| Gate | Result |
|---|---|
| Full unit suite | **335 passed** |
| Shift Work unit suite | **214 passed** |
| `tsc --noEmit` | Pass |
| lint / i18n | Pass (pre-existing unrelated warnings) |
| Production build | Pass |
| `e2e/shift-work-4c.spec.ts` | Passed (incl. summary + confirm/cancel) |
| `e2e/shift-work-4b.spec.ts` | Passed |
| 21 pages privacy / noindex / sitemap-excluded | Unchanged |

Screenshots refreshed under `qa-artifacts/phase-4c/` (desktop/mobile viewport + night + rotating handoff names).

---

## 7. Next

Final owner acceptance of 4C/4C.1. Do **not** start Phase 4D, commit, push, merge, deploy, or enable indexing without a separate owner brief.
