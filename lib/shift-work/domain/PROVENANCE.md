# Shift Work domain provenance (Phase 1A + 1B + 1B.1)

Immutable mobile source pin: `b75d5cdeb091d64eca396b158c62482d1fe91e5f`

| Mobile path | Target | Classification | Semantic notes |
|---|---|---|---|
| `src/domain/dates.ts` | `dates.ts` | REUSE + ADAPT | Public/internal ranges; typed errors |
| `src/domain/cycle.ts` | `cycle.ts` | REUSE + ADAPT | Explicit `cycleOffset`; length 1…366 |
| `src/domain/time.ts` | `clock.ts` | REUSE + ADAPT | No device Date helpers |
| `src/types/schedule.ts` | `types.ts` | ADAPT | `nominalDurationMinutes`, IANA timezone, `breakMinutes` on intervals |
| `src/types/overrides.ts` / `domain/overrides.ts` | `overrides.ts` + `assignment.ts` | ADAPT | Assignment-date scope; max 2000; key/date consistency |
| `src/domain/schedule.ts` | `schedule.ts` / `schedule-factory.ts` | ADAPT | Injected Clock/IdFactory; structural validation on create |
| `src/domain/calendar-grid.ts` | `calendar.ts` | ADAPT | Occupancy index; internal grid expansion; no public clamp |
| `src/domain/stats.ts` | `stats.ts` | ADAPT | Effective break; night count; longest free stretch |
| `src/domain/presets.ts` | `presets/catalog.ts` | ADAPT | Frozen registry; defensive clones; 48/96 six-day cycle |
| — | `timezone.ts` | Web-native | ICU/`Intl`; bounded fold probes; second-precise gaps; op-local resolve cache |
| — | `civil-datetime.ts`, `interval.ts`, `expand.ts`, `occupancy.ts`, `validate-schedule.ts` | Web-native | Phase 0C.2 + 1B.1 contracts |

## Phase 1B.1 contract clarifications

### Nonexistent reporting civil dates
Inclusive reporting dates that do not exist in the reporting timezone (zero-length local days, e.g. `Pacific/Apia` 2011-12-30) raise `NONEXISTENT_REPORTING_DATE`. Exclusive endpoints may gap-forward through a skipped label via `startOfCivilDayUtcMs`. Skipped dates are never classified as free or occupied.

### Historical second-level precision
Gap adjustment preserves milliseconds/seconds (`addWallMs`). `elapsedDurationMinutes` may be non-integer when historical second-level offsets apply; callers must not silently round before reporting.

### Public versus internal expansion
- `expandWorkIntervals`: public dates only; max 366 inclusive days; no caller `maxSpanDays` bypass; scans for nonexistent dates.
- `expandWorkIntervalsForCalendarGrid`: internal dates (1899–2101); fixed 400-day allowance for adjacent-month padding only.

### Schedule validation guarantee
1. **Nominal cycle (timezone-independent):** every work slot’s civil-minute interval is checked for half-open overlaps, including one-period wraparound (Phase 1B.2). Exact adjacency is allowed.
2. **Bounded resolved windows:** around the anchor and override dates (cycle length + lookback + max nominal). Overlapping resolved intervals are rejected. Unresolvable DST gap days are skipped in the resolved pass (nominal validation already covers structural conflicts).
3. Does **not** claim every day 1900–2100 is conflict-free under every historical transition outside validated windows.
4. Public override mutations: `applyValidatedOverride` / `removeValidatedOverride` only (raw map helpers are internal).

### Performance strategy
Projection-local civil-day bounds cache; occupancy index built once per expand; operation-local `withTimezoneResolveCache` for civil→UTC resolves. No unbounded global offset cache.

Historical mobile Jest at pin (Codex): 16 suites / 174 tests — not re-executed unless noted.
