# Phase 4C — Nurse Shift Calendar Implementation

**Status:** ACCEPTED — Checkpoint #10  
**Date:** 2026-12-01  
**Branch:** `feature/shift-work-tools`  
**Base HEAD at start:** `f377c8824d2fdba0de3b08d237d63c55593696dc`  
**Authority:** Owner Phase 4C brief; contract = `PHASE_4A_PROFESSIONAL_REQUIREMENTS.md`

---

## 1. Summary

Implemented the professional Nurse Shift Calendar as profession hub + interactive tool under nested privacy routes:

| Page | Route | Registry ID |
|---|---|---|
| Hub | `/shift-work/nurse` | `SW-NU-HUB` |
| Tool | `/shift-work/nurse/calendar` | `SW-NU-TOOL` |

**Primary differentiator:** verified **8h/12h day·evening·night planning templates** as `CustomCycleDraft` packs (Phase 4A O-5), overnight carry-in literacy, working-hours summaries, and D/E/N cell symbols — not a renamed generic calendar.

Generic pattern URLs `/shift-work/schedules/2-on-2-off|3-on-3-off|5-on-2-off` are preserved with reciprocal links.

---

## 2. Conflict / definition check (pre-implementation)

| Topic | Outcome |
|---|---|
| National nurse standard | **None** — templates labeled planning examples only |
| O-5 presets vs drafts | **Drafts/templates only** — no new releasable catalog presets |
| Panama / Pitman / DuPont / Kelly | **Not shipped** (remain blocked) |
| NHS / UHB sources | **Caution language only** — not encoded as Working Time compliance |
| Engine changes for terminology | **None** — reused custom-cycle + stats + calendar projection |

No material unresolved professional definitions blocked implementation.

---

## 3. Template definitions (planning examples)

| Template id | Cycle sketch | Overnight | Notes |
|---|---|---|---|
| `fixed-12h-day-3-3` | Day×3 @ 07:00 / 12h + Off×3 | No | Default tool template |
| `fixed-12h-night-3-3` | Night×3 @ 19:00 / 12h + Off×3 | Yes | Carry into next civil morning |
| `fixed-8h-day-5-2` | Day×5 @ 07:00 / 8h + Off×2 | No | |
| `fixed-8h-evening-5-2` | Eve×5 @ 15:00 / 8h + Off×2 | No | |
| `fixed-8h-night-5-2` | Night×5 @ 23:00 / 8h + Off×2 | Yes | |
| `rotating-8h-den` | Day → Eve → Night + Off×3 | Yes | Rotating kinds |
| `rotating-12h-day-night` | Day×3 + Off×3 + Night×3 + Off×3 | Yes | Block rotation |

Optional civil spacing presets (catalog, daytime `kind: day` only): `2-on-2-off`, `3-on-3-off`, `4-on-4-off`, `5-on-2-off`.

Users may further customize any cycle via the existing custom pattern editor.

---

## 4. Professional UX decisions

| Decision | Outcome |
|---|---|
| Tool URL | Separate `/nurse/calendar` (4A O-1 parallel) |
| Thin `/nurse/3x12` page | **Deferred** (cannibalization; O-2 parallel) |
| Template transport | `CustomCycleDraft` + `sourceTemplateId` — not catalog presets |
| Kind indicators | D / E / N text symbols + tinted surfaces when kind-aware schedule active; color is not the only cue |
| Layout | Tool-first (4B.1 lessons): short H1, calendar, then how-to / examples / links |
| Share | Public tool path only (`/shift-work/nurse/calendar`) |
| Disclaimers | Not employer roster / NHS software / payroll / clinical / Working Time checker |

Shared UX backlog items from Checkpoint #9 remain open (breadcrumb 320px, Share, crew compact, mobile offset, comparison headings) — not redesigned in 4C.

---

## 5. Architecture changes

### Domain / helpers

- `lib/shift-work/nurse/templates.ts` — template catalog + draft builders  
- `lib/shift-work/nurse/stats.ts` — public-example year statistics  
- `CustomCycleDraft.sourceTemplateId` optional label field  
- **No** calculation-engine formula changes

### Calendar UI

- `ShiftCalendarApp` props: `enableNurseTemplates`, `initialCustomDraft`, `initialNurseTemplateId`  
- Kind-aware legend + cell symbols when nurse templates / DEN custom drafts are active  
- i18n keys under `shift-work/ui.nurse.*` and legend `day` / `evening` / `night`

### SEO

- Registry pages `SW-NU-HUB` / `SW-NU-TOOL` (`pageType: 'profession'`, `implemented`, `noindex`, sitemap-excluded, `firstClusterCandidate: false`)  
- Reciprocal links from `2-on-2-off`, `3-on-3-off`, `5-on-2-off` pattern copy  
- Main hub section + `SW-001.relatedPageIds`

### Routes

- `app/(privacy)/[locale]/shift-work/nurse/page.tsx`  
- `app/(privacy)/[locale]/shift-work/nurse/calendar/page.tsx`

---

## 6. Privacy / indexing

- Privacy root isolation unchanged (`data-privacy-surface="shift-work"`)  
- No analytics / ads scripts on Shift Work routes  
- Metadata robots: **noindex** until release-approved  
- Sitemap eligibility: **none** for Shift Work (including new pages)  
- Implemented Shift Work pages: **21** (was 19)

---

## 7. Sources (applicability limits)

| Source | Use in product |
|---|---|
| Hywel Dda UHB rostering guideline | Org-example **limits / caution** language |
| Cardiff & Vale UHB rostering procedure | Org-example caution |
| PMC11057102 nurse rostering research | Background only — not a preset |

Do **not** treat these as a universal nurse calendar or encoded legal compliance.

---

## 8. Test evidence

| Gate | Result |
|---|---|
| `npx tsc --noEmit` | Pass |
| `npm run lint` | Pass (pre-existing unrelated warnings) |
| `npm run i18n:validate` | Pass with pre-existing locale warnings |
| `npm test -- --run` (full repo) | **329 passed** |
| `npm test -- --run tests/unit/shift-work` | **208 passed** |
| `npm run build` | Pass — nurse routes present |
| `e2e/shift-work-4c.spec.ts` | **6 passed** |
| Firefighter + Phase 3 regression e2e | See STATUS / handoff (4B / 3E.2A / 3F.1) |

Unit coverage highlights: all seven templates; overnight carry; rotating DEN kinds; leap-year February night carry; invalid empty draft; SEO registry noindex/sitemap exclusion for 21 pages.

### Screenshots (`qa-artifacts/phase-4c/`)

Handoff names:

- `shift-work-nurse-desktop-full.png` / `…-viewport.png`
- `shift-work-nurse-mobile-full.png` / `…-viewport.png`
- `shift-work-nurse-calendar-desktop-full.png` / `…-viewport.png`
- `shift-work-nurse-calendar-mobile-full.png` / `…-viewport.png`
- `shift-work-nurse-calendar-night-desktop-full.png` / `…-viewport.png`
- `shift-work-nurse-calendar-rotating-desktop-full.png` / `…-viewport.png`

Also captured: `hub-desktop|mobile-390|mobile-320-*.png`, `calendar-initial-desktop-*.png`, `calendar-night-desktop-*.png`, `calendar-rotating-desktop-*.png`, `calendar-mobile-390|320-*.png`, `calendar-night-mobile-390-*.png`.

---

## 9. Remaining limitations

1. Templates are planning conventions — not ward identity or national standards.  
2. Catalog spacing presets remain daytime 12h `kind: day` — prefer nurse templates for DEN kinds.  
3. Kind tinting applies when a kind-aware custom/template schedule is active; generic presets keep the shared work/off palette.  
4. Panama / Pitman / DuPont / Kelly remain blocked.  
5. Persistence / export / Days Off Together remain Phase 5.  
6. Pre-release a11y (ARIA grid / arrow keys) and ISO datetime validation debt remain in BACKLOG.  
7. Indexing not activated.  
8. DST: existing engine contracts unchanged (invalid gap intervals still reject projection).

---

## 10. Owner decisions closed for 4C

| ID | Topic | 4C outcome |
|---|---|---|
| O-5 | Templates as presets vs drafts | **Custom/template drafts** |
| O-1 parallel | Separate tool URL | **Adopted** |
| Thin profession pattern pages | `/nurse/3x12` | **Deferred** |

---

## 11. Next

Phase **4C.1** polish (settings summary, config UX, discard confirmation) — see `PHASE_4C1_NURSE_UX.md`.  
Phase **4D FIFO tools** — not started; requires a separate owner brief.  
Do **not** commit/push, merge, deploy, or enable indexing without an owner checkpoint brief.
