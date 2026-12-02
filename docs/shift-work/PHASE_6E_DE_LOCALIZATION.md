# Phase 6E — German Localization

**Status:** COMPLETE — ready for owner acceptance (no Phase 6E commit until accepted)  
**Date:** 2026-12-01  
**Branch:** `feature/shift-work-tools`  
**Worktree:** `D:\petProject\first-calc-shift-work`  
**Checkpoint #19 (Phase 6D):** `a23e7e4e39cb51aee9351312a1feb3c65f6a672f`  
**Authority:** Owner Checkpoint #19 + Phase 6E brief; D-20261201-26 Option B

---

## 1. Checkpoint #19

Part A completed before Phase 6E implementation:

- Commit: `feat(shift-work): introduce Brazilian Portuguese localization`
- SHA: `a23e7e4e39cb51aee9351312a1feb3c65f6a672f`
- Local HEAD = `origin/feature/shift-work-tools`

---

## 2. Selected German page matrix (18)

Market-led selection (Schichtkalender / Wechselschicht / Pflege / Feuerwehr). **Not** a mechanical copy of the Brazilian matrix — includes **48/96** and excludes FIFO / long-swing / 24-72.

| Page ID | Public de URL | Reason |
|---|---|---|
| SW-001 | `/de/shift-work` | Schichtarbeit hub |
| SW-002 | `/de/shift-work/schichtkalender` | Interactive Schichtkalender |
| SW-003 | `/de/shift-work/schichtkalender-2027` | Schichtkalender 2027 |
| SW-SCH-INDEX | `/de/shift-work/schichtplaene` | Schedule catalog |
| SW-METHODOLOGY | `/de/shift-work/methodik` | Methodology |
| SW-COMPARE-SCHEDULES | `/de/shift-work/schichtplaene-vergleichen` | Schedule comparison |
| SW-DAYS-OFF-TOGETHER | `/de/shift-work/werkzeuge/gemeinsame-freie-tage` | Gemeinsame freie Tage |
| SW-NU-HUB | `/de/shift-work/pflege` | Pflege hub |
| SW-NU-TOOL | `/de/shift-work/pflege/kalender` | Pflege calendar tool |
| SW-FF-HUB | `/de/shift-work/feuerwehr` | Feuerwehr hub |
| SW-FF-TOOL | `/de/shift-work/feuerwehr/kalender` | Feuerwehr calendar tool |
| SW-SCH-2-2 | `/de/shift-work/schichtplaene/2-on-2-off` | Short even-time |
| SW-SCH-3-3 | `/de/shift-work/schichtplaene/3-on-3-off` | Short even-time |
| SW-SCH-4-4 | `/de/shift-work/schichtplaene/4-on-4-off` | Popular Wechselschicht block |
| SW-SCH-5-2 | `/de/shift-work/schichtplaene/5-on-2-off` | Verified international 5×2 |
| SW-SCH-7-7 | `/de/shift-work/schichtplaene/7-on-7-off` | Week on/off |
| SW-SCH-24-48 | `/de/shift-work/schichtplaene/24-48` | Duty / Feuerwehr example |
| SW-SCH-48-96 | `/de/shift-work/schichtplaene/48-96` | Duty / Feuerwehr example (DE-specific vs BR) |

### Exclusions (rationale)

| Page ID | Reason |
|---|---|
| SW-FIFO-HUB / SW-FIFO-TOOL | Australian FIFO vertical — not DE first-wave Schicht intent |
| SW-SCH-14-14 / 21-21 / 28-28 | Long even-time FIFO swings |
| SW-SCH-24-72 | Lower DE priority vs 24/48 and 48/96 |
| SW-TOOL-AM-I-WORKING / SW-RESEARCH-HUB | Not implemented (candidates) |

**Kontischicht** and other unverified continuous / complex German national systems remain **blocked** — no preset, no implication that one rotation represents every continuous German system, no ArbZG / Tarifvertrag compliance claims.

---

## 3. German terminology and editorial adaptations

Natural German market language:

- Schichtkalender, Schichtplan, Schichtplaner, Schichtarbeit, Wechselschicht  
- Frühschicht, Spätschicht, Nachtschicht, Arbeitszeit  
- Freie Tage, Gemeinsame freie Tage  

Headings, definitions, FAQs, methodology, and UI dictionaries use these terms. Literal English calques and invented search-volume claims are avoided.

Public SSR examples document timezone **`Europe/Berlin`** where appropriate. Timezone is never inferred from language for saved schedules. Monday week-start is the default for new locale-default prefs; explicit prefs and saved workspaces are preserved across EN ↔ pt-BR ↔ de switches.

Europe/Berlin spring-forward (2027-03-28) and fall-back (2027-10-31) 24h duties are covered by unit tests (23h / 25h elapsed).

---

## 4. Implementation summary

| Area | Delivery |
|---|---|
| Dictionaries | Complete `locales/de/shift-work/{ui,seo}.json` (leaf-key parity with EN); `navigation` / `footer` / `common` chrome |
| Registry | `withPhase6MarketLocales` expands `availableLocales` to EN+pt-BR+de unions; justified `localeRoutes`; reciprocal hreflang; correct x-default |
| Middleware | Rewrites localized DE slugs → English App Router segments under `/de` |
| Language switch | Header EN ↔ PT-BR ↔ DE on Shift Work; equivalent path when available; EN-only pages → market hub |
| Formatting | de Intl dates/numbers/24h; week-start Monday for new prefs; explicit prefs preserved |
| Privacy | Privacy layout + tracking meta; no analytics scripts; noindex preserved |
| Exports | Localized PDF source URLs; ICS UID stability; CSV injection protection unchanged |

**Stable EN and pt-BR URLs/functionality preserved.** Unimplemented locale/page pairs return **404**.

---

## 5. Totals across languages

| Locale | Implemented Shift Work pages |
|---|---|
| EN | **24** |
| pt-BR | **17** |
| de | **18** |
| **Page×locale combinations** | **59** |

Shared pages publish reciprocal hreflang across all available languages. SW-SCH-48-96 is EN+de (not pt-BR). FIFO cluster remains EN-only.

---

## 6. Remaining blocked national patterns (Phase 6F owner review)

| Item | Status |
|---|---|
| BR 12×36 | Blocked — preserve for 6F |
| BR 6×1 | Blocked — preserve for 6F |
| BR national 5×2 pack | Blocked — preserve for 6F (international 5-on-2-off remains) |
| DE Kontischicht / complex continuous systems | Blocked — document only; no automatic preset approval |

---

## 7. Verification

| Check | Result |
|---|---|
| Unit suite | **457** passed |
| Phase 6E unit | **11** passed |
| Lint | pass (pre-existing unrelated warnings) |
| i18n:validate | pass with pre-existing site-locale warnings |
| `npm run build` then `npx tsc --noEmit` | **pass** (sequential) |
| Playwright 6E / 6D / 6C | **7** / **7** / **4** passed |
| Privacy runtime | `meta[name=first-calc-tracking]=disabled` on de hub |
| Mobile | Screenshots at 320 / 390 / desktop for representative DE pages |

Artifacts: `qa-artifacts/phase-6e/` (desktop/mobile/320 screenshots + `sample-schichtkalender-de.pdf`).

---

## 8. Remaining limitations

1. Breadcrumb registry fallbacks remain English labels (H1 / SSR / UI dictionaries are German).  
2. Some profession-hub secondary chrome (CTA subheads, pattern link blurbs) still lean on EN where not first-wave critical; primary H1/intro/UI/calendar are localized.  
3. Kontischicht and BR national presets stay unpublished.  
4. All Shift Work pages remain **noindex** and sitemap-excluded until release approval.  
5. No Phase 6E commit, merge, deploy, or indexing without owner acceptance.

---

## 9. Readiness for Phase 6F

Phase 6E implementation is complete for owner acceptance. Phase 6F should run the consolidated localization quality gate and owner review of blocked national patterns (BR 12×36 / 6×1 / BR 5×2 pack; DE Kontischicht). **Do not start 6F implementation in this handoff.**
