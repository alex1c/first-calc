# Phase 4B — Firefighter Shift Calendar Implementation

**Status:** COMPLETE — ready for owner review  
**Date:** 2026-11-30  
**Branch:** `feature/shift-work-tools`  
**Base HEAD at start:** `c5285db8eba3a4ed6c67466ea47bf9067b65949f`  
**Authority:** Owner Phase 4B brief; contract = `PHASE_4A_PROFESSIONAL_REQUIREMENTS.md`

---

## 1. Summary

Implemented the professional Firefighter Shift Calendar as profession hub + interactive tool under the nested privacy routes:

| Page | Route | Registry ID |
|---|---|---|
| Hub | `/shift-work/firefighter` | `SW-FF-HUB` |
| Tool | `/shift-work/firefighter/calendar` | `SW-FF-TOOL` |

**Primary differentiator:** first-class crew / platoon selection mapped to verified `crewOffsetByLabel` (**24/48: 0/1/2; 48/96: 0/2/4 after 4B.1; 24/72: 0/1/2/3**), plus a collapsed all-crew month matrix — not profession copy alone. See `PHASE_4B1_ROTATION_UX.md`.

Generic pattern URLs `/shift-work/schedules/24-48|48-96|24-72` are preserved with reciprocal links.

---

## 2. Source verification (carried from 4A)

| Pattern | Engine preset | Status | Notes |
|---|---|---|---|
| 24/48 | `24-on-48-off` | Verified + releasable | Local examples (e.g. NOFD); not a national standard |
| 48/96 | `48-on-96-off` | Verified + releasable | Local examples (e.g. UFA); start times vary |
| 24/72 | `24-on-72-off` | Verified + releasable | Notation supported; thinner municipal citations |
| Kelly / Panama / Pitman / DuPont | Blocked catalog | **Not shipped** | D-20261127-06 |

Hub SSR cites UFA, JoinNOFD, and USFA EFOP with explicit applicability limits. Catalog default start remains **08:00** (departments may use other times).

---

## 3. Professional UX decisions

| Decision | Outcome |
|---|---|
| Tool URL | Separate `/firefighter/calendar` (4A O-1 recommendation) |
| Thin `/firefighter/48-96` pages | **Deferred** — avoid cannibalization |
| Crew picker | Radiogroup A/B/C → `cycleOffset`; custom numeric offset still in advanced settings |
| All-crew rotation view | **Implemented** as month occupancy matrix (3 or 4 crew columns by preset) using existing `projectMonthCalendar` — not a second calendar engine |
| 24/72 Crew D | **Fixed in acceptance check** — four-day cycle exposes A/B/C/D |
| Optional `SW-FF-CREW` page | **Deferred** — crew explanation lives on hub + tool |
| Preset filter on tool | Only the three duty presets |
| Share | Public tool path only (`/shift-work/firefighter/calendar`) |

---

## 4. Architecture changes

### Domain / helpers

- `lib/shift-work/firefighter/crew.ts` — crew maps, year stats, month matrix
- No formula changes to the verified calculation engine

### Calendar UI

- `ShiftCalendarApp` props: `initialCycleOffset`, `initialStartTime`, `allowedPresetIds`, `enableCrewPicker`, `enableAllCrewOverview`
- `FirefighterCrewRotationPanel` — all-crew month table
- i18n keys under `shift-work/ui.firefighter.*`

### SEO

- Registry pages `SW-FF-HUB` / `SW-FF-TOOL` (`pageType: 'profession'`, `implemented`, `noindex`, sitemap-excluded, `firstClusterCandidate: false`)
- Structured data allowlist extended for `profession` (Article + WebApplication by variant)
- Reciprocal links from duty pattern pages and main hub

### Routes

- `app/(privacy)/[locale]/shift-work/firefighter/page.tsx`
- `app/(privacy)/[locale]/shift-work/firefighter/calendar/page.tsx`

---

## 5. Privacy / indexing

- Privacy root isolation unchanged (`data-privacy-surface="shift-work"`)
- No analytics / ads scripts on Shift Work routes
- Metadata robots: **noindex** until release-approved
- Sitemap eligibility: **none** for Shift Work (including new pages)

---

## 6. Test evidence

| Gate | Result |
|---|---|
| `npx tsc --noEmit` | Pass |
| `npm run lint` | Pass (pre-existing unrelated warnings) |
| `npm run i18n:validate` | Pass with pre-existing locale warnings |
| `npm test -- --run` (full repo) | **312 passed** (2026-12-01 acceptance check; was 301 at 3F.1) |
| `npm test -- --run tests/unit/shift-work` | **191 passed** (subset only — earlier “187” was this folder, not the full suite) |
| `npm run build` | Pass — firefighter routes present |
| `e2e/shift-work-4b.spec.ts` | **6 passed** |
| `e2e/shift-work-3e2a.spec.ts` + `3f1` | **30 passed** (regression) |

Unit coverage highlights: all three duty presets; crew offsets A/B/C; 48/96 multi-day carry; leap-year February matrix; SEO registry noindex/sitemap exclusion.

Screenshots: `qa-artifacts/phase-4b/`

- `shift-work-firefighter-desktop-full.png` / `…-viewport.png`
- `shift-work-firefighter-mobile-full.png` / `…-viewport.png`
- `shift-work-firefighter-calendar-desktop-full.png` / `…-viewport.png`
- `shift-work-firefighter-calendar-mobile-full.png` / `…-viewport.png`

---

## 7. Remaining limitations

1. Crew letters are planning conventions — not department identity.  
2. Start time default 08:00 may differ from local SOPs (e.g. 07:00).  
3. All-crew overview follows the tool’s current year/month cursor (including when the main view is year).  
4. Panama / Pitman / DuPont / Kelly remain blocked.  
5. Persistence / export / Days Off Together remain Phase 5.  
6. Pre-release a11y (ARIA grid / arrow keys) and ISO datetime validation debt remain in BACKLOG.  
7. Indexing not activated.

---

## 8. Owner decisions carried / closed for 4B

| ID | Topic | 4B outcome |
|---|---|---|
| O-1 | Separate tool URL | **Adopted** |
| O-2 | Thin profession pattern pages | **Deferred** |
| O-6 | Start time variance | Documented; catalog 08:00 kept |

Optional multi-calendar “true” all-crew simultaneous grids (three full calendars) were **not** required; the occupancy matrix satisfies the 4A compare-crews requirement without engine redesign.

---

## 9. Next

Phase **4C Nurse tools** — not started; requires a separate owner brief.
