# SHIFT WORK TOOLS — Phase 0C Technical Architecture

**Document status:** PHASE 0C.2 — READY FOR FINAL P1-2 CLOSURE  
**Date:** 2026-11-27 (0C.2 targeted contract correction)  
**Companions:** Product Spec, SEO Map, Implementation Plan  
**Phase 0A:** `SHIFT_WORK_PHASE0A_TECHNICAL_AUDIT.md` (unchanged)

Evidence labels: `VERIFIED` | `APPROVED` | `PROPOSED` | `UNKNOWN` | `BLOCKED` | `DEFERRED` | `RESOLVED IN SPECIFICATION`

---

## 0. Phase 0C.1 / 0C.2 — Independent Review Resolution

Independent Codex recheck (post-0C.1): **P0 none.** P1-1/P1-3/P1-4 **PASS.** P1-5 **PASS** (deferred with mandatory privacy gate). P2/P3 and site-wide Share accepted. **P1-2 partially resolved** — remaining blocker closed in §6.8–§6.11 (public vs internal civil-date boundaries). Runtime behavior is **not** marked verified by documentation alone.

### 0.1 Review resolution matrix

| Finding | Severity | Correction | Document/section | Status | Blocks Phase 1A |
|---|---|---|---|---|---|
| P1-1 Duration / timezone | P1 | Nominal wall-clock duration; IANA schedule TZ; independent instant resolve; DST policy; field names; test vectors | §6, §5.2, §6.2 | **PASS** (spec) — pending owner APPROVED | Yes — until owner APPROVED |
| P1-2 Interval / range / overlap / clipping | P1 | Half-open intervals; clipping; overlap; **public vs internal date bounds**; bounded lookback; cross-TZ expansion; vectors A–F | §6.5–§6.11 | **RESOLVED IN SPECIFICATION — PENDING TARGETED INDEPENDENT CLOSURE** | Yes — until closure + owner APPROVED |
| P1-3 Manual overrides | P1 | Assignment-date-scoped overrides; overnight carry-in unchanged; one assignment per start date | §7 | **PASS** (spec) — pending owner APPROVED | Yes — until owner APPROVED |
| P1-4 Persistence / JSON backup | P1 | Load/save result enums; anti-loss; public backup format ≠ storage; Phase 5A implement | §9 | **PASS** (spec); impl **DEFERRED TO Phase 5A**; concurrent-tab CAS note §9.3.1 | Yes at contract level until owner APPROVED |
| P1-5 Privacy / session replay | P1 | Mandatory privacy gate before real-data UI; Metrika `webvisor: true` noted | §12, Plan | **PASS** — **DEFERRED TO named privacy gate BEFORE Phase 2A real-data UI** | Blocks real-data UI / release, not pure 1A domain |
| PDF downloadable | P2→product | Direct PDF mandatory + print; pdf-lib spike in 5B | §10.1, Product | **RESOLVED IN SPECIFICATION** | No (blocks 5B release) |
| ICS octet folding / UID | P2 | Exclusive DTEND; 75 **octets**; stable assignment UID; UTC export | §10.2 | **RESOLVED IN SPECIFICATION** | No |
| CSV injection / Unicode | P2 | Leading whitespace/control; limits; schema | §10.3 | **RESOLVED IN SPECIFICATION** | No |
| Preset status split | P2 | verification / applicability / releaseEligibility; crew maps explicit | §8 | **RESOLVED IN SPECIFICATION** | No (blocks shipping unvalidated pages) |
| Panama≡Pitman | P2 | Conditional equivalence only after full compare | SEO Map §2 | **RESOLVED IN SPECIFICATION** | No |
| SEO x-default / national-only | P2 | Future adapt `localizedContentMetadata`; no fake EN | SEO Map §1/§9 | **RESOLVED IN SPECIFICATION** | No |
| useClientT unstable `t` | P2 | Stable namespacesKey VERIFIED; do not put `t` in effect deps | §11.2 | **RESOLVED IN SPECIFICATION** | No |
| Comparison timezone | P2 | One reporting TZ; shared interval engine; earliest longest streak | §11 | **RESOLVED IN SPECIFICATION** | No |
| Mobile provenance / base branch | P2 | Immutable pin `b75d5cd…`; proposed worktree plan | §1 | **RESOLVED IN SPECIFICATION** | Process |
| Auth future | P3 | Site-wide Auth.js+PostgreSQL future ADR; no silent wipe | §9.6 | **DEFERRED** | No |
| Site-wide share | Addendum | Reusable share service/component; Shift Work MVP surface; no personal data in URLs | §10.4, Product §9.1 | **RESOLVED IN SPECIFICATION** | No |

**Owner APPROVED** status for P1 contracts is still required before Phase 1A (G0). **P1-2** additionally requires targeted independent closure of §6.8–§6.11.

---

## 1. Git Baseline (Phase 0C.1)

### 1.1 first-calc.com — VERIFIED (Codex + local recheck)

| Field | Value |
|---|---|
| Path | `D:\petProject\first-calc` |
| Branch (checkout) | `integration/first-calc-propisyu-e1-e2` |
| HEAD | `02e8852c00b4b429abc4f0bb527628db70ce81ab` |
| Local `main` | `046b930023e50669f69b2eaf8a1e089f20d0f3b0` |
| Cached `origin/main` | `35a32044a83988ffe05f7f39a4392c6b4decb2ec` |
| Live remote `main` (Codex review) | `73ce02abf450de27af78592f00cac61cc687c656` (includes merge PR #7) |
| Codex note | Live remote main file tree matched integration checkout; integration behind by one merge commit and had **no unique changes** |
| Production SHA | **UNKNOWN** — do not claim live `main` is deployed |
| Working tree | `M playwright-report/index.html`; untracked Phase 0A/0C docs |

### 1.2 Proposed future implementation setup — PROPOSED (requires separate authorization)

| Item | Proposal |
|---|---|
| Branch | `feature/shift-work-tools` |
| Worktree | `D:\petProject\first-calc-shift-work` |
| Base | Freshly verified current `origin/main` |
| Preserve | Original worktree unchanged |
| Transfer | Explicitly copy five Phase 0A/0C markdown docs into feature worktree |
| Exclude from commits | `playwright-report/index.html` |

**Do not create branch/worktree in Phase 0C.1.**

### 1.3 Mobile provenance — VERIFIED pin

| Field | Value |
|---|---|
| Path | `D:\petProject\shiftCalendarRuStore` |
| **Immutable source pin** | `b75d5cdeb091d64eca396b158c62482d1fe91e5f` |
| Note | Mobile HEAD may move; **do not** use moving HEAD as transfer baseline |
| Codex mobile tests @ pin | 16 suites PASS, 174 tests PASS — verify **existing mobile** behavior, **not** future web `WorkInterval` |

No shared npm package in MVP phases.

---

## 2. Integration (unchanged intent)

**ADR-SW-001 (PROPOSED):** Thematic hub `app/[locale]/(main)/shift-work/**` analogous to `/tools` + `lib/tools/registry.ts`. Page registry owns routes, metadata, sitemap eligibility, navigation, release flags.

Proposed layout: `lib/shift-work/{domain,presets,persistence,export,registry,comparison}/`, `components/shift-work/**`, `locales/*/shift-work/**`, tests under `tests/unit/shift-work` and `e2e/shift-work-*.spec.ts`.

---

## 3. Mobile Reuse Matrix (0C.1 corrected)

Source: pin `b75d5cdeb091d64eca396b158c62482d1fe91e5f`.

| Area | Mobile source | Strategy | Notes |
|---|---|---|---|
| Civil-date arithmetic | `domain/dates.ts` | **REUSE** where verified | UTC-midnight civil delta; leap-safe parse |
| Positive modulo / cycle index | `domain/cycle.ts` | **REUSE** where verified | Day-diff + modulo; pre-anchor dates OK |
| Clock parse | `domain/time.ts` (`parseClockTime`, …) | **REUSE** where verified | `HH:mm` |
| Device-local Date helpers | `calendarDateFromDate`, `todayCalendarDate`, `localDateTimeFromCalendarClock` | **ADAPT** | Must not silently override schedule IANA TZ |
| Basic types | `types/schedule.ts`, `types/overrides.ts` | **REUSE or ADAPT** | Extend for duration/TZ fields |
| Schedule factories | `domain/schedule.ts` | **ADAPT** | Separate deterministic domain from `Date.now()` / `Math.random()` ID generation (inject `IdFactory` / `Clock`) |
| Duration | `domain/time.ts`, `duration.ts` | **ADAPT** | Align to §6 nominal vs elapsed |
| Overrides | `domain/overrides.ts` | **ADAPT** | Day-cell effective day → assignment-date-scoped (§7); intentional web difference |
| Statistics | `domain/stats.ts`, `insights.ts` | **ADAPT** | Occupancy + clipping semantics |
| Comparison | `domain/profiles.ts` `findCommonDaysOff` | **ADAPT** | Must use shared interval engine |
| Export model | `domain/export-calendar.ts` | **EXTRACT + ADAPT** | Brand/footer; feed PDF/print |
| Mobile backup schema | `domain/backup.ts` | **DO NOT DIRECTLY REUSE** | Public web backup has own format id/version |
| format / salary / notifications / RN UI | various | **REIMPLEMENT / NOT REQUIRED** | |

---

## 4. Domain Field Contracts (duration-first)

### 4.1 ShiftDefinition (PROPOSED)

```ts
type ShiftKind = 'day' | 'evening' | 'night' | 'work' | 'off' | 'custom'

type ShiftDefinition = {
  id: string
  nameKey?: string
  name?: string
  shortName: string
  kind: ShiftKind
  /** Local wall-clock start `HH:mm` on the assignment civil date; null if off. */
  startTime: string | null
  /**
   * Nominal scheduled length in whole minutes (> 0 for work).
   * This is the MVP source of truth for “how long is this shift on the wall clock.”
   * Prefer this over ambiguous endTime-only or unnamed spanHours.
   */
  nominalDurationMinutes: number | null
  /**
   * Optional break allowance in minutes. Position within the shift is UNKNOWN in MVP.
   * Must NOT be arbitrarily subtracted from period-clipped elapsed occupancy minutes.
   * Must NOT make a civil date fully free.
   */
  breakMinutes: number
  colorToken: string
  countsAsWork: boolean
}
```

**Deprecated for new web contracts:** bare `spanHours` without naming. If a preset catalog uses multi-day lengths, store them as `nominalDurationMinutes` (e.g. 48×60).

**Mobile compatibility note:** Mobile `shiftDurationMinutes(start,end)` with equal clocks ⇒ 24h is **VERIFIED** mobile behavior. Web adapters may derive `nominalDurationMinutes` from start/end when importing mobile-like defs, then persist nominal minutes explicitly.

### 4.2 Derived duration terms (normative)

| Term | Definition |
|---|---|
| `nominalDurationMinutes` | Scheduled wall-clock length from definition |
| `grossScheduledDurationMinutes` | Same as nominal in MVP (alias for clarity in docs/UI) |
| `breakMinutes` | Optional unpaid/paid break allowance **without** known position |
| `netScheduledDurationMinutes` | `max(0, nominalDurationMinutes - breakMinutes)` — **display/payroll-adjacent only**; **not** used for occupancy or period-clipped elapsed in MVP |
| `elapsedDurationMinutes` | Difference of resolved absolute instants (`endInstant - startInstant`) in real time |
| Actual interval occupancy | Half-open real interval `[startInstant, endInstant)` mapped onto civil dates in the **schedule timezone** (or reporting TZ when documenting comparison) |

### 4.3 ShiftSchedule

```ts
type ShiftSchedule = {
  id: string                    // stable; not regenerated on each save
  name: string
  patternId: string
  anchorDate: string            // YYYY-MM-DD
  cycleOffset: number           // explicit; not inferred solely from crewCount
  cycle: string[]               // shift definition ids; length 1..MAX_CYCLE_LENGTH
  shiftDefinitions: ShiftDefinition[]
  timezone: string              // IANA; required for timed resolve/export
  weekStart: 0 | 1
  schemaVersion: number
  revision: number              // monotonic; conflict detection
  updatedAt: string             // ISO-8601 instant
}
```

**Invariant:** Browser/device TZ must **not** silently override `schedule.timezone` for interval resolution.

### 4.4 WorkInterval

```ts
type WorkInterval = {
  scheduleId: string
  /** Stable per start-date assignment identity (see §7). */
  assignmentId: string
  shiftDefinitionId: string
  assignmentDate: string        // civil start date of this assignment
  startInstant: string          // ISO-8601 UTC instant after TZ resolve
  endInstant: string            // ISO-8601 UTC instant; interval is [start, end)
  startLocal: { date: string; time: string }
  endLocal: { date: string; time: string }
  nominalDurationMinutes: number
  elapsedDurationMinutes: number
}
```

---

## 5. Date-only arithmetic (civil)

**REUSE** mobile approach for civil grids/cycles:

- Identity: `YYYY-MM-DD`
- Day delta via UTC midnight ms in civil calculation space (`dates.ts`)
- Do **not** iterate local `Date` by adding 86_400_000 as the primary calendar stepper

Cycle index: `positiveModulo(calendarDaysBetween(anchor, date) + cycleOffset, cycleLength)`.

---

## 6. Duration, timezone, intervals, ranges (P1-1 / P1-2)

### 6.1 Resolve algorithm (PROPOSED — MVP)

1. Assignment civil date `D` + `startTime` + `timezone` → **original** local civil datetime (not yet DST-adjusted).  
2. Derive **nominal civil end** by adding `nominalDurationMinutes` to that **original** civil start (wall-clock / civil arithmetic in the schedule timezone).  
3. Resolve original local start → `startInstant` with DST policy (§6.2).  
4. Resolve nominal civil end → `endInstant` **independently** with the same DST policy.  
5. `elapsedDurationMinutes = (endInstant - startInstant) / 60_000`.  
6. Reject non-positive or invalid resolved intervals with typed `ValidationError`.  
7. Never silently drop a scheduled work assignment because of DST; do not present the date as free when validation fails — surface the error.

**Alternative considered:** Always compute end as `startInstant + nominalDurationMinutes` in UTC (elapsed ≡ nominal always). **Rejected for MVP** because wall-clock “24h shift” across DST must show 23/25 elapsed hours (vectors §6.9). If owner prefers UTC-add semantics, that is an **OWNER DECISION** changing vectors 5–6.

### 6.2 DST policy (accepted direction; Phase 1B implement)

| Case | Policy |
|---|---|
| Nonexistent local time (spring forward) | Shift **forward** by the transition gap to the next valid local time |
| Ambiguous local time (fall back) | Choose the **earlier** occurrence |
| Consistency | Same policy for start and end; nominal civil end is from **original** start, then both ends resolve independently |
| Failure | Typed validation error; do **not** silently remove the shift or invent a free day |

**Non-blocking clarification fixtures — `America/New_York`, spring-forward date `2025-03-09`:**

| Case | Original civil start | Nominal duration | After independent resolve | Expected |
|---|---|---|---|---|
| 1 | `02:30` | 30 minutes | start → `03:30`; end → `03:00` | Typed validation error (**negative** interval) |
| 2 | `02:30` | 60 minutes | start → `03:30`; end → `03:30` | Typed validation error (**zero-length** interval) |

Add an independently calculated **end-in-gap** fixture in Phase 1B (nominal civil end lands in the spring gap; end resolves forward; assert elapsed vs error per policy). **Do not change** the accepted DST policy above. Implementation remains Phase 1B.

Compatibility: implementable with `Temporal` (future) or approved TZ library. **No install in 0C.2.**

### 6.3 Half-open intervals

All actual work intervals are **`[startInstant, endInstant)`**.

A shift ending exactly at local midnight of date `N` does **not** occupy civil date `N` (occupies through end of previous civil day only).

### 6.4 Public reporting range

- Input: civil `from` **inclusive**, civil `to` **inclusive**, plus `reportingTimezone` (usually `schedule.timezone`; comparison uses one explicit shared reporting TZ).  
- Internal instant range: `[startOfCivilDay(from), startOfCivilDay(dayAfter(to)))` in `reportingTimezone`.

### 6.5 Range expansion vocabulary

| Term | Meaning |
|---|---|
| Shift starts in range | `assignmentDate ∈ [from, to]` (civil) |
| Intervals overlapping range | `interval ∩ reportingInstantRange ≠ ∅` |
| Carry-in | Starts before `from`, overlaps range |
| Carry-out | Ends after end of `to`, overlaps range |
| Full interval | Entire interval ⊆ reporting instant range |
| Clipped interval | Intersection with reporting instant range for **period elapsed stats** |
| Occupied civil date | Some work interval overlaps that civil day’s half-open local day span |
| Fully free civil date | No work interval overlaps that civil day |

**Bounded lookback (civil days) — normative:**

```
MAX_NOMINAL_DURATION_MINUTES = 4320   // 72 hours
LOOKBACK_DAYS = ceil(MAX_NOMINAL_DURATION_MINUTES / 1440) + 2
             = ceil(4320 / 1440) + 2
             = 3 + 2
             = 5
```

Rationale: maximum nominal wall duration expressed in **whole civil days** (`1440` minutes/day), plus **+2** civil days buffer for timezone-boundary skew when schedule TZ ≠ reporting TZ. Units are **civil days**, not unbounded time scan. This bound does **not** replace assignment expansion / calculation range limits (§6.8).

### 6.6 Statistics clipping

- Period **elapsed** hours: sum of clipped intersections only.  
- **Break minutes** without position: **not** subtracted from clipped elapsed.  
- Occupancy / fully-free: ignore breaks.  
- Exports: may emit **complete** intervals per §10 policy (not necessarily clipped).

### 6.7 Overlap policy (single personal schedule)

- At most **one effective work assignment per assignment start date**.  
- If expansion would create overlapping occupied intervals from two assignments → **conflict**: reject the mutating operation; **preserve** prior valid workspace.  
- Occupancy uses **interval union** (no double-count of overlapping minutes).  
- Do **not** silently sum overlapping assignments as independent elapsed work.  
- Legacy/malformed import: fail validation; do not load as valid; keep previous workspace.

### 6.8 Layered date validation (P1-2 remaining blocker — 0C.2)

**Separate layers — do not collapse:**

| Layer | Applies to | Inclusive range / rule |
|---|---|---|
| **Public input validation** | User-selectable dates and public date inputs (anchor, reporting from/to, lookup, override date pickers) | `1900-01-01` … `2100-12-31` |
| **Internal civil-date representation** | Derived dates from carry-in/out, exclusive endpoints, nominal end, TZ conversion | `1899-01-01` … `2101-12-31` (**PROPOSED** representation ceiling; **not** user-selectable) |
| **Calculation / reporting range validation** | Interactive & export reporting spans | ≤ 366 civil days; from/to must pass **public** input validation |
| **Assignment expansion bounds** | Candidate generation | Finite `LOOKBACK_DAYS = 5` + symmetric forward need from max duration; hard cap `Max expansion intervals = 20_000` |

**Rules:**

- Internal helpers **must not** apply public input guards to legitimately derived dates (e.g. `2101-01-01` as exclusive end, `1899-12-27` lookback).  
- Internal representation limits **do not** replace bounded expansion limits.  
- If any supported IANA timezone / interval operation requires a civil date outside `1899-01-01`…`2101-12-31`, Phase 1B must document the precise case and propose a safe widened representation — **do not** silently widen public input.

Other finite bounds (unchanged intent):

| Bound | Value |
|---|---|
| `MAX_NOMINAL_DURATION_MINUTES` | `4320` (72h) |
| Max cycle length (daily positions) | **366** (web; mobile UI max 31 is intentional app UX) |
| Min cycle length | 1 |
| Max overrides | 2_000 |
| Max interactive reporting range | 366 civil days |
| Max export range | 366 civil days |
| Max expansion intervals per query | 20_000 |
| Max backup file size | 1.5 MiB |
| Max backup string field length | 2_000 |
| Max nesting depth (backup JSON) | 8 |

### 6.9 Cross-timezone expansion (schedule TZ ≠ reporting TZ)

When `schedule.timezone` and `reportingTimezone` differ:

1. Resolve the reporting civil `from`/`to` into **instant** boundaries in `reportingTimezone`: `[startOf(from), startOf(dayAfter(to)))`.  
2. Convert those instant boundaries into the **schedule timezone** civil timeline as needed for candidate discovery.  
3. Determine candidate **assignment start dates** using bounded lookback (`LOOKBACK_DAYS`) and required TZ boundary handling — **not** by blindly clipping to the reporting civil `from`/`to` strings.  
4. Generate candidate work intervals in the schedule timezone (resolve to instants).  
5. Filter / clip by **actual instant overlap** with the reporting instant range.

Do **not** exclude an assignment solely because its schedule-civil start date differs from the reporting civil date.

### 6.10 Normative occupancy vectors (prior set)

Assume IANA `America/New_York` unless noted. Non-DST examples use dates outside US transitions.

1. **Midnight end non-occupation:** Start `2025-03-10` `08:00`, nominal 16h → end local `2025-03-10` `24:00` ≡ `2025-03-11` `00:00`. Occupied: `2025-03-10` only. `2025-03-11` not occupied.  
2. **Carry-in elapsed:** Prev day `20:00`→`08:00` (12h nominal). For reporting day = current: clipped elapsed on current = **8h** (non-DST).  
3. **Carry-out elapsed:** Current `23:00`→ next `07:00`. Clipped elapsed on current = **1h** (non-DST).  
4. **48h:** Monday `08:00` + 48h nominal, no DST → end Wednesday `08:00`; occupied civil dates = Mon, Tue, Wed (**3**).  
5. **DST spring 24h wall:** Local 24h nominal across US spring-forward → `elapsedDurationMinutes = 23×60`.  
6. **DST autumn 24h wall:** Local 24h nominal across US fall-back → `elapsedDurationMinutes = 25×60`.  
7. **Overlap conflict:** Two assignments whose intervals overlap → operation rejected; occupancy minutes not double-counted; prior workspace unchanged.

Additional required vectors: ordinary day shift; overnight; nonexistent local start; ambiguous local start; browser TZ ≠ schedule TZ (resolve using schedule TZ only). Exact transition fixture dates locked in Phase 1B.

### 6.11 Boundary acceptance vectors A–F (P1-2 closure — 0C.2)

Ordinary boundary examples use **UTC** unless another timezone is specified. Spec-level expected results; runtime verification is Phase 1B.

#### Vector A — Maximum public reporting date

- Public range: `2100-12-31` … `2100-12-31`.  
- Expected internal reporting interval: `[2100-12-31T00:00:00Z, 2101-01-01T00:00:00Z)`.  
- Expected: public input **accepted**; exclusive internal boundary `2101-01-01` **accepted** by internal representation; **no** invalid-year error.

#### Vector B — Carry-out beyond maximum public year

- Assignment: `2100-12-31` `08:00`, nominal **48h**, TZ **UTC**.  
- Expected full interval end: `2101-01-02` `08:00` UTC; elapsed **48h**; occupied civil dates across full interval: `2100-12-31`, `2101-01-01`, `2101-01-02` (**3**).  
- Reporting period `2100-12-31`…`2100-12-31`: clipped elapsed **16h** (`08:00`–`24:00`).  
- Underlying assignment **not** truncated; stats clipped correctly.

#### Vector C — Carry-in before minimum public year

- Reporting range: `1900-01-01`…`1900-01-01`.  
- Derived assignment: `1899-12-31` `20:00`, nominal **12h**, TZ **UTC** → ends `1900-01-01` `08:00`.  
- Expected: clipped elapsed in reporting range **8h**; `1900-01-01` occupied and **not** fully free; internal assignment date accepted; public input validation unchanged (user still cannot pick `1899-12-31`).

#### Vector D — Bounded lookback

- Reporting start: `1900-01-01`; `LOOKBACK_DAYS = 5`.  
- Earliest lookback candidate: `1899-12-27`.  
- Internal arithmetic **must** accept `1899-12-27`.

#### Vector E — Public input rejection

- User selects `1899-12-31` or `2101-01-01` → **rejected** as public input.  
- Same calendar dates remain representable internally when derived (Vectors A–D).

#### Vector F — Different reporting timezone

**F1 — Honolulu → Kiritimati**

- Schedule TZ: `Pacific/Honolulu`. Reporting TZ: `Pacific/Kiritimati`. Reporting civil date: `2027-01-01`.  
- Derived assignment: `2026-12-31` `08:00` in `Pacific/Honolulu`, nominal **12h**.  
- Instant sketch (for fixtures; lock exact offsets in Phase 1B against TZDB):  
  - Assignment: `[2026-12-31T18:00:00Z, 2027-01-01T06:00:00Z)` (Honolulu is UTC−10; 08:00–20:00 local).  
  - Reporting `2027-01-01` in Kiritimati (UTC+14): `[2026-12-31T10:00:00Z, 2027-01-01T10:00:00Z)`.  
- Expected: assignment **overlaps** reporting period; clipped elapsed inside reporting period = **12h** (full assignment ⊆ reporting instant range in this sketch); reporting date occupied; assignment **not** excluded merely because schedule-civil start ≠ reporting civil date.

**F2 — Reverse direction (assignment civil start after reporting `to`)**

- Schedule TZ: `Pacific/Kiritimati`. Reporting TZ: `Pacific/Honolulu`. Reporting civil `to` (and from): `2026-12-31`.  
- Derived assignment start civil in schedule TZ: `2027-01-01` `00:30`, nominal duration short enough that the interval still overlaps Honolulu’s `2026-12-31` local day in instant space.  
- Expected: candidate discovery via instant-boundary conversion + lookback **includes** this assignment despite schedule-civil start **after** reporting civil `to`; filter by instant overlap; do not reject solely on civil string compare.

Phase 1B must pin F1/F2 to exact TZDB instants; the normative rule is instant-overlap expansion, not civil-string equality.

---

## 7. Manual override contract (P1-3)

### 7.1 Scope — assignment-date-scoped (PROPOSED MVP)

An override keyed by civil date `D` applies **only** to the assignment whose **`assignmentDate === D`** (the shift that **starts** on `D`).

It does **not** cancel or rewrite an earlier assignment that merely **occupies** `D` via overnight/multi-day continuation.

### 7.2 Example (normative)

- Monday assignment: `20:00` → Tuesday `08:00`.  
- Tuesday override: Off (cancel Tuesday-starting assignment).  

**Expected:**

- Tuesday-starting assignment cancelled / absent.  
- Monday shift **unchanged**.  
- Tuesday **occupied until 08:00** (carry-in).  
- Tuesday is **not** fully free.  
- Calendar, stats, comparison, ICS/CSV/PDF agree.

### 7.3 Semantics

| Operation | Behavior |
|---|---|
| Precedence | Override for `D` replaces pattern assignment starting on `D` |
| Replacement | Override may supply alternate shift definition / times / nominal duration |
| Cancellation | Non-work override types ⇒ no work assignment starts on `D` |
| Reset | Removing override restores pattern assignment for `D` |
| Extra shift | MVP: **not** supported as second overlapping assignment; use replace |
| Duplicates | One override record per date key; upsert replaces |
| Identity | `assignmentId = f(scheduleId, assignmentDate)` stable across type edits |

**MVP:** One effective assignment per start date; partial cancellation of an earlier multi-day shift is **DEFERRED**.

### 7.4 Mobile vs web

Mobile `getEffectiveDay` composes base cycle cell + override for **that calendar date’s displayed cell** (`overrides.ts`). Web MVP **intentionally adapts** to assignment-start scoping so overnight carry-in remains visible when a later day is marked off. Documented intentional difference; golden parity tests apply only where semantics align.

---

## 8. Preset registry corrections

Separate fields:

```ts
type PresetRecord = {
  id: string
  verificationStatus: 'verified' | 'requires-domain-validation' | 'deferred'
  applicability: 'universal' | 'organization-specific' | 'market-specific'
  releaseEligibility: 'releasable' | 'internal-only' | 'blocked'
  cycle: string[]
  shiftDefinitions: ShiftDefinition[]
  /** Explicit map, e.g. { A: 0, B: 1, C: 2 } — NEVER derive solely from crewCount. */
  crewOffsetByLabel?: Record<string, number>
  assumptions: string[]
  testVectorIds: string[]  // fixtures independent of implementation under test
}
```

Rules:

- `verified` + `organization-specific` ≠ automatic universal marketing.  
- Indexable page only if `releaseEligibility === 'releasable'` **and** `verificationStatus === 'verified'`.  
- Panama vs Pitman: declare equivalent **only** after comparing full cycle, day/night rotation, durations, start times, anchor semantics, crew phases — not merely “both 2-2-3”.  
- Cycle array must allow length up to web max (366), including 28/28.  
- Complex presets stay unreleased until validated.

---

## 9. Persistence & JSON backup (P1-4)

**Implementation phase:** 5A. **Contracts locked here.**

### 9.1 Local-first

No mandatory auth; no backend DB; no cloud sync in MVP; no session credentials in `localStorage`; schedules stay client-side.

### 9.2 Repository interface (PROPOSED)

Promise-based, independent of React and domain math:

```ts
type LoadResult =
  | { status: 'missing' }
  | { status: 'valid'; workspace: PersistedWorkspace; revision: number }
  | { status: 'unavailable'; reason: string }
  | { status: 'corrupt'; rawPreserved: true }
  | { status: 'unsupported_version'; version: number; rawPreserved: true }

type SaveResult =
  | { status: 'success'; revision: number }
  | { status: 'validation_failure'; errors: string[] }
  | { status: 'quota_failure' }
  | { status: 'storage_unavailable' }
  | { status: 'write_failure'; reason: string }
  | { status: 'revision_conflict'; currentRevision: number }

interface ShiftWorkStorage {
  loadWorkspace(): Promise<LoadResult>
  saveWorkspace(workspace: PersistedWorkspace, expectedRevision: number | null): Promise<SaveResult>
  clearWorkspace(): Promise<SaveResult>
}
```

Rules:

- Never report `success` after failed write.  
- Never overwrite corrupt / unsupported-version raw payload with defaults.  
- Preserve original bytes until migration succeeds.  
- SSR: no `localStorage` access on server.

### 9.3 Anti-loss

- Ignore late async restore if session `revision`/`dirty` newer (monotonic token).  
- Multi-tab: `revision` + `storage` event; conflict → `revision_conflict`, do not clobber silently.  
- Cross-page: shared workspace + explicit Apply for landing defaults (Product Spec precedence).  
- Reset: confirm UX.  
- Failed migration: keep raw; surface error.

Keys (PROPOSED): `first-calc.shift-work.v1.workspace`, `first-calc.shift-work.v1.prefs`.

#### 9.3.1 Concurrent storage — mandatory Phase 5A acceptance (non-blocking for G0)

Storage `storage` events and revision metadata alone **do not** constitute atomic compare-and-swap.

Before Phase 5A acceptance:

1. Define an explicit conflict-handling strategy (e.g. last-write-wins with user-visible conflict banner; or fail closed on `revision_conflict` requiring reload/merge choice).  
2. Test **simultaneous writes from two browser tabs**.  
3. Do **not** claim guaranteed prevention of lost updates without evidence from that test.

No persistence implementation in Phase 0C.2.

### 9.4 Public JSON backup (MVP Core — Phase 5A)

Distinct from internal storage serialization:

| Field | Rule |
|---|---|
| `formatId` | `first-calc.shift-work.backup` |
| `formatVersion` | integer starting at 1 |
| Required | formatId, formatVersion, schedule, overrides, exportedAt |
| Stable IDs | preserve schedule.id |
| Max size / depth / string | per §6.8 |
| Unknown fields | preserve on round-trip if non-dangerous; ignore dangerous keys (`__proto__`, `constructor`, etc.) |
| Mobile backup | **not** accepted as drop-in |

Import flow: read → validate → preview → explicit confirm replace → persist → success only if `SaveResult.success`. On failure, current workspace unchanged. MVP = **replace workspace** (no auto-merge). ID collision: replacement wins after confirm.

### 9.5 Future auth (DEFERRED ADR)

Possible later: site-wide Auth.js + PostgreSQL. When introduced: no silent delete of anonymous data; explicit import-to-account; local recoverable; deliberate conflict UX. No auth/API/DB in MVP.

---

## 10. Exports

### 10.1 PDF & print (corrected)

| Requirement | Decision |
|---|---|
| Browser print | **Mandatory** additional option |
| Direct downloadable PDF | **Mandatory** — print alone **insufficient** |
| Server-side PDF with schedule upload | **Forbidden** for MVP |

**Phase 5B spike (preferred):** client `pdf-lib`, vector layout, pure export model, lazy load, self-hosted font, `@pdf-lib/fontkit` if required. **Do not install in 0C.1.**

Spike acceptance: month + year; A4 + US Letter; readable text; DE + pt-BR characters; print readability; font + dependency licenses; bundle size; generation time; memory; deterministic fixtures; browser compatibility; **clickable absolute source URL** on the PDF. **Do not claim PDF/UA** without evidence. If spike fails → document alternatives + owner decision.

### 10.2 ICS (corrected)

- RFC 5545; UTF-8; CRLF; escaping; **line fold at 75 octets** (not 75 chars).  
- Exclusive `DTEND` (aligns with half-open real intervals).  
- Preferred MVP: resolve in schedule IANA TZ → export as **UTC** (`Z`).  
- Export **complete** intervals that **overlap** the selected civil export range (document inclusion of carry-in).  
- UID identity: stable `scheduleId` + `assignmentId` (assignment date based). **Do not** embed mutable `shiftDefId` in UID.  
- `SEQUENCE` does **not** guarantee update semantics for manual re-import — recommend dedicated external calendar; distinguish **download** vs **subscribe**.  
- No off-day events by default.  
- Duplicate import limitations documented in UI copy.

### 10.3 CSV (corrected)

Columns (PROPOSED):  
`assignment_id,assignment_date,start_local_date,start_local_time,end_local_date,end_local_time,start_utc,end_utc,timezone,shift_definition_id,short_name,kind,nominal_duration_minutes,elapsed_duration_minutes`

- Unambiguous ISO civil dates; times `HH:mm`; UTC instants ISO-8601.  
- Full RFC4180 escaping; UTF-8 (BOM optional — document choice in 5B).  
- Row cap / byte cap aligned with export range limits.  
- Formula injection: neutralize dangerous leading chars **including after leading whitespace/controls** (`=`, `+`, `-`, `@`, tab, CR, etc.). Unicode spreadsheet cases required in tests.

### 10.4 Site-wide share architecture (0C.1 addendum) — PROPOSED

**Product decision:** Sharing is a **site-wide** first-calc.com capability. Shift Work Tools is the first vertical to integrate a reusable share layer; other calculators adopt later. This does **not** expand Phase 0C.1 into a full site-wide implementation.

#### Existing evidence — VERIFIED

`components/footer/share-buttons.tsx`: Web Share API feature detection, `navigator.clipboard` fallback, optional Telegram/WhatsApp/X/Facebook URL builders (no third-party social SDKs). Suitable as a **pattern**, insufficient for result summaries, preview, PDF attribution, or calculator action panels.

#### Proposed modules

```
lib/share/
  types.ts           # SharePayload, ShareChannel, ShareResult
  build-share-text.ts
  source-url.ts      # locale-aware absolute public tool URL (localePath/localeUrl)
  clipboard.ts
  web-share.ts       # feature detect; files if supported
components/share/
  share-action-panel.tsx   # reusable UI
  share-preview-modal.tsx  # inspect before send (personal content)
```

Independence: share helpers must not import Shift Work domain math. Shift Work passes a `SharePayload`; future calculators do the same.

#### SharePayload (illustrative)

```ts
type SharePayload = {
  toolName: string
  summaryText: string          // human-readable; user-visible in preview
  sourceUrl: string            // absolute https://first-calc.com/... public tool URL
  attributionLine: string      // discreet First Calc line
  files?: File[]               # optional (post-MVP image / native file share)
  containsPersonalData: boolean
}
```

#### Channel preference

1. Web Share API when supported (include `files` only when supported and user opted in).  
2. Native file share when supported.  
3. Clipboard fallback (`copy link`, `copy result`).  
4. Optional direct messenger `https://…` links (same approach as footer) — **no** social SDKs.

No auth, backend storage, or cloud required.

#### Privacy / anti-patterns

- Never auto-share.  
- If `containsPersonalData`, require preview + explicit confirm.  
- MVP: **do not** encode personal schedules into URLs (no indexable personal state links).  
- No calculation results, labels, dates, or schedules in analytics properties.  
- No private data in referral/UTM params (referral may carry stable public page id / tool slug only).  
- Web Share resolve ≠ delivery proof.

#### Phase 5B share acceptance (non-blocking for G0; mandatory for 5B)

- User **cancellation** must not: auto-copy clipboard, open a messenger, or emit `share_completed`.  
- Unsupported Web Share API → clear **manual** fallback.  
- Permission failures → clear **manual** fallback.  
- Native share only via **explicit user action** with required transient activation.  
- External messengers must not receive personal content before explicit confirmation.  
- Source URL must remain correct after client-side navigation; derived from **current public tool identity + locale** (recompute on share; do not freeze mount-only URL).  
- **Do not** copy Footer `ShareButtons` mount-only URL state management into the new share service.  
- Test secure-context and browser capability requirements.  
- PDF attribution must contain a **genuinely clickable** link.

Do not implement sharing in Phase 0C.2.

#### Phase 7 share analytics (non-blocking for G0)

- `share_completed` = successful **API handoff where observable** (e.g. `navigator.share` resolved without abort).  
- It does **not** mean message delivery, recipient receipt, recipient open, or confirmed referral.  
- `share_referral_visit` only from an actually observable and permitted signal.  
- No personal schedule data or private identifiers in analytics.

#### PDF / image attribution

- PDF (Phase 5B): clickable absolute source URL annotation/link.  
- Images (post-MVP): discreet branding + readable `first-calc.com`; put active URL in accompanying share text when the channel allows.

#### Roadmap mapping

| Phase | Share work |
|---|---|
| 2A/2B | Define action-panel integration points (API + UI shell; may stub) |
| 5B | Text/link sharing + PDF clickable source + §10.4 Phase 5B acceptance |
| 5C | Days Off Together result sharing |
| 7 | Privacy-safe share analytics + referral visit (handoff ≠ delivery) |
| Post-MVP | Branded PNG; shareable configs; wider calculator rollout |

---

## 11. Comparison (Days Off Together)

- One explicit `reportingTimezone`.  
- Convert both schedules → actual `WorkInterval[]` via **same** engine as calendar/stats/exports.  
- Fully free = no overlap with either schedule’s intervals that day.  
- Weekend = complete Sat+Sun pair both fully free and both inside range.  
- Longest common free streak: if ties, return **earliest** period; optionally list other equals.  
- No partial-day free optimization in MVP.

---

## 12. Privacy gate (P1-5)

**VERIFIED:** `lib/analytics/yandex-metrika.ts` sets `webvisor: true` (session replay), `clickmap: true`, plus URL hit tracking; root layout loads advertising/autoplacement scripts.

Custom event property bans are **insufficient** alone.

### 12.1 Mandatory gate — before Phase 2A real-data UI

Evaluate (and record evidence): session replay; automatic form capture; rendered calendar DOM; custom labels; notes; personal dates; personalized URLs; third-party `localStorage` access; ads scripts; consent; network payloads.

Prefer exclude/disable webvisor and auto form capture on Shift Work routes where needed. **Do not assume** input masking protects rendered calendar cells.

Require browser network inspection with **synthetic schedules** containing recognizable markers; confirm markers absent from analytics/ads endpoints.

If isolation impossible → recommend disabling third-party scripts on sensitive Shift Work routes (owner/ops decision; **not** implemented in 0C.1).

**Status:** Privacy is **not verified** until the gate executes. Gate failure **STOP**s progression to real-data UI / release.

---

## 13. i18n / SEO engineering notes

- EN routes unprefixed (**VERIFIED**).  
- Page registry is source of routes/metadata/sitemap/nav/release.  
- `languageAlternates` / `localizedContentMetadata` currently set `x-default` to **English** URL for the same pathname (`lib/site-url.ts` L44–68) — **VERIFIED**. Future **national-only** pages without EN equivalent must **not** emit nonexistent EN/`x-default` URLs — requires future helper adaptation (Phase 6 / national expansion).  
- `useClientT`: `namespacesKey` stabilization **VERIFIED** (`useClientT.ts` L88, L139). Returned `t` function identity is **new each render** (L144–147). **Do not** use `t` as a `useEffect` dependency that writes state. Regression tests: repeated render, locale change, async completion, no loops.

---

## 14. ADRs (updated statuses)

| ID | Decision | Status |
|---|---|---|
| ADR-SW-001 | Thematic hub | PROPOSED |
| ADR-SW-002 | Port domain @ pin `b75d5cd…` | PROPOSED |
| ADR-SW-003 | Civil date math | PROPOSED (mobile-aligned VERIFIED approach) |
| ADR-SW-004 | WorkInterval + half-open + clipping; public/internal date layers §6.8–§6.11 | PROPOSED — **P1-2 RESOLVED IN SPEC — PENDING TARGETED INDEPENDENT CLOSURE** |
| ADR-SW-005 | Preset triad status fields | PROPOSED |
| ADR-SW-006 | Page registry routes | PROPOSED |
| ADR-SW-007 | localStorage + JSON backup contracts | PROPOSED — **P1-4 RESOLVED IN SPEC** |
| ADR-SW-008 | Print + **mandatory** client PDF (`pdf-lib` spike) | PROPOSED (product locked; spike pending) |
| ADR-SW-009 | ICS UTC export, octet folding, assignment UID | PROPOSED |
| ADR-SW-010 | Shared-engine comparison | PROPOSED |
| ADR-SW-011 | EN first; national subsets; x-default adaptation later | PROPOSED |
| ADR-SW-012 | App promo flagged | PROPOSED |
| ADR-SW-013 | Assignment-date overrides | PROPOSED — **P1-3 RESOLVED IN SPEC** |
| ADR-SW-014 | Privacy gate before real-data UI | PROPOSED — **DEFERRED TO GATE** |
| ADR-SW-015 | Future Auth.js + PostgreSQL | DEFERRED |
| ADR-SW-016 | Site-wide reusable share layer; Shift Work first integrator | PROPOSED — **RESOLVED IN SPEC** |

---

## 15. Verification commands (future)

`npm.cmd run lint` · `npx.cmd tsc --noEmit` · `npm.cmd run i18n:validate` · `npm.cmd test -- --run` · `npm.cmd run build` · `npm.cmd run test:e2e`
