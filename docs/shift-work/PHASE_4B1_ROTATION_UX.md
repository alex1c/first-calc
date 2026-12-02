# Phase 4B.1 — Firefighter rotation correctness and UX polish

**Status:** COMPLETE — ready for final acceptance  
**Date:** 2026-12-01  
**Branch:** `feature/shift-work-tools`  
**Authority:** Owner Phase 4B.1 brief  

---

## 1. P1 — 48/96 crew rotation

**Preset representation:** six civil-day cycle `[48h work, Off×5]`, one assignment start every 6 days per crew.

**Defect confirmed:** catalog offsets **A=0, B=1, C=2** produce half-open duty **gaps** (and overlaps) when three crews must tile continuous coverage.

**Correction:** **A=0, B=2, C=4** — consecutive 48h duties hand over at the catalog start time (08:00) without gap or overlap under UTC.

| Pattern | Crews | Offsets | Continuous (UTC) |
|---|---|---|---|
| 24/48 | A B C | 0 / 1 / 2 | Yes |
| 48/96 | A B C | **0 / 2 / 4** | Yes (after fix) |
| 24/72 | A B C D | 0 / 1 / 2 / 3 | Yes |

**DST:** Continuous tiling is guaranteed for fixed-offset / UTC public examples. In zones with DST gaps/folds, duties that resolve to `INVALID_INTERVAL` or shortened elapsed spans may break continuity — documented; engine contracts unchanged.

**Regression:** `tests/unit/shift-work/firefighter-coverage.test.ts` — fail-before (0/1/2) / pass-after (catalog 0/2/4).

Generic `/schedules/48-96` pattern cycle semantics unchanged (still one-crew public example at offset 0).

---

## 2. UX changes

- Tool-first page: short H1 + one sentence; calendar immediately; how-to / examples / links below.
- All-crew matrix moved **below** calendar + statistics; **collapsed by default** (`<details>`).
- Primary crew control shows **Crew A**…**Crew D** only; numeric offsets remain in More settings + methodology/hub copy.
- Removed public “remain blocked” / unavailable-feature advertising.
- Matrix: start vs carry labels, crew header colors, handover disclaimer.
- Deduped Related pages (single `ImplementedShiftWorkLinks` block).
- Tighter Share / header spacing when embedded under SSR H1.

---

## 3. Evidence

Screenshots under `qa-artifacts/phase-4b/` (including initial viewport, expanded matrix, 48/96, 24/72 Crew D, 320px and 390px).

Quality gates: full unit suite, tsc, lint, i18n, build, Playwright 4B — see STATUS.
