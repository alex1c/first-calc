# Phase 4E.5 — Final Keyboard Boundary Fix

**Date:** 2026-12-01  
**Working directory:** `D:\petProject\first-calc-shift-work`  
**Branch:** `feature/shift-work-tools`  
**Committed HEAD:** `e1f0ab2cb2e3925f476b412b1c507000fbdad38d`  
**Prior recheck:** [`PHASE_4E4_INDEPENDENT_RECHECK.md`](./PHASE_4E4_INDEPENDENT_RECHECK.md) — F1/F3/F4/F5 fixed; F2 residual only  
**Verification authority:** **Cursor** (not an additional independent Codex audit)

---

## Problem

Month grids that begin on Monday have no leading adjacent-month padding. Index-clamped `ArrowLeft` / `ArrowUp` therefore could not leave day 1 of the month (Codex 4E.4 fail-before: Feb 1 2027).

## Fix

`components/shift-work/shift-calendar-app.tsx`:

- Arrow keys use civil-date arithmetic via `addCalendarDays` (±1 / ±7).
- Update month cursor, `selectedDate`, and focus together when crossing months.
- Reject candidates outside public civil bounds (`isValidPublicCivilDate`); stay put at the edge.
- Preserve a single roving `tabindex=0` via existing selected-date focus effect.
- No calendar redesign.

## Browser regression evidence

| Case | Expected | Suite |
|---|---|---|
| 2027-02-01 → ArrowLeft | 2027-01-31 | `e2e/shift-work-4e5.spec.ts` |
| 2027-02-01 → ArrowUp | 2027-01-25 | same |
| Jan 31 → ArrowRight | Feb 1; Dec 31 → Jan 1 next year | same |
| Leap 2028-02-29 PageDown/Up + ArrowLeft | Mar 29 / Feb 29 / Feb 28 | same |
| 1900-01-01 ArrowLeft/Up | stay on 1900-01-01 | same |
| Screenshots | `qa-artifacts/phase-4e5/arrow-left-feb1-to-jan31.png`, `arrow-up-feb1-to-jan25.png` | |

Also re-run existing 4E.3 keyboard + data-loss suites.

## Quality gates

| Gate | Result |
|---|---|
| Full unit tests | **358 passed** |
| `tsc --noEmit` | Pass |
| Production build | Pass |
| Playwright 4E.5 | **4 passed** |
| Playwright 4E.3 + 4E.1 (keyboard/data-loss regressions) | **15 passed** |

## Governance note

Final F2 verification is performed by **Cursor**. No additional Codex audit is planned for this residual fix. Owner acceptance / Checkpoint #12 remains the next program gate. Phase 4 completion is still owner-gated; Phase 5 not started.
