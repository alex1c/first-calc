# Phase 6C — English Completeness and Australian FIFO Adaptation

**Status:** PHASE 6C COMPLETE — READY FOR OWNER ACCEPTANCE  
**Date:** 2026-12-01  
**Branch:** `feature/shift-work-tools`  
**Worktree:** `D:\petProject\first-calc-shift-work`  
**Checkpoint #17 (baseline):** `2ceab923cb048432b5108ccc50ca95bf0ee26d9d`  
**Authority:** Owner Checkpoint #17 + Phase 6C brief; Phase 6A/6B plans; D-20261201-26 Option B  

No Phase 6C commit until owner acceptance. No pt-BR/de production translations. No en-AU locale. No new presets or public pages. No indexing/merge/deploy.

---

## 1. Checkpoint #17

| Item | Value |
|---|---|
| Commit | `feat(shift-work): establish international localization architecture` |
| SHA | `2ceab923cb048432b5108ccc50ca95bf0ee26d9d` |
| Remote sync | local HEAD = `origin/feature/shift-work-tools` |
| Scope | Accepted Phase 6A/6B architecture only (QA artifacts excluded) |

---

## 2. English completeness improvements

| Surface | Change |
|---|---|
| `locales/en/shift-work/ui.json` | Added `format.*`, calendar `weekStart` copy, expanded `daysOffTogether.*`, FIFO AU wording, a11y labels |
| `locales/en/shift-work/seo.json` | Completed titles/descriptions/breadcrumbs for implemented hubs, tools, patterns |
| Days Off Together UI | Hardcoded interactive strings moved to dictionary keys |
| Calendar a11y | Localized calendar-view aria-label |
| Week-start preference | Advanced settings control; persists in workspace preferences; reorders headers only |
| Intl display | Stats/share hours use `formatHours` (display only; math unchanged) |
| Schedule builders | Optional `weekStart` passed through preset/custom builders |

Preserved: all 24 English URLs, calculation semantics, privacy isolation, noindex, sitemap exclusion, backup compatibility for workspaces without week-start prefs (default Monday-first).

---

## 3. Enriched Australian FIFO page list (8)

| Route | Enrichment |
|---|---|
| `/shift-work/fifo` | AU terms (FIFO roster, on-site/home swing, roster cycle), comparison table, FAQ |
| `/shift-work/fifo/calendar` | AU intro, comparison table, partner-planning FAQ, related links |
| `/shift-work/schedules/7-on-7-off` | FIFO weeks-on/weeks-off context; reciprocal FIFO links |
| `/shift-work/schedules/14-on-14-off` | 2:2 on-site/home swing language; hours FAQ |
| `/shift-work/schedules/21-on-21-off` | Long swing comparison FAQ |
| `/shift-work/schedules/28-on-28-off` | Extended even-time / fly-in fly-out framing |
| `/shift-work/tools/days-off-together` | FIFO partner shared-free FAQ + related links |
| `/shift-work/calendar-2027` | FIFO roster planning section + engine comparison table |

No separate `en-AU` URLs. Broader international on/off search intent retained on catalog pattern pages.

---

## 4. Australian terminology adaptations

Used naturally where relevant: FIFO roster, on-site swing, home swing, roster cycle, fly-in fly-out, weeks on / weeks off.

Explicitly **not** promoted to verified catalog presets: editable **8/6** and **14/7** templates (still template-only per D-20261201-08).

On-site presence is never equated with 24-hour continuous work. Travel days, employment conditions, fatigue guarantees, and Fair Work compliance remain out of scope (cited sources for context only).

---

## 5. Original calculation examples

`FifoRosterComparisonTable` and existing `FifoTemplateYearTable` use the shared public example:

| Assumption | Value |
|---|---|
| Anchor / first day of cycle | `PUBLIC_EXAMPLE.anchorDate` |
| Timezone | `PUBLIC_EXAMPLE.timezone` |
| Reporting period | `PUBLIC_EXAMPLE.reportingFrom` … `PUBLIC_EXAMPLE.reportingTo` (2027) |
| On-site interval | 12 hours from 08:00 |

Metrics distinguished: roster on-site/home positions, assignment starts, days with work intervals, fully free civil dates, nominal hours, longest fully free stretch.

---

## 6. Verification

| Check | Result |
|---|---|
| Unit | **438** passed (+7 Phase 6C) |
| Playwright 6C | **4** passed |
| Playwright 4D FIFO | **8** passed |
| Playwright 5A–5E | **21** passed |
| lint | pass (pre-existing unescaped-entity warnings) |
| i18n:validate | pass (pre-existing chrome warnings) |
| `npm run build` | pass |
| `npx tsc --noEmit` | pass |

Screenshots: `qa-artifacts/phase-6c/*-desktop-*.png` and `*-mobile-*.png` for FIFO hub/calendar, calendar-2027, Days Off Together, 14-on-14-off.

Note: `shift-work-3e2a` functional SEO cases were green earlier in the session; its screenshot case hit a Windows file-lock on legacy `qa-artifacts/phase-3e2a1` paths (environment), not a product regression.

---

## 7. Remaining limitations

- SSR editorial copy remains English source modules (not yet a full `shift-work/content` namespace wave).  
- Week-start defaults to Monday for continuity with pre-6C calendars; locale-default Sunday for EN is available via helpers for later market wiring.  
- pt-BR / de production dictionaries and `availableLocales` expansion are Phase **6D/6E**.  
- No indexing activation.

---

## 8. Readiness for Phase 6D

Architecture (6B) + EN completeness/AU enrichment (6C) are ready for owner acceptance. Phase **6D** may begin Brazilian Portuguese localization (~15–20 pages) only after owner acceptance of 6C and an explicit 6D brief — still privacy/noindex until release gate.

---

**STATUS: PHASE 6C COMPLETE — READY FOR OWNER ACCEPTANCE**
