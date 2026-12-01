# Phase 6D — Brazilian Portuguese Localization

**Status:** PHASE 6D COMPLETE — READY FOR OWNER ACCEPTANCE  
**Date:** 2026-12-01  
**Branch:** `feature/shift-work-tools`  
**Worktree:** `D:\petProject\first-calc-shift-work`  
**Checkpoint #18 (baseline):** `f5bc15cc3030346f32cd1967739fccea4240fe45`  
**Authority:** Owner Checkpoint #18 + Phase 6D brief; Phase 3A–3D research; Phase 6A/6B/6C reports; D-20261201-26; SEO_AEO_GEO; STRATEGY; ROADMAP  

No Phase 6D commit until owner acceptance. No German localization. No merge, deploy, or indexing. No silent national-preset unblock.

---

## 1. Checkpoint #18

| Item | Value |
|---|---|
| Commit | `feat(shift-work): complete English localization and Australian FIFO adaptation` |
| SHA | `f5bc15cc3030346f32cd1967739fccea4240fe45` |
| Remote sync | local HEAD = `origin/feature/shift-work-tools` |
| Scope | Accepted Phase 6C only (QA artifacts excluded) |

---

## 2. Selected pt-BR page matrix (17)

Page count is not a quota. Selection follows Phase 6A W1 priorities, BR plantão/escala intent, and verified presets only.

| Page ID | Public pt-BR URL | Reason |
|---|---|---|
| SW-001 | `/pt-BR/shift-work` | Hub |
| SW-002 | `/pt-BR/shift-work/calendario` | Interactive calendar |
| SW-003 | `/pt-BR/shift-work/calendario-2027` | Calendar 2027 |
| SW-SCH-INDEX | `/pt-BR/shift-work/escalas` | Schedule catalog |
| SW-METHODOLOGY | `/pt-BR/shift-work/metodologia` | Methodology |
| SW-COMPARE-SCHEDULES | `/pt-BR/shift-work/comparar-escalas` | Schedule comparison |
| SW-DAYS-OFF-TOGETHER | `/pt-BR/shift-work/ferramentas/folgas-em-comum` | Days Off Together |
| SW-NU-HUB | `/pt-BR/shift-work/enfermagem` | Nurse hub |
| SW-NU-TOOL | `/pt-BR/shift-work/enfermagem/calendario` | Nurse tool |
| SW-FF-HUB | `/pt-BR/shift-work/bombeiros` | Firefighter hub |
| SW-FF-TOOL | `/pt-BR/shift-work/bombeiros/calendario` | Firefighter tool |
| SW-SCH-2-2 | `/pt-BR/shift-work/escalas/2-on-2-off` | Short even-time |
| SW-SCH-3-3 | `/pt-BR/shift-work/escalas/3-on-3-off` | Short even-time |
| SW-SCH-4-4 | `/pt-BR/shift-work/escalas/4-on-4-off` | Popular even-time |
| SW-SCH-5-2 | `/pt-BR/shift-work/escalas/5-on-2-off` | Verified international 5×2 (not BR national pack) |
| SW-SCH-7-7 | `/pt-BR/shift-work/escalas/7-on-7-off` | Week on/off |
| SW-SCH-24-48 | `/pt-BR/shift-work/escalas/24-48` | Plantão duty example |

### Exclusions (EN implemented or candidates)

| Page ID | Reason |
|---|---|
| SW-FIFO-HUB / SW-FIFO-TOOL | Australian FIFO vertical; defer with AU cluster |
| SW-SCH-14-14 / 21-21 / 28-28 | Long even-time swings tied to FIFO enrichment |
| SW-SCH-48-96 / 24-72 | Lower BR first-wave priority vs 24/48 |
| SW-TOOL-AM-I-WORKING / SW-RESEARCH-HUB | Not implemented |

English URLs for all 24 implemented pages are preserved unchanged.

---

## 3. Brazilian terminology and editorial adaptations

Natural Brazilian Portuguese (not European PT). Core terms:

- Escala de trabalho  
- Calendário de escalas  
- Escala de plantão / escala de revezamento  
- Folgas / folgas em comum  
- Jornada de trabalho  
- Inícios de plantão · dias com trabalho · dias de folga completa  

Search intent, headings, definitions, examples, and FAQ localized on selected pages. No invented keyword volumes or traffic forecasts. Explicit non-claims: not CLT advice, not employer roster, not payroll.

Public SSR examples on pt-BR pages document timezone **`America/Sao_Paulo`** where appropriate. Timezone is never inferred from language for saved schedules.

---

## 4. National pattern validation

| Pattern | Arithmetic support today | Market terminology | Labor-law / preset release |
|---|---|---|---|
| **12×36** | Not in catalog as named preset; custom cycles can model nominal 12h + rest spacing | High BR search intent (research) | **Blocked** — needs verified sources + owner INCLUDE; competitors mix CLT claims we will not invent |
| **6×1** | Not in catalog | BR plantão framing | **Blocked** — same gate |
| **BR 5×2 framing** | Verified international `5-on-2-off` is releasable | Must not be marketed as statutory BR 5×2 | **No silent national pack**; SW-SCH-5-2 page is the verified international cycle only |

**Owner decision still required** before publishing dedicated 12×36 / 6×1 / BR-national 5×2 preset pages. Phase 6D continues without those pages.

---

## 5. Implementation summary

| Area | Delivery |
|---|---|
| Dictionaries | Complete `locales/pt-BR/shift-work/{ui,seo}.json` (leaf-key parity with EN); navigation/footer chrome |
| Registry | `withPhase6dLocales` expands `availableLocales: ['en','pt-BR']`, reciprocal hreflang, justified `localeRoutes` |
| Middleware | Rewrites localized slugs → English App Router segments under `/pt-BR` |
| SSR / tools | Locale-aware hub, calendar, 2027, catalog, methodology, compare, DOT, nurse, firefighter, pattern landings |
| Formatting | pt-BR Intl dates/numbers/hours; week-start default Monday for new prefs; explicit prefs preserved |
| Language switch | Header EN ↔ PT-BR on Shift Work; equivalent path when available; FIFO → pt-BR hub |
| Sharing / PDF | Locale-aware public URLs; NotoSans PDF path retained; ICS UIDs / CSV injection protection unchanged |
| Privacy | All routes stay under `(privacy)`; no analytics/ads; noindex; sitemap-excluded until release |

Unimplemented locale/page combinations return **404**. German remains unimplemented.

---

## 6. Verification

| Check | Result |
|---|---|
| Unit suite | **446** passed |
| Phase 6D unit | **8** passed |
| Lint | pass (existing unrelated warnings) |
| i18n:validate | pass with pre-existing site-locale warnings |
| Production build | **pass** |
| TypeScript (`tsc --noEmit`) | **pass** |
| Playwright 6D | **7** passed (routes, language-switch persistence, screenshots, sample PDF, privacy meta, EN regression, 404s) |
| Playwright 6C (targeted) | **4** passed after FIFO-404 expectation update |

Artifacts: `qa-artifacts/phase-6d/` (desktop/mobile screenshots + `sample-calendario-pt-BR.pdf`).

---

## 7. Remaining limitations

- Nurse/firefighter hub body copy below the fold still partly English on some secondary sections (H1/intro/tool chrome localized).  
- Compare Schedules table chrome may retain some English metric labels until a dedicated table i18n pass.  
- FIFO / long-swing / 48-96 / 24-72 remain EN-only.  
- Blocked BR national presets (12×36, 6×1, BR 5×2 pack) await owner validation approval.  
- German (6E) not started.  
- All Shift Work pages remain **noindex** and sitemap-excluded.

---

## 8. Owner decisions still open

1. Approve or reject dedicated validation spike for **12×36** / **6×1** releasable presets (sources + arithmetic contract).  
2. Accept Phase 6D before any commit.  
3. Authorize Phase **6E** German localization after acceptance.
