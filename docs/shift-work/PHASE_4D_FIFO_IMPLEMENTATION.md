# Phase 4D — FIFO Roster Calendar Implementation

**Status:** OWNER ACCEPTED — Checkpoint #11  
**Date:** 2026-12-01  
**Branch:** `feature/shift-work-tools`  
**Worktree:** `D:\petProject\first-calc-shift-work`  
**Baseline HEAD (pre-implementation):** `039cb786560f559cea433856188437ab74b9e8e5`

---

## Objective

Implement genuine Australian-oriented FIFO roster planning tools using the existing Shift Work domain engine and calendar UI — no separate calculation engine, no catalog silent expansion, no travel/payroll/fatigue/compliance features.

---

## O-3 / O-4 resolutions

| ID | Decision | Resolution |
|---|---|---|
| **O-3** | FIFO “12h every on-day” model | **Configurable working hours per on-site day** via `CustomCycleDraft` work slots. Default **12 hours** starting **08:00**. On-site roster presence is **never** equated with 24 hours of continuous work. Actual occupied civil dates follow half-open work intervals (overnight carry when duration/start crosses midnight). |
| **O-4** | Add **8/6** (and similar) | **Include 8/6 and 14/7 as editable planning templates** (`catalogMirrored: false`). They are **not** releasable catalog presets and do not expand `listReleasablePresets()`. Verified even-time **7/7, 14/14, 21/21, 28/28** remain both templates and catalog mirrors. |

No material conflicts with Phase 4A contracts, Phase 0C privacy rules, or retained Phase 3A–3D research were found after applying the owner-proposed decisions within approved scope.

---

## Routes

| ID | Route | Type |
|---|---|---|
| `SW-FIFO-HUB` | `/shift-work/fifo` | Profession hub |
| `SW-FIFO-TOOL` | `/shift-work/fifo/calendar` | Profession tool |

Both routes:

- Live under `(privacy)` root  
- `noindex` / not sitemap-eligible until release-approved  
- EN-only  
- Public Share URL only (`/shift-work/fifo/calendar`) — no personal state in URLs  

Reciprocal links:

- Shift Work hub → FIFO tools  
- FIFO hub/tool ↔ `/schedules/7-on-7-off` … `28-on-28-off`  
- Pattern page copy for those four swings includes `SW-FIFO-HUB` / `SW-FIFO-TOOL`

Implemented page count: **23** (was 21).

---

## Template definitions

All templates are `CustomCycleDraft` packs with `sourceTemplateId`. Default tool template: **`fifo-14-14`**.

| Template id | Site / home | Cycle | Default duty | Catalog mirrored |
|---|---|---|---|---|
| `fifo-7-7` | 7 / 7 | 14 | 08:00 × 12h Site | `7-on-7-off` |
| `fifo-14-14` | 14 / 14 | 28 | 08:00 × 12h Site | `14-on-14-off` |
| `fifo-21-21` | 21 / 21 | 42 | 08:00 × 12h Site | `21-on-21-off` |
| `fifo-28-28` | 28 / 28 | 56 | 08:00 × 12h Site | `28-on-28-off` |
| `fifo-8-6` | 8 / 6 | 14 | 08:00 × 12h Site | **No** |
| `fifo-14-7` | 14 / 7 | 21 | 08:00 × 12h Site | **No** |

**Roster vocabulary**

- **S** — on-site work start (actual working interval begins)  
- **H** — home / R&R **roster position** (no modeled work interval; travel not inferred; not a claim of physical presence at home)  
- **→** — overnight carry-in when configured duties cross midnight  
- Fully free civil dates remain engine-true for non-home offs / cancelled days  

---

## Calculation assumptions and limitations

1. Reuses existing half-open interval + civil-date contracts; no new engine.  
2. Default site duty is **12h**, not 24h on-site presence. Users may edit per-slot start/duration.  
3. Home / R&R days are off slots labeled Home — roster language only.  
4. `buildScheduleFromCustomDraft` preserves labeled off shortName/colorToken (Home) instead of collapsing every rest slot onto anonymous `Off`.  
5. **Travel days are not modeled.**  
6. Not Fair Work / Mining Award compliance, payroll, fatigue assessment, or employer staffing.  
7. Annual SSR tables use shared `PUBLIC_EXAMPLE` (2027 UTC) and are reproducible from `buildFifoTemplateYearStats`.  
8. Nominal vs elapsed hours may diverge under DST; UTC public examples match.  
9. Pre-release ARIA grid / arrow-key a11y and ISO datetime validation debt remain open (not claimed done).

### Quality gate totals (handoff)

| Gate | Result |
|---|---|
| Full repo unit | **353 passed** |
| Shift Work unit | **232 passed** |
| `tsc --noEmit` | Pass |
| ESLint | Pass (pre-existing unrelated warnings) |
| i18n validate | Pass (pre-existing warnings) |
| Production build | Pass |
| Playwright 4D+4C+4B (chromium) | **21 passed** |
| Playwright 3E.3+3F.1 (chromium) | **52 passed** |

---

## Professional sources (context / boundaries)

- Queensland Parliament FIFO inquiry report (practice context)  
- Fair Work Mining Industry Award 2020 MA000011 §13 (employer boundary — not encoded)  
- FIFOWorks roster-ratio industry guide  
- Fortescue FIFO careers FAQ (employer-specific example)

---

## UX (lessons from 4B.1 / 4C.1)

- Tool-first layout; interactive calendar above explanatory SSR  
- One roster selector + one Edit schedule action  
- Advanced settings collapsed; draft-backed effective summary (`12h/site · N site / M home`)  
- Discard confirmation when customized drafts or overrides would be lost  
- Non-color S/H symbols alongside surface tints  
- Year view default on the tool (long-cycle overview); month view for day detail  

---

## Tests

| Suite | File / scope |
|---|---|
| Unit — templates & math | `tests/unit/shift-work/fifo-templates.test.ts` |
| Unit — registry | `tests/unit/shift-work/seo-registry.test.ts` (23 pages) |
| E2E | `e2e/shift-work-4d.spec.ts` (privacy, SSR no-JS, templates, discard, reciprocals, screenshots) |
| Regressions | Nurse `4c`, Firefighter `4b`, Phase 3 suites as run in quality gates |

---

## Screenshot filenames (`qa-artifacts/phase-4d/`)

- `shift-work-fifo-desktop-full.png` / `…-viewport.png`  
- `shift-work-fifo-mobile-full.png` / `…-viewport.png`  
- `shift-work-fifo-calendar-year-desktop-full.png` / `…-viewport.png`  
- `shift-work-fifo-calendar-28-28-desktop-full.png` / `…-viewport.png`  
- `shift-work-fifo-calendar-mobile-full.png` / `…-viewport.png`  
- Plus shot variants: `hub-*`, `calendar-year-*`, `calendar-month-28-28-*`, `calendar-8-6-*`, `calendar-mobile-320|390-*`, `calendar-year-mobile-390-*`

---

## Out of scope (confirmed)

No payroll, travel booking/expense, fatigue, legal compliance, employer staffing, persistence, PDF/ICS/CSV, auth, analytics/ads, new dependencies, Phase 4E, commit/push/merge/deploy, or indexing activation.

---

## Owner acceptance (Checkpoint #11)

Owner accepted Phase 4D. Phase 4E is **ready, not started**.

**Mandatory before independent Codex audit (4E):**

1. Correct misleading disabled Advanced start/duration values for active custom drafts (shared profession-tool behavior).  
2. Dedicated overnight carry-in regression for the first FIFO Home roster date.

**Additional UX backlog:** compact mobile annual calendar; S/H in year view; separate Site/Home roster-day statistics; remove internal developer terminology from public content; reduce redundant warnings.

## Handoff status

**STATUS: GIT CHECKPOINT #11 — Phase 4D accepted**  
**STOP.** Do not start Phase 4E without a separate owner brief.
