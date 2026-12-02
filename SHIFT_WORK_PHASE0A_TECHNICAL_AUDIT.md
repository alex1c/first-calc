# SHIFT WORK TOOLS — Phase 0A Technical Audit & Architecture Discovery

**Document status:** PHASE 0A COMPLETE — READY FOR REVIEW  
**Authoring date:** 2026-11-27  
**Scope:** Read-only audit. No production code, dependency, CI, or mobile-app changes.  
**Evidence labels:** `VERIFIED` | `PROPOSED` | `UNKNOWN` | `BLOCKED`

---

## 1. Executive Summary

First Calc is a Next.js 14 App Router multi-locale calculator portal. It already has strong patterns for registry-driven calculators, namespace i18n, SEO metadata, sitemap/robots, Playwright/Vitest gates, and Yandex Metrika — but it has **no calendar UI**, **no localStorage persistence**, **no PDF/ICS export**, and **no date-grid primitives** beyond a simple date-add calculator.

The Android app `shiftCalendarRuStore` (“Мой график смен”) already contains a **platform-independent TypeScript domain layer** (`src/domain/*`) with civil-date arithmetic, cycle resolution, presets, custom cycles, overrides, stats, salary helpers, month-grid building, and PDF export models — backed by substantial Jest domain tests. This is the strongest reuse candidate for a shared shift engine.

**Recommended direction (PROPOSED):**

1. Treat Shift Work Tools as a **new thematic route group / hub** under `app/[locale]/(main)/shift-work/…`, not as a single schema-driven calculator entry.
2. Extract/port the mobile `src/domain` calculation core into a shared pure-TS module inside first-calc (later optionally shared with calc1.ru / app) — **do not** port React Native UI.
3. Keep interactive schedule state client-side (versioned `localStorage`), with indexable SEO landings as static/SSR content pages that embed the calendar widget.
4. Prefer English-first landings; locale-specific national patterns (Escala 12x36, Schichtkalender, etc.) as **optional locale-only pages** with reciprocal hreflang only where equivalents exist.

**Top risks:** date/timezone correctness; thin/doorway SEO; no existing web calendar components; mobile app has uncommitted Google Play work; remote `origin/main` has moved beyond the current integration checkout.

---

## 2. Git Baseline

### 2.1 first-calc.com — VERIFIED

| Field | Value |
|---|---|
| Absolute path | `D:\petProject\first-calc` |
| Remote | `https://github.com/alex1c/first-calc.git` |
| Current branch | `integration/first-calc-propisyu-e1-e2` |
| HEAD SHA | `02e8852c00b4b429abc4f0bb527628db70ce81ab` |
| Working tree | Clean except `M playwright-report/index.html` (local Playwright artifact) |
| Local `origin/main` ref at audit start | `35a32044a83988ffe05f7f39a4392c6b4decb2ec` |
| Remote `main` via `git ls-remote` | `73ce02abf450de27af78592f00cac61cc687c656` (**ahead of local tracking ref**) |
| Divergence note | Current checkout is an integration branch (propisyu E1/E2) based on older main; **not assumed = production**. Network confirmed remote main moved. Local tracking ref was **not** force-updated during this audit. |
| Recent commits (HEAD) | `02e8852` nav fixes; `85f507f` scoped propisyu integration; then ForestMusic ops merges |

**Locked dependency versions (from `package-lock.json`) — VERIFIED:**

- Next.js `14.2.33`
- React / React DOM `18.3.1`
- Tailwind CSS `3.4.18`
- TypeScript `^5.3.3` (devDependency range in `package.json`)
- Playwright `^1.40.0`, Vitest `^1.0.4`

**Project guide:** `AGENTS.md` (stack, locales `en/ru/es/tr/hi`, EN unprefixed URLs, SEO rules).

### 2.2 shiftCalendarRuStore — VERIFIED

| Field | Value |
|---|---|
| Absolute path | `D:\petProject\shiftCalendarRuStore` |
| Remote | `https://github.com/alex1c/shiftCalendarRuStore.git` |
| Branch | `feature/google-play-adaptation` |
| HEAD SHA | `2b97173692b03493d4e0dace17c96b397846acbc` |
| Working tree | **Dirty** — many modified + untracked Google Play / privacy / ads files (see §7). **Not touched by this audit.** |
| Stack | Expo `~57`, React Native `0.86.3`, React `19.2.3`, Jest |

### 2.3 Pre-existing dirty state (do not touch) — VERIFIED

**first-calc:** `playwright-report/index.html` modified.  
**shiftCalendarRuStore:** large uncommitted Google Play adaptation surface (`src/privacy/**`, ads/analytics edits, `docs/google-play/**`, plugins, release artifacts, etc.).

---

## 3. Current Site Architecture

### 3.1 Framework — VERIFIED

- **App Router** under `app/`; root `app/layout.tsx` hosts Header/Footer/Search/HtmlLangSync/Yandex Metrika.
- Localized routes: `app/[locale]/(main)`, `(legacy)`, `(marketing)`.
- `middleware.ts` — locale detection, EN unprefixed rewrite, historical propisyu UI headers, range rewrites.
- `next.config.js` — `output: 'standalone'`, `reactStrictMode: true`, calculator JSON tracing includes, empty `rewrites()`.
- Production: Docker standalone (`AGENTS.md`); scripts `npm run build` / `npm start` / `start:standalone:test`.

### 3.2 Route inventory (high level) — VERIFIED

- Main: calculators, learn, standards, tools, about, legal, search.
- Legacy: chislo-propisyu, numbers-to-words, percentage tools, roman numerals, root, range, factors, number-format.
- API: `app/api/calculators`, `app/api/search`.
- SEO: `app/sitemap.ts`, `app/robots.ts`.

### 3.3 Rendering model — VERIFIED / PROPOSED

- Most calculator/legacy pages are **server components** with `generateMetadata`.
- Interactive forms/results use `'use client'` components.
- No ISR/`revalidate` patterns observed as a dominant strategy (`UNKNOWN` for every route individually).
- **PROPOSED for Shift Work:** SSR/SSG SEO landings + client calendar island.

---

## 4. Existing Calculator Architecture

### 4.1 Registration pipeline — VERIFIED

| Layer | Path | Role |
|---|---|---|
| TS definitions (precedence) | `data/calculators.ts` | Older TypeScript calculator defs |
| JSON schemas | `data/calculators/*.json` | Schema-driven calculators |
| Registry | `lib/registry/loader.ts` | Unified loader; filters `isEnabled === false` |
| Engines | `lib/calculations/*` + `registerCalculation` | Pure-ish calculation functions |
| Schema validation | `lib/calculators/` | Loaders/validation |
| Pages | `app/[locale]/(main)/calculators/[category]/[slug]/page.tsx` | Route |
| UI | `components/calculator-page.tsx`, form/results components | Shared renderers |

`AGENTS.md` explicitly: keep UI, calculation, localized content, and registry separate; avoid calculator-specific branches in large shared renderers.

### 4.2 Fit for Shift Work Tools — PROPOSED

| Option | Fit |
|---|---|
| A. Single calculator schema entry | **Poor** — calendar UI, multi-view state, persistence, exports, many SEO landings exceed form→result calculator model. |
| B. New thematic hub + tools (recommended) | **Good** — mirrors `(legacy)` / `tools` pattern; reuses i18n, layout, SEO helpers, search optionally. |
| C. Fully separate Next app | **Unnecessary** — overkill given shared chrome/i18n/SEO. |

**Recommendation:** Option B — `shift-work` hub with dedicated components under `components/shift-work/` and engine under `lib/shift-work/` (or shared package later).

### 4.3 Reusable site pieces — VERIFIED

- Layout chrome, breadcrumbs patterns, `localePath` / `languageAlternates` / `localizedContentMetadata` (`lib/site-url.ts`).
- Tailwind + Heroicons.
- Search API/UI (optional indexing of hub pages).
- Content availability helpers (`lib/i18n/content-availability.ts`) for locale-partial pages.
- Yandex Metrika SPA hit tracking (`components/analytics/yandex-metrika.tsx`).

### 4.4 Missing for calendar product — VERIFIED

- No `localStorage` / IndexedDB usage in first-calc TS/TSX.
- No PDF libraries / print pipeline.
- No ICS generation.
- No month/year calendar grid component.
- Date calculator (`lib/calculations/date-calculator.ts`) uses `Date#setDate` — fine for that tool, **not** a civil-date cycle engine.

---

## 5. i18n Audit

### 5.1 Locales — VERIFIED

`lib/i18n.ts`: exactly `en`, `ru`, `es`, `tr`, `hi`; default `en`.  
Namespaces: `locales/<locale>/**.json`; calculator items: `locales/<locale>/calculators/items/<slug>.json`.

### 5.2 Routing — VERIFIED

- EN public URLs omit `/en` (`localePath` in `lib/site-url.ts` lines 34–38).
- Other locales use `/<locale>/…`.
- Middleware rewrites unprefixed EN internally.

### 5.3 Client translations / loop hazard — VERIFIED

`lib/i18n/useClientT.ts`:

- Stabilizes namespaces via `useMemo(() => namespaces.join(','), [namespaces])` (line ~88).
- Race-safe: cancelled flag, locale-bound dict, cache-on-complete.
- **Constraint for Shift Work:** always pass **stable** namespace arrays (`as const` module-level or memoized). Never inline `['a','b']` freshly each render as effect deps without memoization — this is the documented infinite loop class of bugs.

### 5.4 Partial / national locales — PROPOSED

Reuse `localizedContentMetadata(locale, pathname, availableLocales)` (`lib/site-url.ts` 56–68):

- Indexable only in locales that have real content.
- Others: `noindex, follow` + EN (or primary) canonical.
- Hreflang only for locales that actually exist for that page.

National-only pages (pt-BR Escala 12x36, de Schichtkalender, …) should be **new locales or locale-gated routes**, not forced into all five current locales. **Do not add languages in Phase 0A.**

### 5.5 Formatting — VERIFIED / UNKNOWN

- Existing calculators use locale-aware number/date display ad hoc.
- Mobile app uses Monday-first week labels in domain format helpers.
- Web week-start / `Intl` policy for Shift Work: **PROPOSED** — derive from locale + optional user override; default Monday for EU/AU patterns, Sunday option for US.

---

## 6. SEO Audit

### 6.1 Existing mechanisms — VERIFIED

| Concern | Implementation |
|---|---|
| Canonical / hreflang | `localeUrl`, `languageAlternates`, `localizedContentMetadata` |
| Sitemap | `app/sitemap.ts` — registries + legacy tools + propisyu decades |
| Robots | `app/robots.ts` — allow `/`, disallow `/admin`, `/api/`; test/staging `Disallow: /` via `isIndexingDisabled()` |
| Origin | `PRODUCTION_ORIGIN = https://first-calc.com` |
| Structured data | calculator/standard schema components (existing) |
| Indexability rules | `AGENTS.md` — unique title/description, one H1, reciprocal alternates only when page exists |

### 6.2 Shift Work SEO constraints — PROPOSED

**Index:**

- Hub, tool landings, named patterns, professions, national pages, yearly editorial pages (e.g. “Shift Work Calendar 2027”) with unique copy.

**Do not index:**

- Query-string personalizations (`?start=`, `?cycle=`).
- Infinite calendar deep links per user state.
- Client-only storage snapshots.
- Duplicate locale shells without translations.

**Shareable personal links (future):** encode state in URL hash or signed non-indexed path with `noindex`, or “export/import JSON” — never mass-index user schedules.

### 6.3 Thin content / cannibalization — PROPOSED

- Pattern pages need unique explanations, examples, hours worked, who uses them — not only a different preset id.
- Year pages need editorial value beyond “calendar for YEAR”.
- Profession pages should differentiate firefighter vs nurse vs offshore, not clone templates.

---

## 7. Android Application Audit

### 7.1 Product / stack — VERIFIED

- Expo 57 + RN 0.86 + React 19.
- App id / RuStore listing referenced in `src/domain/export-calendar.ts` (`RUSTORE_APP_URL`).
- Persistence: AsyncStorage with `STORAGE_SCHEMA_VERSION = 3` (`src/storage/keys.ts`).
- PDF: `expo-print` + domain HTML model (`src/domain/export-calendar.ts`, `src/export/*`).
- Ads/analytics: Yandex Mobile Ads, AppMetrica (platform-specific).
- **No ICS/VEVENT implementation found** in `src/` (search returned no calendar subscription exporter).

### 7.2 Domain layer inventory (reuse candidates) — VERIFIED

| Module | Path | Purpose | Tests | Reuse |
|---|---|---|---|---|
| Civil dates | `src/domain/dates.ts` | `YYYY-MM-DD` parse/format, UTC midnight day math, leap-safe `addCalendarDays`, `positiveModulo` | `tests/domain/dates.test.ts` | **Reuse / port as-is** (pure TS) |
| Cycle engine | `src/domain/cycle.ts` | `getCycleIndex`, `resolveShiftForDate` | `tests/domain/cycle.test.ts` | **Reuse / port as-is** |
| Presets | `src/domain/presets.ts` | RU-market presets (2/2, 3/3, 5/2, day-night-48, …) | via schedule/custom tests | **Adapt** — expand EN international catalog |
| Shift types | `src/domain/shift-types.ts` | Default day/night/off | covered indirectly | **Reuse** |
| Time / overnight | `src/domain/time.ts` | `HH:mm`, overnight duration | duration tests | **Reuse** |
| Duration | `src/domain/duration.ts` | Work minutes | `tests/domain/duration.test.ts` | **Reuse** |
| Schedule factory | `src/domain/schedule.ts` | Preset/custom → `WorkSchedule` | `tests/storage/schedule.test.ts` | **Reuse** |
| Custom builder | `src/domain/custom.ts` | Cycle editing/validation | `tests/domain/custom.test.ts` | **Reuse** |
| Overrides | `src/domain/overrides.ts` + `src/types/overrides.ts` | Vacation/sick/extra/overtime | `tests/domain/overrides.test.ts` | **Reuse** (MVP can subset) |
| Month grid | `src/domain/calendar-grid.ts` | Monday-first month cells | format/grid usage | **Reuse** for web calendar model |
| Stats / insights | `src/domain/stats.ts`, `insights.ts`, `today.ts` | Period stats, next shift | dedicated tests | **Reuse** |
| Profiles | `src/domain/profiles.ts` | Multi-profile, common days off | `tests/domain/profiles.test.ts` | **Later** (Phase 5+) |
| Salary/money | `src/domain/salary.ts`, `money.ts` | RU-centric pay math | tests present | **Do not blindly reuse internationally** — national rules |
| PDF model | `src/domain/export-calendar.ts` | Pure export model + HTML escape | `tests/domain/export-calendar.test.ts` | **Adapt** HTML/CSS for web |
| Backup | `src/domain/backup.ts` | Versioned JSON backup | tests | **Adapt** for web import/export |
| Format/i18n strings | `src/domain/format.ts` | Mostly Russian pluralization/labels | `tests/domain/format.test.ts` | **Rewrite labels** via web i18n namespaces |
| Notifications | `src/domain/notifications.ts` + Expo notifications | Reminder planning | tests | **App-only** |
| UI screens | `src/screens/*`, RN components | Calendar UI | — | **Do not port** — rebuild with web components |
| Ads/privacy | `src/ads/*`, `src/privacy/*` | Yandex ads, CMP work-in-progress | dirty tree | **Do not port**; web has Metrika already |

### 7.3 Core data models — VERIFIED (mobile)

From `src/types/schedule.ts`:

- `ShiftKind`, `ShiftType`, `SchedulePreset`, `WorkSchedule` (id, name, presetId, startDate, cycle[], shiftTypes[], timestamps).
- Overrides: `DayOverride`, `DayOverrideMap` (`src/types/overrides.ts`) — cycle never rewritten; per-date exceptions.

Design principle (mobile comments): **calendar never stores thousands of dates; each day derived from startDate + cycle**.

### 7.4 Dirty working tree warning — VERIFIED

Mobile repo is mid Google Play adaptation. Audit used HEAD + working files for reading only. Any future port should pin a **clean release SHA**, not a dirty tree.

---

## 8. Reusable Code Inventory (cross-product)

### Port to web first (high confidence) — PROPOSED

1. `dates.ts`, `cycle.ts`, `time.ts`, `duration.ts`, `shift-types.ts`, `schedule.ts`, `custom.ts`, `overrides.ts`, `calendar-grid.ts`, `stats.ts`, `insights.ts`, `today.ts`, `export-calendar.ts` (model only), matching Jest tests as golden vectors.

### Keep app-only

RN UI, Expo notifications/print/share, Yandex Mobile Ads, AppMetrica native bridges.

### Site-only reuse

Next layout, i18n, SEO helpers, Metrika, Tailwind design system, Playwright harness.

---

## 9. Proposed Shift Engine Architecture

### 9.1 Placement — PROPOSED

```
lib/shift-work/
  domain/          # ported pure TS (no React/Next)
  presets/         # EN + regional catalogs
  persistence/     # versioned localStorage adapters (web)
  export/          # ICS + PDF HTML builders (web)
components/shift-work/
  calendar-month.tsx
  calendar-year.tsx
  pattern-picker.tsx
  …
app/[locale]/(main)/shift-work/
  page.tsx
  calendar/page.tsx
  patterns/[slug]/page.tsx
  …
locales/<locale>/shift-work/*.json
```

**No separate npm package in Phase 0–2** (per brief). Extract package only when calc1.ru / app share requires it.

### 9.2 Independence rules — PROPOSED

Engine must not import: React, React Native, Expo, Next.js, `fs`, `window`, DB clients.  
Clock/now injected as `() => Date` or civil “today” string for tests.

### 9.3 Date / timezone policy — PROPOSED (ADR-003)

Adopt mobile approach:

- Schedule identity uses **civil dates** `YYYY-MM-DD`.
- Day arithmetic via UTC midnight ms (`dates.ts`) — **not** `+ 86400000` on local Date objects as the primary API.
- Shift clock times are local `HH:mm`; overnight via wrap (`time.shiftDurationMinutes`).
- Timed ICS events need explicit TZID / UTC strategy (see §14).
- DST: civil day grid unaffected; timed boundaries must use timezone-aware conversion when exporting timed events.

---

## 10. Proposed Data Models

Align with mobile names where possible (PROPOSED mapping):

| Brief name | Mobile analogue | Notes |
|---|---|---|
| ShiftType | `ShiftType` | Keep |
| ShiftPattern / Preset | `SchedulePreset` | International catalog ids |
| ShiftCycle | `WorkSchedule.cycle: string[]` | Ordered shift type ids |
| ShiftSchedule | `WorkSchedule` | Persisted schedule |
| ScheduleOverride | `DayOverride` / `DayOverrideMap` | Per-day exceptions |
| WorkHours | stats helpers | Derived |
| CalendarDate | civil `YYYY-MM-DD` string / `CivilDate` | Prefer string in storage |
| ScheduleStatistics | `PeriodStats` / `MonthStats` | Derived |

**Serialization:** version field (`STORAGE_SCHEMA_VERSION` pattern); migrations on read; reject/backup corrupt payloads.

---

## 11. URL Architecture Alternatives

### Alternative A — Thematic hub under main (recommended)

Examples:

- `/shift-work`
- `/shift-work/calendar`
- `/shift-work/patterns/4-on-4-off`
- `/shift-work/professions/firefighter`
- `/shift-work/calendar/2027`
- `/ru/shift-work/...` (prefixed non-EN)

**Pros:** Clear IA; fits App Router groups; SEO silo; doesn’t overload calculator category hubs.  
**Cons:** New nav/search entries required; not auto-discovered by calculator registry.

### Alternative B — Calculator category `shift-work`

`/calculators/shift-work/...`

**Pros:** Reuses category listing.  
**Cons:** Forces schema/form paradigm; category pages 404 when empty of localized items (already seen with RU health/everyday); weak fit for calendar app UX.

### Alternative C — Legacy-style top-level tools

`/shift-calendar`, `/panama-shift-schedule`, …

**Pros:** Short URLs.  
**Cons:** Flat namespace pollution; harder governance; weaker hub internal links.

---

## 12. Recommended URL Architecture

**Recommend Alternative A** under `(main)/shift-work` with EN unprefixed URLs.

Locale-specific national tools:

- Either `/pt/shift-work/escala-12x36` after pt locale exists, **or** English explanation pages that noindex until translation exists.
- Hreflang only for true equivalents (Panama ≠ Escala 12x36).

User state: keep in `localStorage` + optional `noindex` share links — never sitemap.

---

## 13. MVP Technical Feasibility

| MVP item | Feasibility on current stack | Notes |
|---|---|---|
| Interactive month calendar | **Feasible** | Build from `calendar-grid` + Tailwind; no lib required initially |
| Year view | **Feasible** | 12× month grids; watch performance |
| Year navigation | **Feasible** | Civil year arithmetic |
| Preset patterns | **Feasible** | Port + expand presets |
| Custom pattern | **Feasible** | Port `custom.ts` |
| Cycle start date | **Feasible** | Native `<input type="date">` or light picker |
| Day/night shifts | **Feasible** | Default shift types |
| Custom colors | **Feasible** | Token/palette |
| Work day/off/hour counts | **Feasible** | Stats domain |
| Save without account | **Feasible** | New `localStorage` layer (site has none today) |
| Responsive UI | **Feasible** | Existing Tailwind patterns |
| PDF | **Feasible w/ care** | Adapt HTML model + `window.print` first; avoid new deps initially |
| ICS | **New work** | Not in mobile; implement RFC 5545 carefully |
| Print | **Feasible** | CSS print stylesheet |
| Localized UI | **Feasible** | New namespaces; EN first |
| SEO landings | **Feasible** | Existing metadata helpers |

**No third-party calendar library required for MVP** if month grid stays simple. Revisit only if accessibility/drag UX demands it.

---

## 14. Export Strategy

### PDF — PROPOSED

1. **Phase 5 primary:** client HTML print stylesheet (zero deps), reuse `buildMonthExportModel` concepts from mobile.
2. Optional later: server PDF only if print quality insufficient — would add dependency (out of scope now).

Mobile uses `expo-print` — not portable; domain HTML builder **is** portable.

### ICS — PROPOSED

- New pure module `lib/shift-work/export/ics.ts`.
- Support all-day and timed events; overnight as end next day.
- Stable UIDs from schedule id + date + version.
- Limit export range (e.g. ±1–2 years).
- Document TZID vs UTC floating times; test DST transitions.
- Google/Apple/Outlook manual import first; no OAuth.

### CSV/Excel — future only.

---

## 15. Persistence & Privacy Strategy

### Site today — VERIFIED

No `localStorage` usage found in first-calc application TS/TSX.

### PROPOSED web persistence

- Versioned keys, e.g. `first-calc.shift-work.v1.*`.
- Store schedules/overrides only on device.
- Migration function on read; wipe/repair on corruption.
- Export/import JSON (adapt mobile backup schema carefully — different app id).
- SSR: render SEO shell on server; load persisted schedule in `useEffect` to avoid hydration mismatch.
- Analytics: event names only — **never** shift dates, employer names, notes.
- Future sync: design storage as serializable document; no auth in MVP.

---

## 16. Analytics & Monetization

### Existing — VERIFIED

- Yandex Metrika counter + App Router `hit` on navigation (`components/analytics/yandex-metrika.tsx`).
- Yandex Autoplacement scripts in root layout.
- `robots`/privacy pages exist; **no CMP/cookie consent SDK** observed on web (`UNKNOWN` whether legally required per market — flag for owner).

### PROPOSED Shift Work events (no PII)

`shift_calendar_opened`, `shift_pattern_selected`, `custom_pattern_created`, `calendar_year_viewed`, `schedule_saved`, `pdf_exported`, `ics_exported`, `app_store_clicked`.

### Ads UX — PROPOSED

- Keep calendar above ads; reserve no layout shift (CLS).
- Do not overlay month grid.
- Feature-flag Google Play CTA until listing exists (no fake URLs).

---

## 17. Mobile App Integration

- Web CTA: show only when `releaseConfig` / feature flag says Google Play URL is live (`UNKNOWN` international listing status — mobile branch is preparing it).
- RuStore URL exists in mobile domain constants — **not** primary for first-calc.com international.
- Future: JSON schedule interchange compatible with app backup schema version negotiation.
- Do **not** modify the Android app in Shift Work web phases unless separately scheduled.

---

## 18. Testing Strategy

### Site harness — VERIFIED

- Unit: Vitest (`npm test -- --run`)
- E2E: Playwright Chromium (`npm run test:e2e`) after build
- Lint / `tsc --noEmit` / `i18n:validate` / build

### Mobile harness — VERIFIED

- Jest domain tests under `tests/domain/*` (15 files) — excellent golden source.

### PROPOSED Shift Work tests

**Unit (engine):** cycle lengths; start date; dates before start; month/year/leap; overnight; bad input; large ranges; overrides; persistence migrations; **parity vectors** vs mobile Jest cases.

**E2E:** desktop/mobile viewports; locale switch; pattern change; month/year nav; reload persistence; export download/print smoke; no hydration errors; no render loops; metadata/sitemap/canonical/hreflang for landings.

**Guardrail:** stable `useClientT` namespaces; React Strict Mode double-effect safety.

---

## 19. Architecture Decision Records (proposals)

### ADR-001 — Integration with calculator architecture

- **Context:** Need many SEO pages + rich interactive calendar.  
- **Alternatives:** schema calculator / thematic hub / separate app.  
- **Decision (PROPOSED):** Thematic hub `shift-work` under App Router.  
- **Rationale:** Matches product shape; avoids empty-category 404 class bugs.  
- **Risks:** Custom nav/search wiring.  
- **Unresolved:** Exact nav IA labels.

### ADR-002 — Shift calculation engine

- **Alternatives:** rewrite / port mobile domain / share npm package now.  
- **Decision (PROPOSED):** Port mobile `src/domain` pure modules into `lib/shift-work/domain`; share package later.  
- **Risks:** Drift if app continues evolving without sync process.  
- **Unresolved:** Monorepo vs copy + golden tests.

### ADR-003 — Calendar date and timezone handling

- **Decision (PROPOSED):** Civil-date UTC midnight arithmetic for grids/cycles; local `HH:mm` for shift clocks; explicit ICS TZ policy.  
- **Risks:** Timed exports across DST.  
- **Unresolved:** Floating local vs `Europe/…` TZID defaults per locale.

### ADR-004 — Locale-specific landing pages

- **Decision (PROPOSED):** Partial locale publishing via `localizedContentMetadata`; national pages not required in all locales.  
- **Risks:** Owners requesting blanket hreflang.  
- **Unresolved:** Which national pages ship in EN-only first.

### ADR-005 — URL architecture

- **Decision (PROPOSED):** Alternative A `/shift-work/...`.  
- **Risks:** URL changes post-launch are costly.  
- **Unresolved:** Final slug list after Phase 0B/0C.

### ADR-006 — Local persistence

- **Decision (PROPOSED):** Versioned `localStorage`, SSR-safe hydrate, JSON import/export.  
- **Risks:** Private mode quotas; multi-tab races.  
- **Unresolved:** Multi-schedule MVP vs single schedule.

### ADR-007 — PDF and ICS export

- **Decision (PROPOSED):** Print-CSS PDF first; new ICS module; defer server PDF deps.  
- **Risks:** Mobile browser print quality.  
- **Unresolved:** Year-PDF pagination.

### ADR-008 — Mobile app integration

- **Decision (PROPOSED):** Feature-flagged store CTA; schema-compatible export later; no fake Play links.  
- **Risks:** Store listing delays.  
- **Unresolved:** Actual Play URL and geo availability.

---

## 20. Implementation Roadmap (refined)

| Phase | Scope | Depends on | Deliverables | Acceptance | Risks | File groups | Codex gate |
|---|---|---|---|---|---|---|---|
| **0A** | This audit | — | This report | Owner review | Stale main vs integration checkout | report only | Done |
| **0B** | Market/SEO research | 0A | Keyword/competitor doc, locale priority | Owner selects markets | Wrong locale investment | docs only | Review |
| **0C** | Product spec + ADR approval | 0A–0B | Locked IA, MVP slice, slug list | Signed ADRs | Scope creep | docs | Review |
| **1** | Engine + unit tests | 0C | `lib/shift-work/domain`, golden tests | Parity with mobile vectors | Date edge bugs | `lib/shift-work/**`, `tests/unit/shift-work/**` | Review |
| **2** | Core calendar UI | 1 | Month/year UI, presets, custom | E2E desktop/mobile | A11y, performance | `components/shift-work/**` | Review |
| **3** | EN pattern landings | 2, 0C | Indexable EN pages + sitemap entries | SEO checklist | Thin content | `app/.../shift-work/patterns/**`, locales/en | Review |
| **4** | Profession tools | 3 | Profession pages | Unique copy + links | Cannibalization | professions routes | Review |
| **5** | Persistence, PDF, ICS | 2 | localStorage, print, ICS | Reload + import tests | ICS DST | persistence/export | Review |
| **6** | Localization + national | 3–5, 0B | Selected locales/national pages | Partial hreflang correct | Translation quality | locales/*, national routes | Review |
| **7** | SEO/analytics/app CTA | 3–6 | Metrika events, flags | No PII in events | Consent law | analytics components | Review |
| **8** | Final QA / release | all | Green CI, prod verify | No 500/hydration/loops | Deploy process | — | Review |
| **9** | Traffic & expansion | 8 | Metrics-driven backlog | — | Vanity metrics | — | Review |

**No Phase 1 start without owner approval.**

---

## 21. Risks & Blockers

| Item | Level | Notes |
|---|---|---|
| Remote `main` ≠ current integration HEAD | Risk | Production baseline must be confirmed before implementation branch |
| Mobile dirty Google Play tree | Risk | Pin clean SHA for port |
| No web calendar/PDF/ICS/localStorage today | Risk | Net-new web work |
| International salary/legal rules | Risk | Keep out of shared engine core |
| Consent/CMP gap on web | UNKNOWN | May block EU ads/analytics expansion |
| Pattern algorithm variants (Kelly, DuPont, FIFO) | Risk | Names ≠ single algorithm — need 0B/0C specs |
| `useClientT` namespace instability | Mitigated if conventions followed | Document in Shift Work coding rules |
| Keyword cannibalization | Risk | Editorial standards in 0C |

---

## 22. Open Questions

1. Which remote commit is production first-calc.com today (`73ce02a` main tip vs deployed Timeweb SHA)?
2. Priority locales after EN (and whether `pt`/`de`/`fr`/`pl`/`it` are new site locales or EN-only national pages)?
3. MVP single schedule vs multi-profile?
4. ICS: all-day vs timed default for night shifts?
5. Google Play public URL and countries?
6. Is print-PDF acceptable for v1, or is downloadable PDF binary required?
7. Should Shift Work appear in global Header nav at launch?
8. Relationship to calc1.ru timeline (shared engine package timing)?

---

## 23. Decisions Requiring Owner Approval

1. Approve **hub URL architecture** (ADR-005 Alternative A).
2. Approve **port mobile domain** as engine foundation (ADR-002).
3. Approve **EN-first MVP** with deferred locales (ADR-004).
4. Approve **localStorage-only** persistence for MVP (ADR-006).
5. Approve **print-first PDF + new ICS** (ADR-007).
6. Freeze **MVP pattern list** after 0B (which of Panama/DuPont/24-48/etc. are truly in v1).
7. Confirm **no Phase 1** until 0B/0C complete.
8. Confirm implementation branch base = updated `origin/main` (not this integration branch) unless propisyu merges first.

---

## 24. Evidence & Relevant File Paths

### first-calc

- `AGENTS.md`, `package.json`, `package-lock.json`, `next.config.js`
- `app/layout.tsx`, `app/sitemap.ts`, `app/robots.ts`, `middleware.ts`
- `app/[locale]/(main)/…`, `app/[locale]/(legacy)/…`
- `lib/i18n.ts`, `lib/i18n/useClientT.ts`, `lib/site-url.ts`, `lib/registry/loader.ts`
- `lib/calculations/date-calculator.ts`
- `components/analytics/yandex-metrika.tsx`
- `components/footer.tsx`, `components/header.tsx`

### shiftCalendarRuStore

- `package.json`, `AGENTS.md`
- `src/domain/*` (dates, cycle, presets, time, schedule, custom, overrides, calendar-grid, stats, export-calendar, backup, …)
- `src/types/schedule.ts`, `src/types/overrides.ts`
- `src/storage/keys.ts`
- `tests/domain/*.test.ts`

---

## 25. Final Recommendation

Proceed to **Phase 0B (International Market, Competitor & SEO Research)** and **Phase 0C (Product Specification & Architecture Approval)** before any implementation.

Technically, Shift Work Tools is **viable on first-calc.com** as a thematic hub powered by a **ported pure-TS engine from the Android app**, with web-specific UI, SEO landings, local persistence, and exports. The calculator registry alone is insufficient for this product shape.

**Do not start Phase 1 until owner approves ADRs and 0B/0C outcomes.**

---

## Appendix A — Preliminary pattern catalog notes

Standard on/off and rotating names are **placeholders** until 0B/0C define algorithms. Mobile ships a **Russian-market preset subset** (2/2, 1/1, 3/3, 1/3, 5/2, day→night→48) — not Panama/DuPont/Kelly/FIFO. International presets need explicit cycle definitions and variant footnotes (platoon systems, Kelly Days, FIFO 8/6, Escala 12x36 regional law).

## Appendix B — Scope verification (end of Phase 0A)

- Intended new artifact: `SHIFT_WORK_PHASE0A_TECHNICAL_AUDIT.md` only.
- No production source changes, dependency changes, commits, pushes, merges, or deployments performed for Phase 0A implementation work.
- Pre-existing dirty files in both repos left untouched.
