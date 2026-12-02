# SHIFT WORK TOOLS — Phase 0C Product Specification

**Document status:** PHASE 0C.2 — READY FOR FINAL P1-2 CLOSURE  
**Date:** 2026-11-27 (0C.2 targeted contract correction)  
**Companion docs:** `SHIFT_WORK_PHASE0C_ARCHITECTURE.md`, `SHIFT_WORK_PHASE0C_SEO_MAP.md`, `SHIFT_WORK_PHASE0C_IMPLEMENTATION_PLAN.md`  
**Technical baseline:** `SHIFT_WORK_PHASE0A_TECHNICAL_AUDIT.md` (unchanged)  
**Evidence labels:** `VERIFIED` | `APPROVED` | `PROPOSED` | `UNKNOWN` | `BLOCKED` | `DEFERRED`  
**Note:** Duration/timezone, interval, override, persistence, and privacy contracts are detailed in Architecture §0 / §6–§9 / §12. This file states product-facing requirements only.

---

## 1. Executive Summary

**Shift Work Tools** is a thematic product vertical on first-calc.com for people who work rotating shifts. It is **not** a single schema-driven calculator. Phase 0A established that the site should host a hub similar to `/tools`, powered by a pure TypeScript engine ported from the Android app’s `src/domain`, with client-side persistence and exports built for web.

This document locks **product intent, MVP scope, UX, professions, comparison, exports, privacy, and acceptance criteria**. Architecture, SEO catalog, and phased delivery live in the companion docs.

**Release posture (PROPOSED):** English-first public release of **MVP Core** + **MVP Extended (Days Off Together)** behind an explicit Phase 5C checkpoint. Brazilian Portuguese and German are post-English expansions. No Post-MVP features in the first release.

---

## 2. Product Vision

| Item | Definition |
|---|---|
| Working name | Shift Work Tools |
| Positioning | Free online tools for people who work rotating shifts |
| Primary language | English |
| Sites | first-calc.com (international); calc1.ru later (independent); Android companion later |
| Principles | Tool first; no mandatory registration; mobile-first; privacy by default; no server schedule storage; ads must not block calendar use; useful without installing the app |

### Primary jobs to be done

1. Know when I work.  
2. Know when I am off.  
3. Plan the next month or year.  
4. Check a specific date.  
5. Calculate working hours.  
6. Export to another calendar (ICS).  
7. Print / PDF the schedule.  
8. Compare with another person’s schedule.  
9. Find common days off.  
10. Save without registration.

### Personas (PROPOSED)

| Persona | Needs |
|---|---|
| Industrial / rotating worker | Fast preset + month/year view + hours |
| Firefighter / EMS | 24/48-style multi-day shifts, crew offset, annual print |
| Nurse | Day/eve/night, 8/10/12h, custom cycle, overrides |
| FIFO / offshore | Roster on/off blocks, next rotation, annual summary |
| Couple / family | Two schedules → common free days/weekends |

---

## 3. MVP Scope

### 3.1 MVP Core — mandatory (PROPOSED for first public release)

| Area | Requirements |
|---|---|
| Calendar | Month view; year view; month/year navigation; Today |
| Patterns | Validated standard presets + custom repeating cycles |
| Timing | Anchor date; cycle position / crew offset; day/evening/night/work/off types; start time; duration; overnight; 24h and 48h shifts |
| Appearance | Shift colors (not sole indicator); legend with text/short codes |
| Stats | Shift starts; occupied workdays; days off; nominal hours; night-shift count; longest free stretch (defined in Architecture) |
| Overrides | Per-date manual exceptions |
| Persistence | Versioned local storage; reset; restore; SSR-safe; **JSON backup import/export** |
| Exports | Print-friendly layout; **direct downloadable PDF** (mandatory) + browser print (mandatory); ICS; CSV — with size limits |
| Sharing | Site-wide-capable share actions for tool/summary/calendar/comparison results with source URL, locale-aware text, and preview before sharing personal data (see §9.1) |
| Lookup | Am I Working That Day? |
| UX | Responsive desktop/mobile; English UI |
| SEO | Approved English landing pages only (see SEO map) |

**Do not silently drop any Core item.** Direct downloadable PDF is mandatory; browser print alone is insufficient. If the preferred `pdf-lib` spike fails, escalate alternatives to the owner — do not redefine MVP quietly.

### 3.2 MVP Extended — included if Phase 5C passes

- Two-schedule comparison  
- Common fully free calendar days  
- Common free weekends  
- Longest consecutive common free period  
- Visual comparison calendar  
- Profession-specific default configurations (firefighter, nurse, FIFO) where presets are validated  
- Crew/platoon selection where the pattern defines offset crews  

**Checkpoint:** If Extended risks slip Core quality, ship Core first and release Extended in a fast follow (owner decision). Default recommendation: **include Extended in v1 if Phase 5C acceptance is green**.

### 3.3 Explicitly Post-MVP (DEFERRED)

Vacation Optimizer; pattern auto-detection; partial free-hour overlap; recovery-after-nights; many saved schedules; **shareable calculation configurations / branded PNG** (post-MVP share); shareable indexed personal URLs; Excel; PWA; pay / night differential / overtime / country payroll; cloud sync; accounts; team/B2B; full site-wide calculator share rollout beyond Shift Work MVP surface.

---

## 4. Information Architecture

### 4.1 Hub structure (PROPOSED)

```
Shift Work Tools (hub)
├── Shift Calendars
│   ├── Shift Schedule Calculator (primary tool)
│   ├── Shift Work Calendar 2027 (year landing)
│   ├── Custom Shift Schedule (deep-link into custom mode)
│   └── Am I Working That Day? (lookup-focused landing or in-tool panel)
├── Shift Patterns (index of validated pattern pages)
├── Profession Tools (firefighter, nurse, FIFO; others later)
├── Planning Tools (Days Off Together; Vacation Optimizer later — no empty page)
└── Hours & Pay (MVP: hours stats in calendar only; pay tools later — no empty page)
```

**Rule:** Do not publish empty category shells for Post-MVP sections. Hub links only to shipped tools/pages.

### 4.2 Navigation

- Global site Header/Footer: one entry **Shift Work** → hub (owner to approve placement).  
- Hub: section cards → tools/pages.  
- Every tool page: related patterns / professions / planning links.  
- Breadcrumbs: Home → Shift Work → [Section] → Page.

---

## 5. Functional Requirements

### FR-CAL — Calendar

- FR-CAL-01 Month grid, 7 columns, locale weekday labels, week-start preference (default Monday for EN-international; user override).  
- FR-CAL-02 Year grid of 12 months; compact markers; annual stats.  
- FR-CAL-03 Navigate months/years without full page reload.  
- FR-CAL-04 Highlight today; selected date; override marker; multi-day / overnight continuation marker.  
- FR-CAL-05 Color + short label + legend (a11y).

### FR-PAT — Patterns

- FR-PAT-01 Select from registry of **released** presets only.  
- FR-PAT-02 Custom cycle editor (length limits per Architecture; labels, colors, times).  
- FR-PAT-03 Anchor (first/reference) civil date.  
- FR-PAT-04 Cycle position / crew offset without rewriting the cycle definition.

### FR-TIME — Time semantics (product-visible)

- FR-TIME-01 Overnight / multi-day occupancy follows Architecture half-open intervals and schedule IANA timezone (not the browser TZ silently).  
- FR-TIME-02 24h and 48h shifts show multi-day occupancy; a shift ending at 00:00 does not occupy the following date.  
- FR-TIME-03 Stats distinguish **shift starts**, **occupied workdays**, **nominal hours**, **elapsed hours**, **hours clipped to reporting period**.  
- FR-TIME-04 Breaks without a defined position do not make a day fully free and are not subtracted from clipped elapsed occupancy.  
- FR-TIME-05 UI may show net scheduled hours (`nominal − break`) as an informational figure only.  
- FR-TIME-06 Public date inputs accept only `1900-01-01`…`2100-12-31`; internal derived dates may use `1899-01-01`…`2101-12-31` per Architecture §6.8 without exposing those bounds in pickers.

### FR-OVR — Overrides

- FR-OVR-01 Override applies to the assignment that **starts** on the selected date (assignment-date-scoped).  
- FR-OVR-02 Override never rewrites the underlying cycle definition.  
- FR-OVR-03 Clear override restores the pattern assignment for that start date.  
- FR-OVR-04 Marking Tuesday Off does **not** cancel a Monday overnight shift that continues into Tuesday; Tuesday remains occupied until that shift ends and is not fully free.  
- FR-OVR-05 MVP: one effective assignment per start date; no overlapping extra assignments.

### FR-LOOK — Date lookup

- FR-LOOK-01 Input a date → work overlap yes/no; shift type; start/end; next work start if applicable.

### FR-PERSIST — Persistence

- FR-PERSIST-01 Save schedule + overrides locally without account; no backend; no session credentials in storage.  
- FR-PERSIST-02 Reload restores last saved workspace when load status is `valid`.  
- FR-PERSIST-03 Explicit Reset with confirm.  
- FR-PERSIST-04 Distinguish missing / valid / unavailable / corrupt / unsupported version; never overwrite corrupt payloads with silent defaults.  
- FR-PERSIST-05 JSON **backup download** and **restore** (validate → preview → confirm replace → persist); success only after write succeeds.  
- FR-PERSIST-06 Protect against late async restore, multi-tab revision conflicts, and accidental cross-page preset clobber (Apply rules).

### FR-EXPORT — Exports

- FR-EXPORT-01 Print CSS for month and year (mandatory).  
- FR-EXPORT-02 **Direct downloadable PDF** (mandatory) via client-side generation after Phase 5B spike; no server upload of personal schedules.  
- FR-EXPORT-03 ICS for timed events over an explicit range; exclusive DTEND; UTC export preferred; stable assignment UIDs; no off-day events by default; download ≠ subscribe.  
- FR-EXPORT-04 CSV with stable columns, timezone/UTC fields, Unicode-safe escaping, formula-injection protection including leading whitespace/controls.  
- FR-EXPORT-05 Hard caps on range size; clear error when exceeded.

### FR-SHARE — Sharing (site-wide capability; Shift Work MVP surface)

Sharing is a **reusable first-calc.com capability**, not Shift-Work-only. Shift Work MVP must exercise it; other calculators adopt later.

- FR-SHARE-01 Share current tool (locale-aware text + absolute public tool URL).  
- FR-SHARE-02 Share a human-readable calculation / schedule summary (after preview).  
- FR-SHARE-03 Copy result with source URL; copy-link and copy-result as explicit actions.  
- FR-SHARE-04 Share monthly and annual calendar summaries.  
- FR-SHARE-05 Share Days Off Together results (Phase 5C integration).  
- FR-SHARE-06 Downloadable PDFs include a **clickable** first-calc.com source link for the active tool.  
- FR-SHARE-07 Preview shared content before sending when it includes personal schedule information.  
- FR-SHARE-08 Never share personal schedules automatically; never encode personal schedule data into URLs in MVP.  
- FR-SHARE-09 No auth, backend, cloud, or third-party social SDKs required for MVP sharing.

### FR-CMP — Comparison (Extended)

- FR-CMP-01 Two independent schedules (patterns, anchors, overrides); one explicit reporting timezone.  
- FR-CMP-02 Common fully free days; common free weekends; longest consecutive common free run (ties → earliest period).  
- FR-CMP-03 Never mark a day fully free if either schedule has a work interval overlapping that civil day.  
- FR-CMP-04 Use the **same** interval engine as calendar, statistics, and exports.

### FR-SEO — Public pages

- FR-SEO-01 Only approved indexable pages from SEO map.  
- FR-SEO-02 Interactive tool above long-form content.  
- FR-SEO-03 Unique explanatory content per page; no title-only duplicates.

---

## 6. UX Specification

### 6.1 First visit

Visible without wizard:

1. H1 + one short task sentence.  
2. Pattern selector (or profession-appropriate defaults).  
3. Anchor date.  
4. Cycle position / crew when relevant.  
5. Calendar (month) immediately.  
6. Compact stats strip.  
7. Export / Save / Lookup / Share as secondary actions.

Advanced settings behind progressive disclosure: custom cycle, per-type times/durations, colors, overrides, timezone, week start, reset.

### 6.2 State precedence (PROPOSED)

| Priority (high → low) | Source |
|---|---|
| 1 | Explicit user edits in current session |
| 2 | Saved workspace in local storage |
| 3 | “Apply this page’s pattern” user action |
| 4 | Landing page default configuration |
| 5 | Global product defaults |

**Anti-loss rules:**

- Navigating between shift-work landings must **not** silently overwrite a saved workspace with another page’s preset.  
- Landing defaults seed only when no workspace exists **or** user clicks Apply.  
- Changing preset shows confirm if unsaved dirty state exists.  
- URL personalization parameters, if ever added, are `noindex` and never the sole copy of truth.

### 6.3 Month / year / stats / lookup

See Architecture for rendering contracts. Product rules:

- Show only stats with tested definitions.  
- Lookup answers “any work interval overlaps this civil day?” — not merely “cycle cell kind ≠ off” when overnight/multi-day applies.

### 6.4 Responsive / a11y (product bar)

- Usable at ~320–430px CSS width; no horizontal page overflow.  
- Touch targets ≥ 44px for primary controls where feasible.  
- Keyboard: navigate days, open day details, operate selectors.  
- WCAG 2.2 AA target for contrast and focus.  
- `prefers-reduced-motion` respected.  
- Color never sole status channel.

---

## 7. Profession-Specific Tools

### Firefighter (MVP profession page)

- Presets: validated 24/48, 48/96, 24/72 + crew offsets.  
- Configurable start; multi-day visualization; year + PDF/ICS.  
- Disclaimer: crew pick ≠ a specific department calendar without a verified anchor.

### Nurse

- 8 / 10 / 12 hour templates; day/evening/night; custom cycles; overrides; hours stats.  
- Disclaimer: 3×12 is not universal.

### FIFO Roster

- 8/6, 14/7, 14/14, 21/21, 28/28 + custom.  
- Distinguish on-site days vs at-home days in copy and markers.  
- Travel-day rules: **DEFERRED** unless validated.

### Future (DEFERRED pages until unique value defined)

Police, EMS, Offshore, Factory — require unique configs/content before publication.

---

## 8. Days Off Together

**Inputs:** Schedule A/B; independent anchors, patterns, overrides; reporting range; one reporting timezone.  

**Outputs:**

- Common fully free civil days  
- Common free weekends (MVP: Sat+Sun both fully free and inside range)  
- Longest consecutive common free period (equal length → earliest; optionally list ties)  
- Side-by-side or overlay comparison calendar  

**Rules:** Fully free only if **neither** schedule has a work interval overlapping that day (overnight continuation counts). Same interval engine as the rest of the product. Partial free-hour optimization: **DEFERRED**.

---

## 9. Exports (product)

| Export | User promise |
|---|---|
| Print | Clean month/year layout; legend; stats; brand link; no ads |
| PDF | **Direct file download** of month/year calendar (client-side); print remains available separately |
| ICS | Manual import into Google / Apple / Outlook; timed events; explicit range; stable assignment UIDs; no sync/subscribe promise |
| CSV | Spreadsheet of shift intervals; UTF-8; injection-safe |
| JSON backup | Download/restore personal workspace; validate + confirm before replace |
| Share | Tool / summary / calendar / comparison via Web Share + clipboard fallbacks; preview for personal content |

No personal identifiers in exports by default. Optional schedule display name only if user set one.

### 9.1 Site-wide share strategy (product decision — 0C.1 addendum)

**Objective:** Sharing is a reusable first-calc.com capability. Every shared result should include a relevant active source URL wherever the output format supports clickable links.

**Shared text should contain:** localized tool name; relevant result summary; discreet First Calc attribution; absolute URL of the corresponding public tool.

**PDF:** clickable source link (mandatory for Shift Work PDFs).  
**Images (post-MVP):** discreet visual branding + readable source domain; accompanying text includes the active URL where supported. Do not over-brand.

**Privacy:** explicit user action only; preview before send for personal schedule content; no personal schedule data in URLs or referral params; no results/labels/dates/schedules in analytics.

**Analytics (privacy-safe, Phase 7):** `share_clicked`, `share_completed`, `result_copied`, `share_image_generated`, `share_referral_visit`. `share_completed` means observable API handoff only — **not** delivery, receipt, open, or confirmed referral. Cancellation must not emit `share_completed`.

**Roadmap:** Phase 2 reusable action-panel integration → Phase 5B text/link + PDF attribution → Phase 5C comparison sharing → Phase 7 analytics/referral → Post-MVP branded PNG + shareable configs → later site-wide calculator rollout.

**Existing site note:** Footer page share (`components/footer/share-buttons.tsx`) already uses Web Share detection, clipboard copy, and optional messenger URL builders — a pattern to generalize for **result** sharing, not a complete solution.

---

## 10. Privacy & Analytics (product)

- No account; no server storage of schedules in MVP.  
- Analytics events are aggregate only (preset id, page id, locale, export format, view type).  
- **Never** send dates, custom labels, notes, employers, schedule contents, or export payloads.  
- **Privacy gate (mandatory):** Before real personal schedule data in UI / before release, execute Architecture §12 gate (Metrika webvisor/session replay, form capture, rendered calendar, ads, network inspection with synthetic markers). Custom event bans alone are insufficient.  
- Prefer excluding/disabling session replay and automatic form capture on Shift Work routes; if isolation fails, recommend disabling third-party scripts on those routes.  
- App promo: feature-flagged; no invented store URLs.  
- Ads: reserved slots outside calendar interaction surface; excluded from print/export.  
- Do **not** claim privacy verified until the gate passes with evidence.

Proposed events: `shift_calendar_opened`, `shift_pattern_selected`, `custom_pattern_created`, `calendar_year_viewed`, `date_lookup_used`, `schedule_saved`, `schedule_reset`, `schedule_comparison_used`, `pdf_exported`, `ics_exported`, `csv_exported`, `backup_exported`, `backup_imported`, `app_store_clicked`, `share_clicked`, `share_completed`, `result_copied`, `share_image_generated`, `share_referral_visit`.

---

## 11. Internationalization (product)

- Ship UI + EN landings first.  
- Existing site locales (`en`, `ru`, `es`, `tr`, `hi`) remain; do not remove Hindi.  
- Do not mass-translate Shift Work into all locales at launch.  
- EN copy should be internationally readable (prefer “schedule/roster/rota” clarity in body copy without separate en-GB/en-AU routes unless later SEO evidence justifies).  
- Future pt-BR / de: national page subsets, not full mirrors.  
- Domain engine: no hardcoded UI language strings (labels via i18n namespaces).

---

## 12. Non-Functional Requirements

| ID | Requirement |
|---|---|
| NFR-P01 | No unnecessary network calls for month/year navigation |
| NFR-P02 | Bound date ranges for stats/export (see Architecture limits) |
| NFR-P03 | Deterministic pure calculations (testable) |
| NFR-A01 | WCAG 2.2 AA target for primary flows |
| NFR-S01 | No indexable personal schedule URLs |
| NFR-S02 | Hydration-safe persistence load |
| NFR-R01 | No regressions to existing calculators/tools/SEO/analytics |

Performance budgets: establish numeric LCP/INP/CLS budgets in Phase 2 against current site baseline (`UNKNOWN` until measured) — do not claim improvements without data.

---

## 13. Acceptance Criteria — First Public Release

1. All MVP Core FRs demonstrably met on production build.  
2. MVP Extended either shipped green or explicitly deferred by owner after Phase 5C.  
3. Only SEO-map-approved EN pages indexable; sitemap/canonical/hreflang correct.  
4. Domain golden tests + E2E (desktop/mobile) green; no hydration/console/render-loop failures.  
5. Persistence survives reload; reset works; corrupt storage safe.  
6. Print + direct PDF (with clickable source URL) + ICS + CSV + JSON backup verified per Architecture.  
7. Privacy **gate** passed with network evidence; no PII/markers in analytics/ads payloads.  
8. Share actions: preview for personal summaries; source URL present; no schedule data in share URLs.  
9. Existing site routes and calculators unaffected.  
10. Owner release approval recorded before commit/push/deploy.

---

## 14. Open Product Questions (owner)

1. Approve P1-1…P1-4 contracts in Architecture (required for G0 / Phase 1A).  
2. Include Days Off Together in v1 or fast-follow after Phase 5C?  
3. Confirm DST policy (forward nonexistent / earlier ambiguous) vs UTC-add alternative.  
4. Header nav: show Shift Work at launch?  
5. Year page lifecycle policy for 2027 → 2028?  
6. App promo: hide until Play listing verified?  
7. Authorize proposed `feature/shift-work-tools` worktree plan when starting implementation.

---

## 15. Evidence Notes

- Phase 0A recommendations for hub + domain port + local persistence: **VERIFIED** as still applicable; first-calc still has no `localStorage` / PDF / ICS for this feature (`VERIFIED` re-check 2026-11-27).  
- Phase 0B competitor themes: **PROPOSED** product inputs only — **no verified keyword volumes**.  
- Mobile domain remains the calculation source of truth for porting (`VERIFIED` files under `shiftCalendarRuStore/src/domain`).
