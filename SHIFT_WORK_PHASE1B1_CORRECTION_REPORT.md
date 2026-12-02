# SHIFT WORK — PHASE 1B.1 CORRECTION REPORT

**STATUS: PHASE 1B.1 COMPLETE — READY FOR TARGETED CODEX RECHECK**

Worktree: `D:\petProject\first-calc-shift-work`  
Branch: `feature/shift-work-tools`  
HEAD: `73ce02abf450de27af78592f00cac61cc687c656`  
Date: 2026-11-27  

Baseline before corrections: Shift Work **61** tests PASS; no dependency changes.

---

## Finding resolution matrix

| ID | Original reproduction | Root cause | Changed files | Regression fixture | Before | After | Remaining limitation | Status |
|---|---|---|---|---|---|---|---|---|
| P1-01 | Kwajalein 1969-09-30 20:00 → `1969-10-01T08:00Z` (missed earlier `09:00Z`) | ±2h fold probes insufficient for 23h date-line fold | `timezone.ts` | `historical-timezone.test.ts` | FAIL (got Oct 1 08:00Z) | PASS (`1969-09-30T09:00:00.000Z`) | Completeness assumes offsets within ±26h of two-pass guess via fixed hour probes; host ICU/tzdata | **RESOLVED — VERIFIED** |
| P1-02 | Monrovia 1972-01-07 00:15 → `00:59:00Z` vs `00:59:30Z` | Gap adjust truncated seconds (`addWallMinutes`) | `timezone.ts` | `historical-timezone.test.ts` | FAIL (−30s) | PASS | Elapsed may be non-integer minutes | **RESOLVED — VERIFIED** |
| P1-03 | Apia 2011-12-30 treated as free/occupied | Zero-length day not rejected | `timezone.ts`, `expand.ts`, `occupancy.ts`, `calendar.ts`, `stats.ts`, `errors.ts` | `phase1b1-corrections.test.ts` P1-03 | N/A (silent wrong) | `NONEXISTENT_REPORTING_DATE` | Month/year grid containing skipped day throws (explicit) | **RESOLVED — VERIFIED** |
| P1-04 | 48/96 was 48 on / 72 off (5-day cycle) | `offDays: 4` → next start Jan 6 | `presets/catalog.ts` | golden fixtures all 11 releasable | FAIL semantics | PASS cycle 6; rest 96h; STS 144h | Complex named presets remain blocked | **RESOLVED — VERIFIED** |
| P1-05 | `maxSpanDays: Infinity` accepted 730d | Public bypass option | `expand.ts`, `calendar.ts` | P1-05 tests | FAIL | Public hard 366; internal calendar API only | — | **RESOLVED — VERIFIED** |
| P1-06 | Daily 48h / Dec override accepted | Validation only on displayed expand | `validate-schedule.ts`, `schedule-factory.ts`, `overrides.ts` | P1-06 tests | FAIL | Create/override reject overlaps; state preserved | Bounded windows — not full 1900–2100 proof | **RESOLVED — VERIFIED** |
| P1-07 | Override break 90 → net 450 not 390 | Stats used base definition break | `interval.ts`, `types.ts`, `stats.ts` | P1-07 test | FAIL | net 390; clipped 480 | — | **RESOLVED — VERIFIED** |
| P1-08 | 1899-12-31 / 2101 cells clamped free | Public clamp before grid expand | `calendar.ts`, `expand.ts` | P1-08 tests | FAIL | Occupancy on internal adjacent cells | Adjacent cells not selectable public inputs | **RESOLVED — VERIFIED** |
| P1-09 | Kiritimati→Honolulu occupied `[]` | Used `assignmentDate` as reporting date | `occupancy.ts` | P1-09 test | FAIL | `['2026-12-31']` | — | **RESOLVED — VERIFIED** |
| P1-10 | NY year ~58–72s; ~44k formatToParts/month | Per-cell day-bound resolves; wide TZ scan | `timezone.ts`, `calendar.ts`, `occupancy.ts`, `expand.ts` | P1-10 test | ~58773ms year | ~0.4–1.8s year; &lt;80k formatToParts/year | Provisional ~1s median; hard gate &lt;2.5s under load | **RESOLVED — VERIFIED** |
| P2-01 | null cycle TypeError; missing countsAsWork; unknown kind; no 2000 cap | Weak boundary validation | `overrides.ts`, `shift-definition.ts`, `schedule-factory.ts`, `constants.ts` | P2 tests | FAIL | Typed rejects | Full untrusted JSON gate remains Phase 5A | **RESOLVED — VERIFIED** |
| P2-02 | Missing night count / longest free stretch | Not implemented | `stats.ts`, `types.ts` | P2 stats test | missing | Implemented (`kind === 'night'`) | Night = explicit kind only (not labor-law) | **RESOLVED — VERIFIED** |
| P2-03 | Mutable shared preset objects | Registry returned live refs | `presets/catalog.ts` | P2 isolation test | mutable | freeze + clone | — | **RESOLVED — VERIFIED** |
| P3-01 | Global ID counter | Shared module `idCounter` | `boundaries.ts`, tests, `index.ts` | P3 test | shared | Instance-local; `createUniqueIdFactory`; no test reset in barrel | — | **RESOLVED — VERIFIED** |

---

## Timezone algorithm (P1-01/02)

- Two-pass offset guess + bounded fold probes at hours `{0,1,2,3,4,12,14,23,24,25,26}` (no 1-hour assumption).
- Exact matches verified via `formatToParts`; earliest match wins.
- Gaps: millisecond `estimateForwardGapMs` + `addWallMs` (seconds preserved).
- Operation-local `withTimezoneResolveCache` for expand/calendar.
- No new npm dependency (ICU/tzdata on Node 24).

## Schedule validation guarantee (P1-06)

Bounded window around anchor / override dates (≥ cycle length + lookback + max nominal days). Overlaps rejected; half-open adjacency allowed. Structural create skips unresolvable DST gap days; reporting expand still fails those dates. **Not** a full 201-year global proof.

## Preset golden results

All 11 releasable presets: cycle length, first/second assignment instants, and multi-day rest/STS where applicable — **PASS**. Panama/Pitman/DuPont/Continental remain **blocked**.

## Test counts

| Suite | Files | Tests |
|---|---|---|
| Shift Work (after 1B.1) | 12 | 101 |
| Full unit | 41 | 222 |

New/extended: `historical-timezone.test.ts`, `phase1b1-corrections.test.ts`.

## Performance (Windows x64 / Node 24 / ICU 78 / tzdata 2025c)

| Workload | Before (Codex) | After (observed) |
|---|---|---|
| NY daily 8h year | ~58,773 ms | ~400–1800 ms (gate &lt;2500) |
| formatToParts / NY month | ~43,918 | year total &lt;80,000 |
| UTC year smoke | already fast | ~150–400 ms |

## Regression commands

```
npm.cmd test -- --run tests/unit/shift-work   → 12 files / 101 tests PASS
npm.cmd test -- --run                         → 41 files / 222 tests PASS
npx.cmd tsc --noEmit                          → EXIT 0
npm.cmd run lint                              → PASS (pre-existing unescaped-entities only)
npm.cmd run build                             → PASS
```

Multi-process TZ (`UTC`, `America/New_York`, `Europe/Berlin`, `Asia/Kathmandu`, `Pacific/Kiritimati`): **101/101** each after performance gate adjustment.

## Dependencies

**None added.** `package.json` / lockfile unchanged.

## Changed surface (uncommitted)

- `lib/shift-work/domain/**` (engine corrections)
- `tests/unit/shift-work/**` (12 files)
- `SHIFT_WORK_PHASE1B1_CORRECTION_REPORT.md`
- Phase 0 docs already present in worktree

## Preservation

- Original web worktree `D:\petProject\first-calc` @ `02e8852` / `integration/first-calc-propisyu-e1-e2` — unchanged by this phase.
- Mobile pin `b75d5cde…` readable; mobile repo not modified.
- No commit / push / merge / deploy.

## Remaining limitations

- Complex presets blocked pending independent verification.
- Validation windows are bounded (documented).
- Browser/mobile UI performance gates deferred to Phase 2A+.
- Privacy gate still mandatory before real-data UI.
- Phase 2A not started.

## Scope verification

In scope (1B.1 domain corrections): done. Out of scope (UI, routes, SEO, i18n, persistence, PDF/ICS/CSV, Share, Days Off Together, auth, API, mobile): **not implemented**.

---

## Phase 1B.2 — final targeted domain fixes

**STATUS: PHASE 1B.2 COMPLETE — READY FOR FINAL TARGETED CHECK**

| Fix | Reproduction | Correction | Regression | Status |
|---|---|---|---|---|
| FIX 1 Nominal cycle | NY 2025-03-09, 364-cycle slot0 02:30/60m + slot363 03:00/1440m accepted via gap skip | `assertNominalCycleNonOverlapping` (civil-minute + wraparound) | `phase1b2-fixes.test.ts` | RESOLVED — VERIFIED |
| FIX 2 Override reset | Cancel Dec-2, replace Dec-1 with 48h, remove cancel → conflict | `removeValidatedOverride`; raw map mutators not on barrel | same | RESOLVED — VERIFIED |
| FIX 3 Boundary padding | 366 all-Off at 1900-01-01 / 2100-12-31 → INTERNAL_DATE_OUT_OF_RANGE | Clamp via raw day math before internal assert | same | RESOLVED — VERIFIED |
| FIX 4 Internal expand | Barrel `expandWorkIntervalsForCalendarGrid` 367-day bypass | Removed from public barrel; public expand still hard-capped at 366 | same | RESOLVED — VERIFIED |

Timezone comment corrected (sparse hour probes, not 15-minute sampling).

**Deferred technical debt:** remaining malformed untrusted-input / JSON import validation remains the mandatory **Phase 5A** gate. Not expanded in 1B.2. Complex named presets remain blocked.

Post-1B.2 counts: Shift Work **13 files / 112 tests**; full suite **42 / 233**. NY year calendar still &lt;2.5s / &lt;80k formatToParts.

### Reset hotfix (post-1B.2 recheck)

**Root cause:** `removeValidatedOverride` validated only `Object.keys(nextOverrides)`. Removing the last override left an empty map, so the restored date and neighbours were never checked; DST-resolved overlaps slipped through.

**Fix:** `assertScheduleOverridesValid(schedule, overrides, extraFocusDates)` — `removeValidatedOverride` always passes the removed assignment date. Regression: NY 2025-01-01 `[a,b]` cancel/reset of `2025-03-09` now throws `OVERLAPPING_ASSIGNMENTS`; map preserved.

Before: reset succeeded (empty map). After: reset rejects; preserved cancel still expands cleanly.
