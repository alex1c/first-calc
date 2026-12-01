# Phase 5C — Days Off Together / Two-Schedule Comparison

**Status:** PHASE 5C COMPLETE — GIT CHECKPOINT #15 COMPLETE — READY FOR PHASE 5 INDEPENDENT AUDIT  
**Date:** 2026-12-01  
**Branch:** `feature/shift-work-tools`  
**Worktree:** `D:\petProject\first-calc-shift-work`  
**Baseline HEAD:** `1b655998760534fda24dcc768dbd570f571c8f19`  
**Checkpoint #15 feat:** `7341df2d8ba1ead49d42e9d97993a59112e9e83c`  
**Authority:** Owner Phase 5C brief + Final Polish / Checkpoint #15; Architecture §11; Product Spec FR-CMP / FR-SHARE-05; Phase 3E.1 nested tools route

Checkpoint #15 commits Phase 5C. No Codex audit, Phase 6, merge, deploy, or indexing in this checkpoint.

---

## Implemented functionality

1. **Pure comparison engine** (`lib/shift-work/comparison`) using the shared expand + occupancy domain.
2. **Interactive tool** at `/shift-work/tools/days-off-together` (nested tools route; Phase 0C flat `/shift-work/days-off-together` retained as `phase0cFlatRoute`).
3. Two independently editable schedules (presets + start/duration customization + imported custom drafts/overrides).
4. Explicit common reporting timezone; cross-timezone occupancy; overnight and multi-day duties; month/year views; four calendar states (common free / both working / A only / B only).
5. Stats with clearer labels: Common free days, Both working, Full weekends together, Longest shared break (earliest tie-break).
6. Accessible day details, common-free date list, and arrow-key grid navigation.
7. **Use saved schedule copy** — deep-clones Phase 5A workspace into a session slot without writing back.
8. Result sharing via existing share helpers with preview/confirm; public tool URL only.
9. SSR English content with engine-derived reproducible example (January 2027, 2/2 vs 3/3, offset 0, 08:00, 12h, UTC).
10. Collapsed advanced schedule settings (offset / timezone / start / duration); pattern and first cycle date stay immediately accessible.
11. Registry page `SW-DAYS-OFF-TOGETHER` — privacy, noindex, sitemap-excluded. Static **compare-schedules** remains distinct and links here.

---

## Calculation contracts

| Rule | Behavior |
|---|---|
| Engine | Same `expandWorkIntervals` + `collectOccupiedCivilDates` as calendar/stats/exports |
| Common free | Neither schedule occupies any part of the reporting civil day |
| Weekends | Complete Sat+Sun pair; both days common free and inside range |
| Longest shared break | Consecutive common free days; equal length → earliest `from` |
| Errors | `ok: false` only — never partial statistics |
| Demo stats | Derived from `buildDotDemoJanuaryComparison()` — no invented numbers |
| Out of scope | Partial-free-hours optimizer, vacation optimizer, multi-person, cloud sync |

---

## Storage decision (required — not silently expanded)

Phase 5A contracts define a **single** personal workspace key (`first-calc.shift-work.v1.workspace`) for the calendar tools. They do **not** define comparison persistence, dual-workspace ownership, or a second envelope schema.

**Decision applied in 5C (D-20261201-21):** comparison slots are **session-only**. Importing the saved schedule clones into A/B for editing in memory. Comparison edits do **not** auto-save and do **not** overwrite the main workspace.

**Owner decision still required before any future durable comparison storage:** whether to add a versioned comparison document under the existing envelope family, a sibling key with shared validation, or keep session-only. Do not invent a second incompatible persistence architecture without that decision.

Existing reset / restore / conflict / validation protections on the calendar workspace remain unchanged.

---

## Acceptance checklist (Checkpoint #15)

| Requirement | Status |
|---|---|
| Independent custom schedules and overrides | Done |
| Common reporting timezone and cross-timezone calculations | Done |
| Overnight and multi-day occupancy | Done |
| Month/year comparison | Done |
| Saved schedule deep-copy isolation | Done |
| Preview and confirmation before sharing personal results | Done |
| Public-only source URLs | Done |
| Session-only comparison state without overwriting saved workspace | Done |

---

## Tests and gates

| Gate | Result |
|---|---|
| Unit | **403 passed** (59 files), including `comparison.test.ts` (15) |
| TypeScript | Pass |
| Production build | Pass (route `/shift-work/tools/days-off-together` present) |
| Playwright 5C | **4 passed** |
| Privacy / noindex / sitemap | All **24** Shift Work pages |

Screenshots (local QA, not committed):

- `qa-artifacts/phase-5c/5c-desktop-comparison.png`
- `qa-artifacts/phase-5c/5c-mobile-comparison.png`

---

## Remaining limitations

1. Session-only comparison state — durable comparison persistence needs an explicit owner storage decision.
2. Custom cycle editing UI on this page is via imported saved custom drafts + preset start/duration customization (not a full second custom-cycle editor chrome).
3. No comparison-specific PDF/ICS/CSV (out of Phase 5C scope).
4. No partial-free-hours / vacation / multi-person / auth features.
5. Phase 5 independent audit not yet run (planned next; no Codex in this checkpoint).

**STATUS: GIT CHECKPOINT #15 COMPLETE — READY FOR PHASE 5 INDEPENDENT AUDIT**
