# Shift Work Tools — Decisions Log (Canonical)

**Status:** Phase 3D.1 governance  
**Rule:** Append-only for approved decisions. Supersessions must cite the prior ID and owner approval.  
**Conflicts with this log require owner approval before implementation.**

---

## How to record

| Field | Meaning |
|---|---|
| **ID** | `D-YYYYMMDD-##` |
| **Status** | Approved / Superseded / Deferred |
| **Authority** | Owner / Codex+eng / Eng (scoped) |

---

## Preserved decisions (Phase 0C → Checkpoint #3)

### D-20261127-01 — G0 contracts approved

- **Status:** Approved  
- **Authority:** Owner (2026-11-27)  
- **Summary:** P1-1…P1-4 approved; P1-5 privacy gate acknowledged; mobile pin `b75d5cdeb091d64eca396b158c62482d1fe91e5f`; direct PDF + pdf-lib spike acknowledged; feature branch/worktree plan acknowledged.  
- **Source:** `SHIFT_WORK_PHASE0C_IMPLEMENTATION_PLAN.md` §6  

### D-20261127-02 — Worktree isolation

- **Status:** Approved  
- **Authority:** Owner  
- **Summary:** Implement only in `D:\petProject\first-calc-shift-work` on `feature/shift-work-tools`. Do not modify original worktree `D:\petProject\first-calc` or mobile pin repository for this program.  
- **Source:** Owner phase briefs; Implementation Plan  

### D-20261127-03 — English-first; BR/DE later

- **Status:** Approved (historical) — **timing of pt-BR/de superseded by D-20261201-26**  
- **Authority:** Owner / Product Spec  
- **Summary:** English-first public release. Brazilian Portuguese and German were originally post-English expansions (Phase 9 unless owner expands).  
- **Supersession:** Owner Option B (D-20261201-26) moves **pt-BR and de only** into Phase 6 before first release. English-first and other markets’ deferral remain.  
- **Source:** `SHIFT_WORK_PHASE0C_PRODUCT_SPEC.md`  

### D-20261127-04 — Privacy First isolation

- **Status:** Approved  
- **Authority:** Owner + eng evidence  
- **Summary:** Dual-document privacy for personal schedules; G-privacy before real-data UI; evidence recorded. Personal schedule data must not appear in analytics/ads payloads.  
- **Source:** Architecture §12; `docs/shift-work/PRIVACY_RUNTIME_EVIDENCE.md`  

### D-20261127-05 — Share First without schedule URLs

- **Status:** Approved  
- **Authority:** Product Spec §9.1  
- **Summary:** Site-wide-capable share with source URL; preview before personal share; never encode personal schedules in URLs; no auto-share.  
- **Source:** Product Spec; Architecture share acceptance  

### D-20261127-06 — Verified presets only for releasable landings

- **Status:** Approved  
- **Authority:** Product / SEO Map / Architecture  
- **Summary:** Do not ship unverified named rotations (e.g. Panama/Pitman/DuPont) as releasable presets or thin duplicate landings. Conditional consolidation for Panama vs Pitman after full compare.  
- **Source:** SEO Map §2–§3; Implementation Plan risks  

### D-20261127-07 — Phase order 0–9 preserved

- **Status:** Approved  
- **Authority:** Implementation Plan  
- **Summary:** Dependency-aware phases 0A→9 with STOP gates. Do not silently reorder. Subphases (e.g. 3A–3E) may refine Phase 3 without skipping 4–9 prerequisites unless owner re-scopes.  

### D-20261127-08 — Cursor primary; Codex selective

- **Status:** **Superseded in detail by D-20261201-14** (original selective-Codex intent retained)  
- **Authority:** Implementation Plan §1 / §3  
- **Summary:** Cursor implements. Codex at checkpoints after 0C.2, 1B, 2B, 5C, 8A (and as owner requests for complex issues).  

### D-20261127-09 — No commit/push/merge/deploy without owner command

- **Status:** Approved  
- **Authority:** Owner  
- **Summary:** Agents leave changes uncommitted unless explicitly asked to commit; push/merge/deploy only on owner command (G5 for release).  

### D-20261128-01 — Checkpoint #3 accepts Phase 2B; UX backlog deferred

- **Status:** Approved  
- **Authority:** Owner (Checkpoint #3)  
- **Summary:** Phase 2B accepted at HEAD `4af072da2c8e3cee292305559235b6ccb05cf50e`. Non-blocking UX backlog recorded; not required for 2B acceptance.  
- **Source:** Implementation Plan “Non-blocking UX backlog”; [`BACKLOG.md`](./BACKLOG.md)  

### D-20261128-02 — Phase 3 research before landings

- **Status:** Approved  
- **Authority:** Owner / Implementation Plan  
- **Summary:** Do not generate landing pages, translations, or SEO articles until owner research package is supplied. Phase 3 strategic priorities listed in Implementation Plan.  
- **Source:** Implementation Plan “Phase 3 strategic priorities”  

### D-20261128-03 — Phase 3A–3D qualitative research complete (materials pending deposit)

- **Status:** **Superseded** by D-20261128-06 (artifacts deposited in 3D.2)  
- **Authority:** Owner (Phase 3D.1 brief)  
- **Summary:** Owner declared Phase 3A–3D complete during 3D.1; artifacts were missing at that audit. Deposit completed 2026-11-28 under `docs/shift-work/research/`.  

### D-20261128-04 — Strategic governance documents are SoT for continuity

- **Status:** Approved (pending owner review of 3D.1 docs)  
- **Authority:** Owner Phase 3D.1 brief  
- **Summary:** Canonical continuity set under `docs/PROJECT_STRATEGY.md` and `docs/shift-work/{STRATEGY,ROADMAP,SEO_AEO_GEO,RESEARCH,DECISIONS,STATUS,BACKLOG}.md`. Phase 0C markdown files remain normative technical/product contracts. Historical audits remain evidence-only.  

### D-20261128-05 — Mandatory Phase 7 analytics/monetization review

- **Status:** Approved  
- **Authority:** Owner / Implementation Plan  
- **Summary:** Safe analytics and monetization review is mandatory in Phase 7. Not optional growth work.  

### D-20261128-06 — Deep Research deposited; long-term direction accepted

- **Status:** Approved  
- **Authority:** Owner (Phase 3D.2)  
- **Summary:** Owner-accepted product positioning: **“Shift Work Tools — Plan your life around your shifts.”** Private, browser-first personal planning ecosystem (not SEO-pages-only). Research date **2026-11-28** deposited under `docs/shift-work/research/`. Quantitative volumes/traffic/backlinks remain unverified. Phase 3A–3D research marked complete with artifacts present.  
- **Source:** [`RESEARCH.md`](./RESEARCH.md); full MD/DOCX package  

### D-20261128-07 — No early B2B workforce-management expansion

- **Status:** Approved  
- **Authority:** Owner (Phase 3D.2)  
- **Summary:** Do not expand into early B2B workforce-management SaaS. Personal ecosystem only for the approved roadmap horizon.  

### D-20261128-08 — First SEO cluster = 18 candidates (not a quota)

- **Status:** Approved (as candidates)  
- **Authority:** Owner (Phase 3D.2)  
- **Summary:** Record 18 first-cluster candidate paths listed in [`SEO_AEO_GEO.md`](./SEO_AEO_GEO.md). Candidates require distinct intent + standalone value. Nested URL architecture needs Phase 0C confirmation before implementation. `compare-schedules` = standard verified pattern comparison, **not** personal Days Off Together. Preserve `/shift-work/research` as future original-research candidate.  

### D-20261128-09 — Governance: STATUS/ROADMAP cannot override contracts

- **Status:** Approved  
- **Authority:** Owner (Phase 3D.2)  
- **Summary:** STATUS and ROADMAP cannot silently override normative architecture, privacy, calculation, or safety contracts. Strategic deviations require explicit owner approval + DECISIONS entry. Research findings / hypotheses / opportunities / approved scope must remain distinguishable. Historical docs remain traceable. Unresolved questions stay open until explicitly resolved.  

### D-20261128-10 — Phase 3E/3F proposed subphases

- **Status:** Approved as plan; **3E.1 implemented for review**  
- **Authority:** Owner (Phase 3D.2) / eng (3E.1 foundation)  
- **Summary:** **3E.1** SEO Architecture foundation delivered uncommitted for review. **3E.2–3F** remain next. Privacy isolation and noindex preserved until approved release gate.  

### D-20261128-11 — Nested URL architecture approved

- **Status:** **Approved** (supersedes flat Phase 0C URL preference for new pages)  
- **Authority:** Owner (3E.1 finalization)  
- **Summary:** Canonical nested topical URLs: `/shift-work`, `/shift-work/calendar`, `/shift-work/schedules/[pattern]`, `/shift-work/tools/…`, methodology, etc. Preserve live hub and calendar. English unprefixed. Phase 0C flat paths retained on `phase0cFlatRoute` for history/redirects only.  

### D-20261128-12 — Annual lifecycle approved

- **Status:** **Approved**  
- **Authority:** Owner (3E.1 finalization)  
- **Summary:** Evergreen `/calendar` permanent; independently useful year URLs allowed; keep historical years while useful; new years need explicit approval; no mass year URL explosion; no artificial lastmod; no year-only canonical collapse.  

### D-20261128-13 — Privacy root for all Shift Work routes until Phase 7

- **Status:** **Approved**  
- **Authority:** Owner (3E.1 finalization)  
- **Summary:** Keep all Shift Work routes under the privacy-isolated root. Do not move SEO landings into `(tracked)`. Privacy isolation and search indexability are independent concerns.  

### D-20261128-14 — Calendar release-controlled indexability

- **Status:** **Approved**  
- **Authority:** Owner (3E.1 finalization)  
- **Summary:** `/shift-work/calendar` is a primary organic-search landing candidate. Remove permanent `never` indexability. Hub and calendar both use release-controlled indexability. Layout no longer permanently forces noindex. All pages stay noindex + sitemap-excluded until the approved release gate.  

### D-20261128-15 — Am I Working standalone deferred

- **Status:** **Approved**  
- **Authority:** Owner (3E.1 finalization)  
- **Summary:** Keep integrated date lookup in the calendar. Defer standalone `/tools/am-i-working` until distinct value/intent are established. Preserve candidate in BACKLOG.  

### D-20261128-16 — Post-release crawler posture

- **Status:** **Approved intent**; production robots **unchanged**  
- **Authority:** Owner (3E.1 finalization)  
- **Summary:** After release gate, allow legitimate search crawlers (Googlebot, Bingbot, OAI-SearchBot, PerplexityBot). **Proposed** opt-out from GPTBot and Google-Extended (training). Site-wide robots implications require a separate explicit apply step. No IndexNow / no production robots edits in 3E.1.  

---

### D-20261128-17 — Phase 3E.2A priority cluster implemented (review)

- **Status:** **Superseded / completed** by D-20261128-18  
- **Authority:** Owner brief Phase 3E.2A  
- **Summary:** Eight EN pages shipped under privacy root with SSR content, shared calendar component, example schedule statistics, noindex, no sitemap membership, no unverified presets.  

### D-20261128-18 — Phase 3E.2A.1 content/UX polish + Checkpoint #6

- **Status:** **Approved / implemented**  
- **Authority:** Owner brief Phase 3E.2A.1  
- **Summary:** Visual direction of 3E.2A accepted with targeted corrections: remove public development/SEO jargon; correct multi-day off-position terminology (assignment start ≠ free day); hub product hierarchy; pattern key facts; Calendar 2027 setup guide + shared-example comparison; mobile whitespace polish; viewport screenshots. Domain engine unchanged. Privacy/noindex/sitemap exclusion preserved.  

### D-20261128-19 — Multi-day cycle off-position terminology

- **Status:** **Approved**  
- **Authority:** Owner brief Phase 3E.2A.1  
- **Summary:** Public copy must distinguish assignment start, cycle position without a new assignment, calendar date occupied by work, fully free calendar date, and continuous elapsed rest. Do not state that cycle off positions are fully free civil days when long duties can occupy following dates.  

---

### D-20261129-01 — Phase 3E.2B verified pattern cluster + compare

- **Status:** **Accepted / implemented**  
- **Authority:** Owner brief Phase 3E.2B  
- **Summary:** Promote remaining first-cluster verified pattern candidates to `implemented` (not release-approved): 2/3/5/7/14/21/28-on-off and 24-72 under nested `/shift-work/schedules/…`, plus `/shift-work/compare-schedules` as a static shared-example comparison of verified patterns. Compare remains distinct from personal Days Off Together (Phase 5C). Privacy root, noindex, sitemap exclusion preserved.  

### D-20261129-02 — Phase 3E.3 Internal SEO Quality Gate accepted

- **Status:** **Accepted**  
- **Authority:** Owner acceptance of Phase 3E.3 internal quality gate report  
- **Summary:** Internal SEO quality gate for the 17 implemented Shift Work routes is accepted. Indexability, robots, sitemap, IndexNow, and deploy posture remain unchanged (all noindex / sitemap-excluded). Next phase is **3F** Final SEO acceptance as an independent audit. P3 residual UX/a11y items remain in BACKLOG.  

### D-20261130-01 — Failed calculations must not silently degrade

- **Status:** **Approved**  
- **Authority:** Owner Phase 3F.1 brief  
- **Summary:** General product quality principle: a failed calculation must never silently produce a plausible but incorrect result, substitute an unintended reporting range, or present stale results as current. Applies to Shift Work projections, reporting statistics, and date lookup (and future calculators by extension).  

### D-20261130-02 — Phase 3F NO-GO; 3F.1 remediation; Phase 4 blocked

- **Status:** **Superseded** by D-20261130-05  
- **Authority:** Owner Phase 3F / 3F.1 briefs  
- **Summary:** Independent Codex audit at HEAD `6f076c8…` is recorded as NO-GO. Phase 3F.1 remediates P1 projection/reporting errors, SSR translation keys, invalid Article dateModified from contentRevision, rest terminology, and a11y assertion quality. Phase 4 remained blocked until targeted independent recheck and owner acceptance. No indexing flip.  

### D-20261130-03 — contentRevision ≠ schema.org dateModified

- **Status:** **Approved**  
- **Authority:** Eng (scoped) under 3F.1  
- **Summary:** `contentRevision` remains an internal governance marker and must never be emitted as Article `dateModified`. Optional `contentModifiedAt` may supply a trustworthy ISO 8601 date; otherwise omit `dateModified`. Do not invent build-time freshness.  

### D-20261130-04 — Continuous elapsed rest vs nominal civil spacing

- **Status:** **Approved**  
- **Authority:** Eng (scoped) under 3F.1; aligns with D-20261128-19  
- **Summary:** Public copy must distinguish continuous elapsed rest (resolved interval instants) from nominal civil spacing (scheduled wall-clock / civil-time separation named by patterns such as 24/48, 48/96, 24/72). Do not claim these are always identical across DST.  

### D-20261130-05 — Phase 3F.2 GO; Phase 3 complete; Phase 4 ready

- **Status:** **Approved**  
- **Authority:** Owner (Checkpoint #8)  
- **Summary:** Phase 3F.1 remediation is accepted. Phase 3F.2 independent Codex recheck returned **GO**; blocking P1 is closed. Phase 3 (English hub & pattern SEO through 3F) is **complete**. Phase 4 is **ready for implementation** but must not start without a separate owner brief. Indexing, merge, and deploy remain unchanged. Mandatory pre-release ARIA grid / arrow-key work and the ISO datetime validation defect remain open quality debt (BACKLOG).  

### D-20261130-06 — Phase 4A professional requirements accepted for Firefighter implementation

- **Status:** **Approved** (via owner Phase 4B brief authorizing implementation against 4A)  
- **Authority:** Owner  
- **Summary:** Phase 4A requirements/source verification is the contract for profession tools. Firefighter proceeds first; Nurse/FIFO remain later subphases. Panama/Pitman/DuPont/Kelly stay blocked.  

### D-20261130-07 — Firefighter crew labels are planning conventions

- **Status:** **Approved** (clarified 2026-12-01; corrected 4B.1)  
- **Authority:** Eng (scoped) under Phase 4B / 4A; owner acceptance + 4B.1  
- **Summary:** Crew letters are planning conventions. Continuous-coverage maps (civil-day `cycleOffset`): **24/48 → A/B/C = 0/1/2**; **48/96 → A/B/C = 0/2/4** (not 0/1/2 — consecutive offsets leave half-open duty gaps); **24/72 → A/B/C/D = 0/1/2/3**. Arithmetic: `positiveModulo(dayDiff + cycleOffset, cycleLength)`.  

### D-20261130-08 — Firefighter all-crew month matrix accepted as compare-crews UX

- **Status:** **Approved** (clarified 2026-12-01; polished 4B.1)  
- **Authority:** Eng (scoped) under Phase 4B  
- **Summary:** Optional all-crew rotation view is a **collapsed-by-default** month matrix below the primary calendar/stats. Distinguishes duty **start** vs **carry** labels; civil-date co-occupancy at handovers must not be read as simultaneous duty.  

### D-20261201-01 — Continuous crew coverage verified on half-open intervals

- **Status:** **Approved**  
- **Authority:** Eng (scoped) under Phase 4B.1; owner-accepted Checkpoint #9  
- **Summary:** Multi-crew continuity is verified with half-open `WorkInterval` sweeps (gaps/overlaps), not civil-date occupancy alone. Guaranteed for UTC/fixed-offset examples; DST zones may surface gaps when duties hit nonexistent local times — document limitation, do not silently change the engine.  

### D-20261201-02 — Checkpoint #9: Phase 4A / 4B / 4B.1 owner acceptance

- **Status:** **Approved**  
- **Authority:** Owner (Checkpoint #9)  
- **Summary:** Owner accepted Phase 4A professional requirements, Firefighter hub/calendar (4B), and rotation/UX polish (4B.1), including continuous nominal crew offsets **24/48 → 0/1/2**, **48/96 → 0/2/4**, **24/72 → 0/1/2/3**. DST continuity limitations remain documented (D-20261201-01). Non-blocking shared UX debt recorded in BACKLOG. Pre-release ARIA grid / arrow-key a11y and ISO datetime validation debt remain open. Indexing, merge, and deploy unchanged. Phase 4C requires a separate owner brief.  

### D-20261201-03 — Nurse templates ship as custom drafts (O-5)

- **Status:** **Approved** (Phase 4C implementation)  
- **Authority:** Eng (scoped) under Phase 4A O-5; Phase 4C owner brief  
- **Summary:** Nurse 8h/12h day·evening·night packs ship as `CustomCycleDraft` planning templates (`sourceTemplateId`), **not** as releasable catalog presets. Promote to catalog only after further verification + owner approval. NHS/UHB sources provide caution language only — never Working Time / payroll / staffing compliance.  

### D-20261201-04 — Phase 4C Nurse tools ready for owner review

- **Status:** **Accepted** via Checkpoint #10 (implementation retained)  
- **Authority:** Owner Phase 4C brief; owner acceptance Checkpoint #10  
- **Summary:** Nurse hub + calendar implemented under privacy/noindex with seven verified template drafts, overnight semantics, reciprocal links, and quality gates recorded in `PHASE_4C_NURSE_IMPLEMENTATION.md`.  

### D-20261201-05 — Phase 4C.1 settings summary + discard confirmation

- **Status:** **Accepted** via Checkpoint #10  
- **Authority:** Owner Phase 4C.1 brief; owner acceptance Checkpoint #10  
- **Summary:** Stale “More settings” summaries for custom/nurse drafts were **display-only** (domain intervals remained draft-backed). Effective summaries now derive from the active cycle. Template/spacing switches require confirmation when customized drafts or overrides would be discarded; untouched planning templates switch without a dialog; cancel preserves schedule, overrides, and results. This discard-prevention pattern is a shared requirement for Phase 5 persistence.  

### D-20261201-06 — Checkpoint #10: Phase 4C / 4C.1 owner acceptance

- **Status:** **Approved**  
- **Authority:** Owner (Checkpoint #10)  
- **Summary:** Owner accepted Nurse profession hub/calendar (4C) and UX/settings/discard-confirmation polish (4C.1), including seven editable planning template packs, draft-backed summaries, D/E/N indicators, and safe schedule-replace confirmation. Shared D/E/N visual reuse, mobile UX backlog, Phase 5 discard-prevention, pre-release ARIA grid / arrow-key a11y, ISO datetime validation debt, privacy/calculation contracts, and Phase 4E independent audit remain open/required. Phase 4D is **ready, not started**. Indexing, merge, and deploy unchanged.  

### D-20261201-07 — FIFO O-3: configurable hours per on-site day (default 12h)

- **Status:** **Approved** (Phase 4D implementation)  
- **Authority:** Eng (scoped) under Phase 4A O-3; Phase 4D owner brief proposed decision  
- **Summary:** Each on-site FIFO roster day is modeled as one configurable working interval (default **12 hours** at **08:00**), never as 24-hour continuous work merely because the person is rostered on-site. Occupancy follows existing half-open intervals; overnight carry appears only when start/duration cross midnight.  

### D-20261201-08 — FIFO O-4: 8/6 and 14/7 as editable templates only

- **Status:** **Approved** (Phase 4D implementation)  
- **Authority:** Eng (scoped) under Phase 4A O-4; Phase 4D owner brief proposed decision  
- **Summary:** **8/6** and **14/7** ship as `CustomCycleDraft` planning templates (`fifo-8-6`, `fifo-14-7`) with `catalogMirrored: false`. They do **not** expand the releasable preset catalog. Even-time **7/7–28/28** remain both templates and catalog mirrors.  

### D-20261201-09 — Phase 4D FIFO tools ready for owner review

- **Status:** **Accepted** via Checkpoint #11 (implementation retained)  
- **Authority:** Owner Phase 4D brief; owner acceptance Checkpoint #11  
- **Summary:** FIFO hub + calendar implemented under privacy/noindex with six roster templates, site/home vocabulary, configurable on-site hours, reciprocal long-swing links, discard confirmation reuse, and quality gates. Travel days, award compliance, payroll, and fatigue remain out of scope.  

### D-20261201-10 — Checkpoint #11: Phase 4D owner acceptance

- **Status:** **Approved**  
- **Authority:** Owner (Checkpoint #11)  
- **Summary:** Owner accepted FIFO profession hub/calendar (4D), including six editable roster templates (7/7, 14/14, 21/21, 28/28, 8/6, 14/7), O-3/O-4 resolutions, S/H roster vs occupancy distinction, year-default calendar, discard confirmation, professional sources/SSR examples, and reciprocal links. Phase 4E is **ready, not started**. Mandatory 4E remediations before independent Codex audit: (1) correct misleading disabled Advanced start/duration values for active custom drafts across professional tools; (2) dedicated overnight carry-in regression for the first FIFO Home roster date. Additional UX backlog recorded in BACKLOG. Pre-release ARIA grid / arrow-key a11y, ISO datetime validation, privacy, calculation, and data-loss prevention requirements remain. Indexing, merge, and deploy unchanged.  

### D-20261201-11 — Phase 4E.1 internal quality gate complete; Codex ready

- **Status:** **Superseded for program status by D-20261201-12 / D-20261201-13** (4E.1 evidence retained)  
- **Authority:** Owner Phase 4E.1 brief; evidence in `PHASE_4E1_INTERNAL_QUALITY_GATE.md`  
- **Summary:** Internal gate closed mandatory remediations: draft-backed Advanced start/duration; FIFO first-Home overnight carry-in regression; ISO 8601 clock validation rejecting impossible times; month calendar ARIA grid structure with arrow-key navigation (scoped — not a full WCAG claim). Calculation, discard-prevention, SEO/privacy smoke, and profession e2e suites passed. Dense 320px two-column year layout deferred. Indexing/merge/deploy unchanged. Independent Codex audit must not be skipped.  

### D-20261201-12 — Phase 4E.2 independent audit NO-GO for Phase 5

- **Status:** **Approved record** (audit verdict; not a product design decision)  
- **Authority:** Independent Codex audit; evidence in `PHASE_4E2_INDEPENDENT_AUDIT.md` and `qa-artifacts/phase-4e2-independent-audit/`  
- **Summary:** Audited fingerprint `40c33857…`; committed HEAD `e1f0ab2c…`. Verdict **NO-GO for Phase 5**. Findings: P1 editor Apply silent override discard; P2 PageDown double navigation/lost focus; P2 confirmation dialog focus lifecycle; P2 firefighter crew matrix ambiguity vs overrides; P3 ISO timezone offset validation. Phase 4 completion not granted.  

### D-20261201-13 — Phase 4E.3 remediation; crew matrix is reference-only; Apply data-loss contract

- **Status:** **Approved** (eng scoped under owner 4E.3 brief)  
- **Authority:** Owner Phase 4E.3 brief; evidence in `PHASE_4E3_AUDIT_REMEDIATION.md`  
- **Summary:** All five 4E.2 findings remediated. Editor Apply uses semantic draft equality (`areCycleDraftsEquivalent`) for non-destructive no-ops; destructive Apply with overrides requires shared confirmation; validation precedes mutation. Firefighter all-crew matrix is explicitly a **standard base crew rotation reference** and excludes personal overrides/custom shift times. ISO offsets range-checked. Shared data-loss prevention contract recorded for Phase 5. Ready for **targeted Codex recheck** only — Phase 4 not complete; no Phase 5.  

### D-20261201-14 — Owner-directed Codex usage policy (Cursor default)

- **Status:** **Approved**  
- **Authority:** Owner (Phase 4E.5 documentation update); aligns with Implementation Plan selective-Codex intent and ForestMusic DevTools practice  
- **Summary:**
  - **Cursor** is the default implementation and verification agent.
  - **Git checkpoints do not automatically require Codex.**
  - Routine fixes and minor regressions are verified by **Cursor**.
  - **Codex** is reserved for major phase audits and genuinely difficult technical problems.
  - Additional independent audits outside the agreed plan require **owner approval**.
  - Avoid repeating previously completed audits without material changes.
  - Example: Phase 4E.4 residual F2 keyboard boundary fix (4E.5) is Cursor-verified; no extra Codex audit.

### D-20261201-15 — Phase 4E.4 recheck + Phase 4E.5 F2 keyboard boundary closure

- **Status:** **Approved** (eng scoped under owner 4E.5 brief)  
- **Authority:** Owner Phase 4E.4/4E.5 briefs; evidence in `PHASE_4E4_INDEPENDENT_RECHECK.md`, `PHASE_4E5_KEYBOARD_BOUNDARY_FIX.md`  
- **Summary:** Independent 4E.4 recheck confirmed F1/F3/F4/F5 fixed; no P0/P1 remain; F2 residual was month-start arrow trapping without leading padding. Phase 4E.5 switches arrow navigation to civil ±1/±7 with public-bound respect. Final F2 verification by Cursor. Ready for final owner acceptance and Checkpoint #12 — Phase 4 not self-completed; no Phase 5.

### D-20261201-16 — Checkpoint #12: Phase 4 COMPLETE; Phase 5A ready not started

- **Status:** **Approved**  
- **Authority:** Owner (Checkpoint #12)  
- **Summary:** Owner accepted Phase 4 professional tools quality gate and audit remediation (4E.1–4E.5). All five independent-audit findings resolved. Historical NO-GO verdicts remain on record. Final F2 residual was Cursor-verified under D-20261201-14 (no extra Codex audit). Phase 4 is **COMPLETE** at `aa132aa8a3942131e91f65e88a8b6f45b1c6afae`. Phase **5A is READY, NOT STARTED**. Indexing, merge, and deploy remain unchanged; all 23 Shift Work pages stay privacy-isolated, noindex, and sitemap-excluded until a release gate.

### D-20261201-17 — Phase 5A persistence conflict strategy and local-first retention

- **Status:** **Approved** (eng implementation under owner Phase 5A brief)  
- **Authority:** Owner Phase 5A brief; Architecture §9 / §9.3.1; Product Spec FR-PERSIST  
- **Summary:** Phase 5A ships an async `ShiftWorkStorage` repository with a localStorage adapter, versioned envelope `first-calc.shift-work.v1.workspace`, and a distinct public backup format (`formatId: first-calc.shift-work.backup`). Cross-tab concurrent writes use **fail-closed revision conflict + user-visible banner** (`CONFLICT_STRATEGY = fail_closed_banner`). localStorage does **not** provide atomic CAS — no such guarantee is claimed. Shared workspace across Generic/Firefighter/Nurse/FIFO; landing defaults seed only when storage is missing. Corrupt/unsupported raw payloads are preserved. Backup restore is validate → preview → confirm replace (no merge). Personal data stays browser-local (no cookies/backend/auth/cloud). Evidence: `PHASE_5A_PERSISTENCE_IMPLEMENTATION.md`.

### D-20261201-18 — Checkpoint #13: Phase 5A accepted; Phase 5B UX constraints recorded

- **Status:** **Approved**  
- **Authority:** Owner (Checkpoint #13 / Phase 5A acceptance)  
- **Summary:** Owner accepted Phase 5A technical and visual delivery. Public copy no longer claims schedule saving is unavailable; PDF / ICS / CSV remain marked unavailable until Phase 5B. Restore previews use human-readable pattern labels. Phase **5A COMPLETE**; Phase **5B READY, NOT STARTED**. Phase 5B must keep mobile controls compact, consider a collapsible saved-schedule panel, organize export/Share without excessive vertical space, and preserve clear save/conflict/error status. Persistence, privacy isolation, noindex/sitemap exclusion, and data-loss prevention contracts remain mandatory. No merge, deploy, or indexing in this checkpoint.

### D-20261201-19 — Phase 5B pdf-lib + Noto Sans; local exports; Share First preserved

- **Status:** **Approved** (eng implementation under owner Phase 5B brief)  
- **Authority:** Owner Phase 5B brief; Architecture §10; Product Spec FR-EXPORT / FR-SHARE; D-20261201-18 UX constraints  
- **Summary:** Phase 5B ships client-side PDF (`pdf-lib` + `@pdf-lib/fontkit`, self-hosted Noto Sans OFL), browser print, ICS (UTC/exclusive DTEND/octet fold/stable UIDs), CSV (BOM + formula-injection protection), and result-share preview/confirm with Web Share + copy fallback. Spike **GO** (`PHASE_5B_PDF_SPIKE.md`). Source URLs are public tool canonicals only — no personal schedule parameters. Cancelled shares do not copy or report success. Compact export controls + collapsible saved-schedule panel satisfy Checkpoint #13 UX notes. PDF/UA not claimed. Evidence: `PHASE_5B_EXPORT_IMPLEMENTATION.md`.

### D-20261201-20 — Checkpoint #14: Phase 5B accepted with export polish

- **Status:** **Approved**  
- **Authority:** Owner (Phase 5B export polish + Git Checkpoint #14)  
- **Summary:** Owner accepted Phase 5B export functionality after reviewing PDF/ICS/CSV/screenshots. Polish before commit: remove production Unicode probe text; clarify elapsed hours as actual instant duration with DST (not wall-clock); improve monthly PDF layout/hierarchy with website-aligned W/F/C colors; prefer one-page (max two) annual overview with human-readable month names; add public canonical `URL` on ICS events; consolidate downloads into an expandable Export panel while keeping public-link Share vs personal result-share distinct and save status visible. Phase **5B COMPLETE**; Phase **5C READY, NOT STARTED**. No merge, deploy, indexing, or Phase 5C implementation in this checkpoint.

### D-20261201-21 — Phase 5C Days Off Together; session-only comparison storage

- **Status:** **Approved** (eng implementation under owner Phase 5C brief)  
- **Authority:** Owner Phase 5C brief; Architecture §11; Product Spec FR-CMP; Phase 3E.1 nested `/shift-work/tools/…`  
- **Summary:** Phase 5C ships personal two-schedule comparison at `/shift-work/tools/days-off-together` using the shared interval engine, explicit reporting TZ, common free / weekends / longest stretch (earliest tie-break), four calendar states, saved-schedule copy import without mutating the Phase 5A workspace, and comparison result sharing with preview. Static `compare-schedules` remains distinct. **Storage:** Phase 5A does not define comparison persistence — comparison slots are session-only; durable comparison storage requires a future owner decision (do not invent a second incompatible schema). All 24 implemented pages stay privacy/noindex/sitemap-excluded. Evidence: `PHASE_5C_COMPARISON_IMPLEMENTATION.md`.

### D-20261201-22 — Checkpoint #15: Phase 5C polish accepted; Phase 5 ready for independent audit

- **Status:** **Approved**  
- **Authority:** Owner (Phase 5C Final Polish + Git Checkpoint #15)  
- **Summary:** Owner visual review completed. Polish before commit: illustrative default 2/2 vs 3/3 anchored 2027-01-01 (offset 0, 08:00, 12h, UTC) with engine-derived SSR example stats; collapse advanced schedule settings while keeping pattern and first cycle date accessible; clearer labels (Common free days, Both working, Full weekends together, Longest shared break); accessible common-free date list; simplified user-facing wording without changing calculation semantics. Phase **5C COMPLETE**; Phase **5 ready for its planned independent audit**. No Codex audit in this checkpoint. No Phase 6, merge, deploy, or indexing.

### D-20261201-23 — Phase 5D independent audit NO-GO for Phase 5 acceptance

- **Status:** **Approved** (historical verdict preserved)  
- **Authority:** Independent Phase 5 audit @ `814980ff…` / fingerprint `d526922f…`  
- **Summary:** Verdict **NO-GO**. P1 backup semantic validation gap (malformed overrides coerced / unknown shift refs accepted at parse); P1 comparison custom editing ineffective against custom drafts (FR-CMP-01); P2 late async load overwrote early edits; P2 ICS UIDs collided on transient `ui_N` builder ids. Evidence under `2026-12-01-evidence`. Privacy/noindex for 24 pages held. Remediation required in Phase 5E before acceptance.

### D-20261201-24 — Phase 5E remediation complete; ready for owner acceptance

- **Status:** **Superseded for program status by D-20261201-25** (5E evidence retained)  
- **Authority:** Owner Phase 5E brief; D-20261201-23  
- **Summary:** All four 5D findings remediated in one pass: effective-schedule override validation on backup/workspace parse; Days Off Together custom-cycle/override editing workflow (session-only); pre-hydration edit lock; persisted schedule identity for ICS UIDs (pre-fix ICS not migrated). Strengthened 5A/comparison regressions + 5E browser coverage. Evidence: `PHASE_5E_AUDIT_REMEDIATION.md`.

### D-20261201-25 — Checkpoint #16: Phase 5 COMPLETE; Phase 6 ready not started

- **Status:** **Approved** (program status superseded by Phase 6 progress; checkpoint evidence retained)  
- **Authority:** Owner (Phase 5E acceptance + Git Checkpoint #16)  
- **Summary:** Owner accepted Phase 5E based on consolidated status and existing verification (unit 411; Playwright 5A–5E 21; tsc/lint/i18n/build). All four Phase 5D findings resolved; independent comparison schedule and override editing completed (session-only). Historical 5D **NO-GO** verdict preserved. Final remediation verification by Cursor + owner acceptance — **does not claim a new independent Codex GO**. Phase **5 COMPLETE** at Checkpoint #16. Phase **6 READY, NOT STARTED**. Accepted limitations preserved (durable comparison storage open; no comparison PDF/ICS/CSV; pre-5E ICS UIDs not migrated; privacy/noindex on all 24 pages until release gate). No Phase 6 implementation, merge, deploy, or indexing in this checkpoint.

### D-20261201-26 — Option B: pt-BR and de in Phase 6 before first release

- **Status:** **Approved**  
- **Authority:** Owner Phase 6B brief (Option B)  
- **Summary:** Expand Phase 6 to include Brazilian Portuguese and German localization **before** the first production release. Approved sequence: 6A (complete) → 6B architecture → 6C EN/AU → 6D pt-BR → 6E de → 6F quality gate → Phase 7 → Phase 8 → Phase 9. First-release targets: preserve all 24 EN pages; approximately 15–20 genuinely localized pages each for pt-BR and de (estimates, not quotas). French, Spanish (Shift Work), Polish, Italian and other Shift Work locales remain deferred. Australian adaptation remains within English unless a future evidence-based decision justifies a separate locale.  
- **Supersedes:** D-20261127-03 **only** for the timing of pt-BR/de (no longer deferred to Phase 9). English-first launch and the remainder of D-20261127-03 remain in force. Historical D-20261127-03 text is preserved.  
- **Source:** Owner Phase 6B brief; Phase 6A plan owner review  

### D-20261201-27 — Phase 6B localization architecture complete

- **Status:** **Approved** (owner acceptance granted before Checkpoint #17)  
- **Authority:** Owner Phase 6B brief  
- **Summary:** Phase 6B delivers reusable routing/locale split (`siteLocales` vs `shiftWorkMarketLocales`), registry partial coverage gates, national-only hreflang/x-default helpers, Intl formatting, week-start preference fields, export copy interfaces, dictionary completeness contracts, and tests with pt-BR/de fixtures. No mass translation; market pages remain unavailable until 6D/6E; privacy/noindex preserved on all 24 EN pages.  
- **Source:** `PHASE_6B_LOCALIZATION_ARCHITECTURE.md`

### D-20261201-28 — Checkpoint #17: Phase 6A/6B architecture committed

- **Status:** **Approved**  
- **Authority:** Owner Checkpoint #17 brief  
- **Summary:** Commit and push accepted Phase 6A planning + Phase 6B international localization architecture on `feature/shift-work-tools`. Preserves D-20261201-26 Option B. Excludes generated QA artifacts. Phase **6C** (EN completeness + AU FIFO) follows without merging, deploying, or indexing.  
- **Source:** Owner Checkpoint #17 + Phase 6C brief  
- **Recorded SHA:** `2ceab923cb048432b5108ccc50ca95bf0ee26d9d` (local = remote)

### D-20261201-29 — Phase 6C English completeness + Australian FIFO adaptation

- **Status:** **Accepted** (Checkpoint #18)  
- **Authority:** Owner Checkpoint #17 + Phase 6C brief  
- **Summary:** Completes English UI/SEO dictionary gaps, wires week-start preference (display-only), enriches eight EN pages with Australian FIFO roster terminology and engine-derived 2027 examples, preserves all 24 EN URLs/functionality/privacy/noindex, leaves 8/6 and 14/7 as editable templates only.  
- **Source:** `PHASE_6C_EN_AU_LOCALIZATION.md`  
- **Recorded SHA:** `f5bc15cc3030346f32cd1967739fccea4240fe45` (Checkpoint #18; local = remote)

### D-20261201-30 — Phase 6D Brazilian Portuguese localization

- **Status:** **Accepted** (Checkpoint #19)  
- **Authority:** Owner Checkpoint #18 + Phase 6D brief; D-20261201-26 Option B  
- **Summary:** Publishes **17** genuinely localized pt-BR Shift Work pages under `/pt-BR/` with justified slugs, complete UI/SEO/chrome dictionaries, reciprocal EN↔pt-BR hreflang, `America/Sao_Paulo` public examples, Monday week-start default for new prefs, privacy/noindex preserved. Excludes FIFO/long-swing cluster. Does **not** silently unblock BR national presets (12×36, 6×1, BR 5×2 pack). German remains 404 until 6E.  
- **Source:** `PHASE_6D_PT_BR_LOCALIZATION.md`  
- **Open owner gate:** dedicated validation approval required before any 12×36 / 6×1 / BR-national 5×2 releasable preset pages (Phase 6F).  
- **Recorded SHA:** `a23e7e4e39cb51aee9351312a1feb3c65f6a672f` (Checkpoint #19; local = remote)

### D-20261201-31 — Phase 6E German localization

- **Status:** **Accepted** (Checkpoint #20)  
- **Authority:** Owner Checkpoint #19 + Phase 6E brief; D-20261201-26 Option B  
- **Summary:** Publishes **18** genuinely localized German Shift Work pages under `/de/` with justified slugs (Schichtkalender, Schichtpläne, Pflege, Feuerwehr, Gemeinsame freie Tage), complete UI/SEO/chrome dictionaries, reciprocal EN↔pt-BR↔de hreflang where equivalents exist, `Europe/Berlin` public examples, Monday week-start default for new prefs, privacy/noindex preserved. Includes 48/96; excludes FIFO/long-swing/24-72. Does **not** publish Kontischicht or claim ArbZG/Tarifvertrag compliance. BR national presets remain blocked for Phase 6F.  
- **Source:** `PHASE_6E_DE_LOCALIZATION.md`  
- **Open owner gate:** Phase 6F review of Kontischicht / BR 12×36 / 6×1 / BR 5×2 pack before any national preset pages.  
- **Recorded SHA:** `6a4523014f912dd4fb8ef790da624c519e0bfba7` (Checkpoint #20; local = remote)

### D-20261201-32 — Phase 6F international localization quality gate (pending acceptance)

- **Status:** **Conditionally accepted** — closed by Phase 6F.1 for final Phase 6 acceptance  
- **Authority:** Owner Checkpoint #20 + Phase 6F brief; D-20261201-26 Option B  
- **Summary:** Consolidated gate across **59** page×locale combinations (EN 24 + pt-BR 17 + de 18). Material fixes: locale-aware Firefighter/Nurse hub CTAs; localized Home breadcrumb (Início/Start). Re-verified SEO/hreflang/404/calculator isolation, cross-language week-start, localized PDF URLs, privacy probes, mobile overflow. National recommendations recorded without unblocking: BR 12×36 **DEFER**, BR 6×1 **DEFER**, BR 5×2 national pack **REJECT**, Kontischicht **DEFER**. Privacy/noindex preserved.  
- **Source:** `PHASE_6F_LOCALIZATION_QUALITY_GATE.md`; `PHASE_6F_NATIONAL_PATTERN_PROPOSALS.md`  
- **Open owner gates:** superseded in detail by D-20261201-33 for final acceptance.  

### D-20261201-33 — Phase 6F.1 final localization closure

- **Status:** **Accepted** (Checkpoint #21)  
- **Authority:** Owner Phase 6F.1 brief; conditional acceptance of Phase 6F  
- **Summary:** Completes intermediate pt-BR/de breadcrumb localization via SEO dictionary resolver shared by visible crumbs and BreadcrumbList JSON-LD; preserves URLs/registry ids. Documents full-suite NY year performance smoke failure (~2816 ms) vs isolated pass (~780 ms) as **machine-load sensitivity** — threshold **not** weakened. Clarifies national DEFER blockers for BR 12×36 / 6×1 (missing frozen contracts; engine likely config-only after semantics); confirms international `5-on-2-off` + pt-BR “escala 5x2” adequate without duplicate national pack; preserves Kontischicht **DEFER**. No presets unblocked.  
- **Source:** `PHASE_6F_LOCALIZATION_QUALITY_GATE.md` §11.1; `PHASE_6F_NATIONAL_PATTERN_PROPOSALS.md`  

### D-20261201-34 — Checkpoint #21: Phase 6 COMPLETE

- **Status:** **Accepted**  
- **Authority:** Owner Checkpoint #21 + Phase 7A brief  
- **Summary:** Closes Phase 6 localization (Option B) at **59** page×locale combinations (EN 24 + pt-BR 17 + de 18). Preserves national recommendations: BR 12×36 **DEFER** (Phase 9 candidate), BR 6×1 **DEFER** (Phase 9 candidate), BR 5×2 national pack **REJECT**, DE Kontischicht **DEFER**. Preserves historical validation requirements and the documented full-suite performance smoke limitation (not claimed entirely green). Phase **7A** architecture/planning follows; no analytics/ads activation, merge, deploy, or indexing in this checkpoint.  
- **Source:** Checkpoint #21 commit `feat(shift-work): complete international localization quality gate`  
- **Recorded SHA:** `b4b90a8fd8b416deea31affd71ad1846a46a907f` (Checkpoint #21; local = remote)  

### D-20261201-35 — Phase 7A monetization architecture

- **Status:** **Findings accepted**; monetization posture **superseded in part by D-20261202-02** (documents remain; not committed)  
- **Authority:** Owner Checkpoint #21 + Phase 7A brief; D-20261128-05  
- **Summary:** Inventories confirmed tracked Metrika (Webvisor on) + Yandex Autoplacement vs privacy dual-root isolation; documents same-origin localStorage residual risk; compared YAN vs future AdSense; consent notes without legal advice; app promo without unverified store links. The recommendation to keep vendor ads permanently off interactive tools is **not** the current owner direction.  
- **Source:** `PHASE_7A_MONETIZATION_ARCHITECTURE.md`; `PHASE_7A_PRIVACY_THREAT_MODEL.md`; `PHASE_7A_ANALYTICS_EVENT_CONTRACT.md`  

### D-20261202-01 — Freemium direction: Product First → Market First → SaaS Later

- **Status:** **Approved** (documentation only; no implementation)  
- **Authority:** Owner strategic update 2026-12-02  
- **Summary:** First Calc evolves toward an international freemium ecosystem of calculators, planners, and personal productivity tools. Near term: high-quality free product, international launch, organic growth, advertising, verified app promotion, learning from demand. Long term (after public release, separate approval): free ad-supported access, paid ad-free access with advanced functionality, possible platform-wide subscription, unified account, cloud sync, web and mobile integration. **No SaaS before the initial public release.** No prices, tiers, payment providers, or premium boundaries yet. Existing free functionality is preserved. Engines stay independent of auth and billing; local-first stays; storage adapters and versioned contracts should remain replaceable; advertising policy must later be able to support ad-free subscribers. Avoid speculative SaaS infrastructure.  
- **Source:** `docs/FREEMIUM_STRATEGY.md`  
- **Preserved exclusions:** no early B2B workforce management; privacy contracts still forbid sending schedule content to ads or analytics.  

### D-20261202-02 — Phase 7 revision: advertising on tools is a hypothesis, not a ban

- **Status:** **Approved as planning direction** (no activation, no commit)  
- **Authority:** Owner strategic update 2026-12-02; supersedes the *permanent* tool-ad exclusion in Phase 7A.1 Stage 1  
- **Summary:** Owner does not approve permanently excluding interactive tools from advertising. Preferred path: keep Yandex Autoplacement where technically and legally appropriate; investigate safe ads on interactive calculator pages; disable collection of user-entered calculation content for advertising where the provider supports it; disable Webvisor on sensitive tools; keep local calculation and storage; apply consent; update privacy disclosures to match actual behavior. Owner has submitted a Yandex Advertising Network support request on disableGrab, Autoplacement, input fields, and localStorage. **Safe Autoplacement on tools is a working hypothesis, not a verified fact.** Do not activate Shift Work advertising until provider capabilities and privacy requirements are verified. Controlled advertising blocks remain the fallback. Same-origin script access to localStorage remains a residual risk. **Do not start cross-origin migration now.** Analytics: prefer existing Metrika with privacy restrictions and allowlisted product events; build a custom first-party backend only if Metrika cannot meet the privacy bar. No session replay on sensitive tools. No personal schedule data in analytics events.  
- **Historical record retained:** 7A.1 options A–D and the Stage 1 A+D recommendation stay in `PHASE_7A1_MONETIZATION_DECISION.md` as the prior recommendation, explicitly marked superseded where they conflict with this decision.  
- **Still open:** Yandex support reply; consent scope; privacy-policy rewrite; verified store URLs.  

### D-20261202-03 — Checkpoint #22: freemium strategy and Phase 7 architecture accepted

- **Status:** **Accepted**  
- **Authority:** Owner Checkpoint #22 brief  
- **Summary:** Commits the accepted freemium strategy (D-20261202-01), Phase 7 revision (D-20261202-02), `docs/FREEMIUM_STRATEGY.md`, and Phase 7A / 7A.1 architecture documents. Preserves historical decisions, explicit supersession, the open Yandex support questions, and the same-origin storage risk. No SaaS implementation before the initial public release. Phase 7B follows; no advertising or Shift Work analytics activation in this checkpoint.  
- **Source:** this commit  
- **Recorded SHA:** `970f40cc7f40034a7a08d016b43620fe2563d282` (local = remote at Checkpoint #22)  

### D-20261202-04 — Phase 7B privacy-aware Metrika accepted

- **Status:** **Accepted** (collection remains disabled; not production-activated)  
- **Authority:** Owner Checkpoint #23 brief  
- **Summary:** Accepts the shared collection policy, restricted Metrika init profile for counter 48325316, and typed allowlisted product events. Shift Work collection stays **off**, so sensitive routes still do not load Metrika. Tracked pages are unchanged. No separate counter was created. No custom backend. Restricted flags are not claimed to be complete same-origin isolation.  
- **Preserved limitations:** automated vendor tests use mocks; account-level automatic goals and form collection remain unresolved; same-origin localStorage exposure remains open; Yandex advertising support response pending.  
- **Source:** `PHASE_7B_PRIVACY_AWARE_METRIKA.md`  
- **Recorded SHA:** `f377620f026a64ee3c9abe8d76add4c536417787` (Checkpoint #23)  

### D-20261202-05 — Checkpoint #23: privacy-aware Metrika and product events

- **Status:** **Accepted**  
- **Authority:** Owner Checkpoint #23 brief  
- **Summary:** Commits accepted Phase 7B implementation and documentation. Temporary Phase 7 execution order while Yandex support is pending: **7B → 7D → 7C → 7E**. Phase numbering and scope preserved. No advertising activation. No Shift Work Metrika activation. Phase 7D follows without implementing 7C.  
- **Source:** Checkpoint #23 commit  
- **Recorded SHA:** `f377620f026a64ee3c9abe8d76add4c536417787` (local = remote at Checkpoint #23)  

### D-20261202-06 — Phase 7D app ecosystem accepted

- **Status:** **Accepted**  
- **Authority:** Owner Checkpoint #24 brief  
- **Summary:** Accepts reusable app registry and `AppPromoCard`. RuStore listing for `com.calculatorplatform.shiftcalendar` remains verified. International EN / pt-BR / de RuStore promotion is **temporarily disabled**; eligibility prepared for future Russian-language pages. Google Play remains disabled until a public listing is verified. Analytics wiring preserved while collection stays off. Infrastructure is not removed.  
- **Source:** `PHASE_7D_APP_ECOSYSTEM.md`  

### D-20261202-07 — First Calc Mobile Web (PWA / TWA) post-release direction

- **Status:** **Approved strategic direction** (research only; not implementation)  
- **Authority:** Owner Checkpoint #24 brief  
- **Summary:** Approves PWA/TWA as a post-release Phase 9 research and feasibility workstream named First Calc Mobile Web. Evaluate installable PWA, Android/iOS install UX, offline suitable calculators, service-worker/cache strategy, Google Play Trusted Web Activity, RuStore feasibility, store policy, advertising compatibility, future account/subscription/sync, and a universal First Calc calculators/tools web app. Specialized React Native apps remain independent products. **Must not delay** the initial public release. No PWA/TWA/service-worker implementation is authorized now. Distinguish approved direction from unverified technical/commercial hypotheses.  
- **Source:** `docs/FREEMIUM_STRATEGY.md`; `docs/PROJECT_STRATEGY.md`; `docs/ROADMAP.md`  

### D-20261202-08 — Checkpoint #24: app promotion infrastructure + mobile web strategy

- **Status:** **Accepted**  
- **Authority:** Owner Checkpoint #24 brief  
- **Summary:** Commits accepted Phase 7D infrastructure (with international RuStore promotion disabled) and PWA/TWA strategic documentation. Phase 7C.1 advertising readiness follows without activation.  
- **Source:** Checkpoint #24 commit  
- **Recorded SHA:** `1a2ea0fe1717bb27a86fe0339c83e8a38cf0acfb` (local = remote at Checkpoint #24)  

### D-20261202-09 — Phase 7C.1 advertising readiness accepted

- **Status:** **Accepted** (Shift Work advertising remains disabled; not production-activated)  
- **Authority:** Owner Checkpoint #25 brief  
- **Summary:** Accepts the shared collection policy extension with `SHIFT_WORK_ADVERTISING_ENABLED = false` and prepared `controlled-manual-blocks` mode. Consent/provider/legal distinctions, English privacy-policy updates matching current runtime, and the Yandex activation checklist are preserved. No Shift Work ads or Metrika activation. Autoplacement-on-tools remains a hypothesis. Same-origin localStorage residual risk remains open.  
- **Source:** `PHASE_7C1_ADVERTISING_READINESS.md`  
- **Recorded SHA:** `6c4d38906f96f6acff4191b1ceac15549c95693d` (Checkpoint #25)  

### D-20261202-10 — Checkpoint #25: advertising controls and privacy disclosures

- **Status:** **Accepted**  
- **Authority:** Owner Checkpoint #25 brief  
- **Summary:** Commits accepted Phase 7C.1 implementation and documentation. Preserves all documented limitations and pending activation requirements. Phase 7E audit readiness follows without new functionality, activation, CMP, SaaS, or PWA implementation.  
- **Source:** Checkpoint #25 commit  
- **Recorded SHA:** `6c4d38906f96f6acff4191b1ceac15549c95693d` (local = remote at Checkpoint #25)  

### D-20261202-11 — Global prior opt-in Consent Manager (no geolocation)

- **Status:** **Approved** (historical; **basic analytics partially superseded by proposed D-20261204-01** when Option B is production-activated)  
- **Authority:** Owner Phase 7E.1–7E.2 brief  
- **Summary:** Implement a minimal site-wide first-party Consent Manager with the **same prior opt-in rules in every country**. No geolocation or regional detection. Optional analytics and advertising are separate categories, denied by default. Timely public release is prioritized over regional advertising revenue optimization. Regional/certified CMP optimization (including future AdSense requirements) is deferred. Shift Work analytics/advertising activation flags remain false and cannot be overridden by user consent. Scenario B remains the preferred proposed interim release posture; Scenario A stays blocked pending provider confirmation and separate owner approval. Codex Phase 7E checkpoint was not invoked for this remediation cycle; readiness-package historical conclusions are preserved.  
- **Source:** `docs/PHASE_7E1_CONSENT_ARCHITECTURE.md`; `docs/PHASE_7E2_CONSENT_IMPLEMENTATION.md`; `docs/shift-work/PHASE_7E_INDEPENDENT_AUDIT.md`  
- **Note:** Advertising prior opt-in from this decision remains in force. Basic analytics prior opt-in remains the runtime fallback until Option B is explicitly activated.  

### D-20261202-12 — Phase 7E.3 final consent gate + Checkpoint #26

- **Status:** **Accepted** (implementation verified; public release not authorized)  
- **Authority:** Owner Phase 7E.3 brief  
- **Summary:** Accepts Cursor remediation verification of the global Consent Manager, analytics event remediations, and EN/de/pt-BR privacy disclosures. Scenario B is prepared for Phase 8 review but still requires explicit owner approval before public release. Scenario A remains blocked. Historical Phase 7E readiness / NO-GO posture is preserved separately from the Cursor verification record.  
- **Source:** `PHASE_7E3_CONSENT_QUALITY_GATE.md`  
- **Recorded SHA:** `8cc8fabdc0cc035b6c7c1b7bc2c2cd402b375dab` (Checkpoint #26)  

### D-20261203-01 — Phase 8D.3 SEO launch / indexing activation (Scenario B)

- **Status:** **Approved**  
- **Authority:** Owner Phase 8D.3 brief — GO FOR INDEXING — SCENARIO B  
- **Summary:** Flip all 24 shipped Shift Work pages (`implemented` → `release-approved`) so EN 24 + pt-BR 17 + de 18 = **59** combinations become indexable and sitemap-eligible. Keep candidates (`SW-TOOL-AM-I-WORKING`, `SW-RESEARCH-HUB`) excluded. Preserve Scenario B: Shift Work analytics/advertising remain disabled; consent/privacy architecture unchanged. Do not change GPTBot/Google-Extended training crawler policy. Do not fire IndexNow until implementation + ownership verification + separate owner GO. Sitemap submission to Google/Yandex/Bing is the discovery path; do not claim pages are indexed merely because they are indexable or submitted.  
- **Source:** `PHASE_8D3_SEO_LAUNCH.md`; owner GO 2026-12-03  
- **Supersedes open question:** timing of first indexability flip (now decided: full 59 shipped combinations)

### D-20261204-01 — Option B sitewide minimal Metrika (basic analytics only)

- **Status:** **Approved and PRODUCTION ACTIVE**  
- **Authority:** Owner Phase 9A.1 brief — Option B; Phase 9A.2 activation GO  
- **Summary:** Restore **basic** Yandex Metrika (counter 48325316) across the entire public website, including all 59 Shift Work pages, with initialization **independent of prior analytics consent** when Option B is enabled. Use a documented minimal init profile (Webvisor/clickmap/trackLinks/ecommerce off; path-only application hits). Respect explicit analytics refusals and persist opt-out. Keep a configurable fallback to D-20261202-11 prior opt-in when Option B is off. Production hostname allowlist only. **Advertising consent requirements and Shift Work advertising flags are unchanged** (`SHIFT_WORK_ADVERTISING_ENABLED` remains false). Activated in production via build-time `NEXT_PUBLIC_SITEWIDE_MINIMAL_ANALYTICS=1` on SHA `ac6e04b38ee64131bddb3a700c8da9842bed90e7` (deploy run `47338172194`). Does **not** claim universal GDPR/ePrivacy/LGPD compliance; Restricted mode ≠ legal compliance; IP masking remains unconfirmed.  
- **Supersedes (basic analytics only, while Option B is on):** prior-opt-in requirement for Metrika in D-20261202-11  
- **Does not supersede:** advertising prior opt-in; Scenario B advertising posture; training-crawler policy  
- **Source:** `PHASE_9A1_SITEWIDE_MINIMAL_ANALYTICS.md`; `PHASE_9A2_SITEWIDE_MINIMAL_ANALYTICS_ACTIVATION.md`; owner Option B decision 2026-12-04  

### D-20261207-20 — Post-W5 Shift Work schema localization and methodology sources

- **Status:** Approved for implementation; merge/deploy remain owner-gated  
- **Authority:** Owner Post-W5 Targeted SEO Remediation brief  
- **Summary:** Localize Shift Work WebApplication `name`/`description` from the existing locale SEO dictionaries and emit `inLanguage`. Publish methodology references already required by the Architecture/export contracts: IANA Time Zone Database, ECMA-402/`Intl.DateTimeFormat`, ISO 8601, and RFC 5545. Do not invent ratings, credentials, or additional bibliographic claims. Preserve all 59 Shift Work sitemap variants, privacy isolation, and Shift Work advertising off.  
- **Source:** Owner Post-W5 SEO remediation brief 2026-12-07; `docs/audits/2026-12-07-POST-W5-SEO-REVIEW.md`

---

## Open questions (not decisions)

1. Final Panama/Pitman/DuPont/Continental releasability after full preset compare?  
2. ~~Exact timing of the first indexability flip (which pages in first indexed release)?~~ **Resolved by D-20261203-01** (all 59 shipped combinations).  
3. When to apply site-wide GPTBot / Google-Extended opt-out in `robots.txt` / CDN?  
4. When standalone Am I Working gains enough distinct intent to ship?  
5. 2028 year page creation timing (after 2027 utility window)?  
7. Whether Yandex can disable input/localStorage capture (`disableGrab` or equivalent) for Autoplacement on calculator pages? **Open — support request submitted; not verified.**  
8. Whether Metrika allowlisted goals can be used without a custom analytics backend? **Narrowed by Phase 9A.1** — prefer dashboard automatic goals **off**; allowlisted product events remain optional under Option B.  
9. When to re-enable RuStore promotion on international pages vs wait for Google Play / Russian web locale?  
10. PWA/TWA technical and commercial feasibility after Phase 8 — research only until a Phase 9 brief authorizes work.  
11. Legal applicability of consent-independent Yandex Metrika (Option B) for EU/EEA, UK, Switzerland, Brazil, and Russia? **Open residual — production activated per owner Option B; Restricted mode ≠ compliance; regional mandatory-consent gaps may still require prior opt-in locally.**  
12. Metrika dashboard Restricted mode + automatic goals/forms off: **Owner-configured ON/OFF as listed in Phase 9A.2 report.** IP masking: **still unconfirmed.** Domain-restriction save: confirm with owner if unverified.

Record answers here when decided.
