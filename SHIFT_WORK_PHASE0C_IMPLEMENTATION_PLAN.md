# SHIFT WORK TOOLS — Phase 0C Implementation Plan

**Document status:** PHASE 0C.2 — READY FOR FINAL P1-2 CLOSURE  
**Date:** 2026-11-27 (0C.2 targeted contract correction)  
**STOP:** Do not start Phase 1A until G0 passes (P1-2 independent closure + owner approval of P1 contracts).

---

## 1. Principles

- Dependency-aware phases; each has **entry conditions**, acceptance, verification evidence, **STOP** (failed gate blocks progression), approval authority.  
- STOP is not merely a scope note — a failed acceptance gate prevents the next phase.  
- Implementation tooling: Cursor; **Codex** at listed checkpoints.  
- Proposed future base (requires separate authorization): branch `feature/shift-work-tools`, worktree `D:\petProject\first-calc-shift-work`, base = freshly verified `origin/main`; preserve original worktree; transfer five Phase 0A/0C docs; exclude `playwright-report/index.html` from feature commits.  
- **Do not** create that branch/worktree in Phase 0C.1.  
- Mobile transfer pin (immutable): `b75d5cdeb091d64eca396b158c62482d1fe91e5f`.  
- Docs-only through 0C.1; no production edits until approved phases.

---

## 2. Global Release Gates

| Gate | Requirement | Approval |
|---|---|---|
| **G0** | P1-1/P1-3/P1-4 PASS in recheck; **P1-2** final independent closure after 0C.2; owner **APPROVED** all P1 contracts; immutable mobile pin recorded; safe base plan recorded | Owner |
| **G-privacy** | Architecture §12 privacy gate executed with evidence **before** Phase 2A real-data UI | Owner + eng evidence |
| **G1** | Phase 1B domain/presets: Codex review pass | Codex + eng |
| **G2** | Phase 2B UI/a11y: Codex review pass | Codex + eng |
| **G3** | Phase 5C persistence/exports/comparison: Codex review pass | Codex + eng |
| **G4** | Phase 8A full QA + Codex release review (privacy, exports, SEO, a11y, performance, data-loss) | Codex + eng |
| **G5** | Owner approve Phase 8B commit/push/merge/deploy | Owner |

---

## 3. Codex Review Checkpoints

| # | After | Focus |
|---|---|---|
| 0 | **Phase 0C.2** | Final targeted closure of P1-2 public/internal date bounds |
| 1 | **Phase 1B** | Calculation correctness; date/time; overrides; presets |
| 2 | **Phase 2B** | UI state; a11y; hydration; no render loops (`t` identity) |
| 3 | **Phase 5C** | Persistence; JSON backup; exports; comparison |
| 4 | **Phase 8A** | Release readiness |

---

## 4. Phase Breakdown

### Phase 0A — Technical Audit

**Status:** COMPLETE. `SHIFT_WORK_PHASE0A_TECHNICAL_AUDIT.md` unchanged.

### Phase 0B — Market / SEO Research

**Status:** Qualitative complete. No verified volumes.

### Phase 0C / 0C.1 / 0C.2 — Spec & review closure

| | |
|---|---|
| **Entry** | 0A complete |
| **Deliverables** | Product, Architecture (incl. §0 matrix + §6.8–§6.11), SEO Map, this Plan |
| **Acceptance** | P1-1/3/4 PASS; P1-2 RESOLVED IN SPEC pending final independent closure; P1-5 gated; Share + PDF/ICS/CSV corrections applied |
| **Evidence** | Updated markdown only |
| **STOP** | Failed P1-2 closure or missing owner APPROVED → no Phase 1A |
| **Authority** | Owner |

---

### Phase 1A — Domain Port and Foundations

| | |
|---|---|
| **Entry** | **G0** passed |
| **Scope** | Pure domain foundations only: civil dates, modulo/cycle, clock parse, types, IdFactory/Clock injection; golden scaffolds from mobile pin; **no** UI, routes, storage, exports |
| **Files** | `lib/shift-work/domain/**`, `tests/unit/shift-work/**` |
| **Acceptance** | No React/Next/RN imports in domain; civil-date tests green; provenance header cites `b75d5cd…` |
| **Evidence** | Unit output + tsc |
| **STOP** | Import graph violation or failing civil tests → no 1B |
| **Authority** | Eng lead; owner if pin changes |
| **Complexity** | M |
| **Rollback** | Delete `lib/shift-work` |

---

### Phase 1B — Interval Engine, Stats, Overrides, Presets

| | |
|---|---|
| **Entry** | 1A acceptance green |
| **Scope** | Nominal/elapsed resolve; DST policy; half-open intervals; range clipping; overlap reject; assignment-date overrides; stats; releasable verified presets only |
| **Acceptance** | Architecture §6.10–§6.11 vectors (incl. A–F) + §6.2 DST clarifications + override overnight/48h tests green; no releasable unverified presets; Codex G1 |
| **Evidence** | Unit suite including DST fixtures with chosen TZ approach |
| **STOP** | Any normative vector fail → no UI phase consuming engine |
| **Authority** | Codex + eng |
| **Complexity** | L |

**TZ library:** choose during 1B with owner OK if dependency needed; none installed in 0C.1.

---

### Privacy gate (between 1B and real-data 2A)

| | |
|---|---|
| **Entry** | Before exposing UI to real personal schedules |
| **Scope** | Execute Architecture §12 checklist; network inspection with synthetic markers |
| **Acceptance** | Written evidence; replay/form capture controlled or scripts disabled on Shift Work routes as required |
| **STOP** | Gate fail → **no Phase 2A real-data UI**; synthetic/dev fixtures only until resolved |
| **Authority** | Owner for script-disable decisions |

---

### Phase 2A — Core Calendar UI

| | |
|---|---|
| **Entry** | 1B green + **G-privacy** for real data (or explicitly limited to synthetic-only mode until gate passes) |
| **Scope** | Month calendar shell; pattern/anchor/offset; stats; lookup; **English translation scaffold** + namespace registration for `shift-work/*`; stable `useClientT` namespaces; **do not** put unstable `t` in effect deps; **define** reusable share action-panel integration points (`lib/share` + panel slot; stub OK) |
| **Acceptance** | Tool usable; legend not color-only; lookup matches occupancy; i18n keys registered; loop regression tests added; share panel contract documented/stubbed |
| **Evidence** | Component/unit + early e2e smoke |
| **STOP** | Hydration errors / render loops / privacy gate incomplete for real data |
| **Complexity** | L |

---

### Phase 2B — Advanced Calendar UI

| | |
|---|---|
| **Entry** | 2A acceptance |
| **Scope** | Year view; custom cycle; advanced settings; overrides UI; a11y; responsive; confirm share action-panel placement in advanced chrome |
| **Acceptance** | Codex G2; keyboard paths; year usable on mid mobile |
| **STOP** | A11y/P0 state bugs |
| **Complexity** | L |

---

### Phase 3 — English Hub and Pattern Pages

| | |
|---|---|
| **Entry** | 2B; presets `releasable`; SEO INCLUDE list |
| **Scope** | Hub + approved EN landings; page registry; nav; sitemap entries |
| **Acceptance** | Unique copy; metadata; no thin Panama/Pitman duplicates; tool above fold |
| **STOP** | Unverified preset routes |
| **Complexity** | M–L |

---

### Phase 4 — Profession Tools

| | |
|---|---|
| **Entry** | Phase 3; verified profession presets |
| **Scope** | Firefighter, Nurse, FIFO |
| **STOP** | Thin profession skins |
| **Complexity** | M |

---

### Phase 5A — Persistence + JSON Backup/Restore

| | |
|---|---|
| **Entry** | 2B (can parallelize carefully after contracts) |
| **Scope** | Promise storage repo; load/save result enums; revision anti-loss; **JSON backup format** + import preview/confirm; SSR-safe |
| **Acceptance** | All Architecture §9 behaviors tested; never false save success; corrupt preserved; **§9.3.1 two-tab concurrent write test** + documented conflict strategy (no unproven CAS claims) |
| **STOP** | Data-loss scenarios failing; concurrent-tab acceptance unmet |
| **Complexity** | M |

---

### Phase 5B — PDF Spike + Print + ICS + CSV + Share text/PDF attribution

| | |
|---|---|
| **Entry** | 5A recommended; export model ready |
| **Scope** | Print CSS; **bounded pdf-lib spike** then implement direct PDF **with clickable source URL**; ICS (octet fold, UTC, assignment UID); CSV injection/Unicode; **implement** text/link sharing (Web Share + clipboard + optional messenger links) with preview for personal summaries |
| **Acceptance** | Spike checklist (Architecture §10.1); mandatory PDF download works; print works; ICS/CSV tests green; Architecture **§10.4 Phase 5B share acceptance** (cancel semantics, fallbacks, transient activation, live source URL, no Footer mount-only URL freeze, clickable PDF link) |
| **STOP** | Spike fail without owner alternative; personal schedules must not hit a PDF server; auto-share or URL-encoded schedules; cancel→clipboard/messenger/`share_completed` |
| **Complexity** | L |

---

### Phase 5C — Days Off Together

| | |
|---|---|
| **Entry** | Shared interval engine finalized (1B+); 5A optional |
| **Scope** | Comparison using **same** engine; reporting TZ; free days/weekends/streak; **comparison-result sharing** via share panel |
| **Acceptance** | Codex G3; occupancy-correct; go/no-go Extended in v1; share preview for comparison summaries |
| **STOP** | Divergent comparison algorithm or red tests → no SW-015 |
| **Complexity** | M–L |

---

### Phase 6 — Localization Completeness & International Architecture

| | |
|---|---|
| **Entry** | EN UI complete from 2A–5 |
| **Scope** | EN completeness audit; `Intl`; weekStart; **national-only hreflang/x-default helper adaptation design**; verify no fake EN URLs; `useClientT` loop regressions |
| **Note** | pt-BR / de publication remains separate Phase 9 expansion unless owner expands scope |
| **STOP** | Missing EN keys or incorrect alternate URLs in design |
| **Complexity** | M |

---

### Phase 7 — SEO, Analytics, Monetization

| | |
|---|---|
| **Entry** | 3–6; privacy controls from G-privacy still hold |
| **Scope** | Metadata/sitemap/hreflang; safe Metrika events incl. `share_*` / `result_copied` (no payload contents); `share_completed` = observable handoff only; referral only from permitted observable signals; ad slots; app promo flag |
| **STOP** | PII in network; ads covering calendar; fake Play URL; claiming delivery/receipt from `share_completed` |
| **Complexity** | M |

---

### Phase 8A — Final QA & Independent Audit

| | |
|---|---|
| **Entry** | 7 complete |
| **Scope** | Full suites; a11y; performance snapshot; SEO; privacy re-check; export; data-loss; site regression; production build |
| **Acceptance** | G4 Codex pass |
| **STOP** | Any P0 → no 8B |
| **Verify** | lint, tsc, i18n:validate, test, build, test:e2e |
| **Complexity** | L |

---

### Phase 8B — Release

| | |
|---|---|
| **Entry** | G4 + **G5** owner command |
| **Scope** | Commit → push → merge → deploy → prod verify |
| **STOP** | No owner command |
| **Rollback** | Per site ops |
| **Complexity** | M |

---

### Phase 9 — Post-Launch

Search Console; page cuts/adds; pt-BR; German; more professions; vacation optimizer; mobile transfer; pay tools; branded PNG share; shareable calculation configurations; wider site-wide calculator share rollout.

---

## 5. Testing Strategy (additions from 0C.1)

Include Architecture §6.9 vectors; assignment-date override overnight/48h; persistence load/save enums + backup import; ICS octet folding fixtures; CSV Unicode + leading-whitespace injection; comparison tie-break; `useClientT` unstable-`t` non-loop; privacy network marker absence (gate evidence).

Mobile 174 tests @ pin remain **mobile behavior** references — not automatic proof of web WorkInterval.

---

## 6. Owner Approval Checklist (G0)

- [x] Approve P1-1 duration/timezone contract (+ DST policy)  
- [x] Approve P1-2 after final independent closure (public `1900–2100` vs internal `1899–2101`, lookback=5, vectors A–F)  
- [x] Approve P1-3 assignment-date overrides  
- [x] Approve P1-4 persistence/JSON backup contracts  
- [x] Acknowledge P1-5 privacy gate before real-data UI  
- [x] Acknowledge mandatory direct PDF + pdf-lib spike plan  
- [x] Acknowledge mobile pin `b75d5cd…`  
- [x] Acknowledge proposed feature branch/worktree plan (authorize separately when starting)  
- [x] Targeted Codex final verdict: **APPROVE — P1-2 CLOSED — READY FOR G0 OWNER APPROVAL**  
- [x] Explicit permission to start Phase 1A  

### G0 approval record (execution)

| Field | Value |
|---|---|
| Status | **APPROVED by owner** |
| Date | 2026-11-27 |
| Codex | APPROVE — P1-2 CLOSED — READY FOR G0 OWNER APPROVAL |
| Feature branch | `feature/shift-work-tools` |
| Worktree | `D:\petProject\first-calc-shift-work` |
| Base SHA | `73ce02abf450de27af78592f00cac61cc687c656` (`origin/main`) |
| Authorized scope | Safe Git prep + Phase **1A only** |
| Not authorized | Commit, push, merge, deploy, Phase 1B+ |

---

## 7. Top Risks

| Item | Notes |
|---|---|
| DST library choice | Needed for 1B; not installed yet |
| Privacy webvisor | VERIFIED `webvisor: true` — gate mandatory |
| PDF spike failure | Owner alternative path |
| Panama/Pitman | Conditional only |
| Production SHA UNKNOWN | Do not assume live main deployed |
| Web cycle max 366 vs mobile 31 | Documented intentional web ceiling |

---

## Mandatory future tasks (recorded Phase 2B)

Recorded during Phase **2B** delivery; **not implemented in 2B**:

- **Phase 3:** Deep SEO, AEO, and GEO research
- **Phase 3:** Topical hub and useful search landing pages
- **Phase 7:** Safe analytics and monetization review
- **Phase 7/8:** Crawler accessibility and AI Search readiness audit

### Non-blocking UX backlog (post–2B acceptance)

Owner-accepted Phase **2B**; do **not** implement these in Checkpoint #3:

- Further reduce mobile space above the calendar.
- Remove developer-oriented wording from the custom editor.
- Improve natural English wording in date details and override actions.
- Use browser timezone as the initial default for new schedules, with explicit user override and deterministic fallback. Never overwrite an existing schedule timezone automatically.
- Improve visual differentiation of day, evening and night shifts.

### Phase 3 strategic priorities (research to be owner-provided)

Mandatory strategic focus for Phase **3** planning. Do **not** generate landing pages, translations, or SEO articles until the owner research package is supplied:

- International SEO
- Search intent and keyword research
- Competitive intelligence
- Topical authority
- AEO/GEO and AI Search visibility
- Original, reproducible domain-generated content
- Share-driven organic growth
- Country-specific localization
- Safe analytics and monetization review in Phase 7

---

## 8. Documentation Index

| Doc | Role |
|---|---|
| `SHIFT_WORK_PHASE0A_TECHNICAL_AUDIT.md` | Evidence baseline (do not rewrite) |
| `SHIFT_WORK_PHASE0C_PRODUCT_SPEC.md` | Product / MVP / UX / AC |
| `SHIFT_WORK_PHASE0C_ARCHITECTURE.md` | Contracts, §0 resolution matrix, ADRs |
| `SHIFT_WORK_PHASE0C_SEO_MAP.md` | Pages / overlap / locale alternates |
| `SHIFT_WORK_PHASE0C_IMPLEMENTATION_PLAN.md` | This plan |

### Continuity governance (Phase 3D.1 — does not replace this plan)

| Doc | Role |
|---|---|
| `docs/PROJECT_STRATEGY.md` | Site-wide strategic principles |
| `docs/shift-work/STRATEGY.md` | Shift Work strategy |
| `docs/shift-work/ROADMAP.md` | Progress view over Phase 0–9 (this plan stays normative for contracts) |
| `docs/shift-work/SEO_AEO_GEO.md` | SEO / AEO / GEO posture |
| `docs/shift-work/RESEARCH.md` | Research deposit index |
| `docs/shift-work/DECISIONS.md` | Approved decisions log |
| `docs/shift-work/STATUS.md` | Live phase / Git state |
| `docs/shift-work/BACKLOG.md` | Deferred / candidate work |
| `AGENTS.md` + `.cursor/rules/shift-work-governance.mdc` | Mandatory agent read/update rules |
