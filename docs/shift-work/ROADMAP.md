# Shift Work Tools — Roadmap (Canonical Progress View)

**Status:** PHASE 8 COMPLETE — SHIFT WORK TOOLS PUBLIC SEO LAUNCH VERIFIED — READY FOR PHASE 9  

Post-W5 targeted SEO remediation is implemented on `feature/post-w5-seo-remediation` and awaits owner review. Phase order is unchanged.  



**Normative phase contracts:** `SHIFT_WORK_PHASE0C_IMPLEMENTATION_PLAN.md` (do not silently reorder)  
**Live status:** [`STATUS.md`](./STATUS.md)  
**Deferred / candidates:** [`BACKLOG.md`](./BACKLOG.md)  
**Phase 4A spec:** [`PHASE_4A_PROFESSIONAL_REQUIREMENTS.md`](./PHASE_4A_PROFESSIONAL_REQUIREMENTS.md)  
**Phase 4B report:** [`PHASE_4B_FIREFIGHTER_IMPLEMENTATION.md`](./PHASE_4B_FIREFIGHTER_IMPLEMENTATION.md)  
**Phase 4B.1 report:** [`PHASE_4B1_ROTATION_UX.md`](./PHASE_4B1_ROTATION_UX.md)  
**Phase 4C report:** [`PHASE_4C_NURSE_IMPLEMENTATION.md`](./PHASE_4C_NURSE_IMPLEMENTATION.md)  
**Phase 4C.1 report:** [`PHASE_4C1_NURSE_UX.md`](./PHASE_4C1_NURSE_UX.md)  
**Phase 5A report:** [`PHASE_5A_PERSISTENCE_IMPLEMENTATION.md`](./PHASE_5A_PERSISTENCE_IMPLEMENTATION.md)  
**Phase 5B spike:** [`PHASE_5B_PDF_SPIKE.md`](./PHASE_5B_PDF_SPIKE.md)  
**Phase 5B report:** [`PHASE_5B_EXPORT_IMPLEMENTATION.md`](./PHASE_5B_EXPORT_IMPLEMENTATION.md)  
**Phase 5C report:** [`PHASE_5C_COMPARISON_IMPLEMENTATION.md`](./PHASE_5C_COMPARISON_IMPLEMENTATION.md)  
**Phase 5D audit:** [`PHASE_5D_INDEPENDENT_AUDIT.md`](./PHASE_5D_INDEPENDENT_AUDIT.md)  
**Phase 5E remediation:** [`PHASE_5E_AUDIT_REMEDIATION.md`](./PHASE_5E_AUDIT_REMEDIATION.md)

---

## How to use this file

- Tracks **approved phase order** and **progress**.  
- Detailed entry/acceptance/STOP rules remain in the Phase 0C Implementation Plan.  
- Owner session briefs may subdivide a phase (e.g. 3A–3F) without reordering parent Phase 3–9.  
- Distinguishes **approved scope** vs **candidate opportunities** vs **research proposals**.  
- **Cannot** silently override Architecture, privacy, calculation, or safety contracts.

---

## Phase 0–9 (approved order)

| Phase | Name | Status | Notes |
|---|---|---|---|
| **0A** | Technical Audit | **COMPLETE** | `SHIFT_WORK_PHASE0A_TECHNICAL_AUDIT.md` |
| **0B** | Market / SEO Research (qualitative) | **COMPLETE** | Superseded in depth by 2026-11-28 Deep Research deposit |
| **0C / 0C.1 / 0C.2** | Spec & review closure | **COMPLETE** | G0 owner-approved 2026-11-27 |
| **1A** | Domain port & foundations | **COMPLETE** | Civil dates, modulo, types; pin `b75d5cd…` |
| **Privacy gate** | Architecture §12 before real-data UI | **COMPLETE** | Evidence: `PRIVACY_RUNTIME_EVIDENCE.md` |
| **1B** | Interval engine, stats, overrides, presets | **COMPLETE** | |
| **2A** | Core calendar UI | **COMPLETE** | |
| **2B** | Advanced calendar UI | **COMPLETE** | Checkpoint #3 `4af072da…` |
| **3** | English hub & pattern pages | **COMPLETE** | Through 3F.2 GO; Checkpoint #8 |
| **4** | Profession tools | **COMPLETE** | Checkpoints #9–#12; 4E audit findings F1–F5 closed |
| **5A** | Persistence + JSON backup/restore | **COMPLETE** | Checkpoint #13; see `PHASE_5A_PERSISTENCE_IMPLEMENTATION.md` |
| **5B** | PDF spike + print + ICS + CSV + share text | **COMPLETE** | Checkpoint #14; see `PHASE_5B_EXPORT_IMPLEMENTATION.md` |
| **5C** | Days Off Together | **COMPLETE** | Checkpoint #15; see `PHASE_5C_COMPARISON_IMPLEMENTATION.md` |
| **5D** | Independent Phase 5 audit | **COMPLETE — NO-GO** (historical) | See `PHASE_5D_INDEPENDENT_AUDIT.md` |
| **5E** | Audit remediation | **COMPLETE** | Checkpoint #16; see `PHASE_5E_AUDIT_REMEDIATION.md` |
| **5** | Persistence + export + comparison (parent) | **COMPLETE** | Checkpoints #13–#16; 5D NO-GO → 5E fix |
| **6** | Localization (parent; Option B) | **COMPLETE** | Checkpoint #21; EN 24 + pt-BR 17 + de 18 = 59 combinations |
| **7** | SEO, analytics, monetization, app promotion | **COMPLETE (implementation)** | 7A–7D + 7C.1 + 7E.1–7E.3 done (D-20261202-11/12). Shift Work vendors still off. Monetization activation deferred. No SaaS. |
| **8A** | Final QA & release readiness | **COMPLETE (Cursor)** | See `PHASE_8_RELEASE_READINESS.md` + checklist. Independent Codex audit still owner-invoked. |
| **8B** | Initial public release | **COMPLETE (Scenario B)** | Public product live; indexing activated in 8D.3; SW analytics/ads remain off. |
| **8C** | Independent release audit | **COMPLETE — NO-GO (deploy)** | Historical: `PHASE_8C_INDEPENDENT_AUDIT.md`. Product/privacy PASS; deploy ops NO-GO. |
| **8C.1** | Final release blocker remediation | **COMPLETE / ACCEPTED** | Controlled SHA deploy + rollback + DE/pt-BR crumbs; Checkpoint #28. |
| **Checkpoint #28** | Final RC freeze (8C.1) | **COMPLETE** | Final RC `ce74a4f564678b45d84e34fa8700da994f136773`; manual SHA deploy; merge does not auto-deploy. |
| **8D.1** | Controlled release integration | **COMPLETE** | PR #8 → `21e69d5…`; deploy SHA with green CI `66bff5d…`. |
| **8D.2** | Controlled production deployment | **COMPLETE** | Deployed `5053c78…` via run `47066787950`; 59/59 smoke; Scenario B live. See `PHASE_8D2_PRODUCTION_DEPLOYMENT.md`. |
| **8D.3** | SEO launch / indexing activation | **COMPLETE** | Deployed `acb4af3…`; 59/59 indexable; sitemap 59; IndexNow **202** on `6524870…`; Scenario B vendors still off. See `PHASE_8D3_SEO_LAUNCH.md` / `PHASE_8D3_SEARCH_DISCOVERY.md`. |
| **8** | Public SEO launch (parent) | **COMPLETE** | Scenario B public SEO launch verified. Ready for Phase 9. |
| **9A.1** | Sitewide minimal analytics (Option B) | **COMPLETE (impl)** | Code + docs; activation executed in 9A.2. See `PHASE_9A1_SITEWIDE_MINIMAL_ANALYTICS.md`. |
| **9A.2** | Production activation + closeout | **COMPLETE** | Deployed `ac6e04b…` via run `47338172194`; Option B ON; ads unchanged. See `PHASE_9A2_SITEWIDE_MINIMAL_ANALYTICS_ACTIVATION.md`. |
| **9** | Organic growth, market validation, product expansion | **IN PROGRESS** | 9A analytics complete; markets/vacation/pay/crawlers/ads still owner-gated. **No early B2B.** |

---

## Phase 3 subdivision

| Subphase | Intent | Status |
|---|---|---|
| **3A–3D** | Qualitative research (SEO, AEO/GEO, competitive, topical) | **COMPLETE** — package deposited 2026-11-28 |
| **3D.1** | Strategic governance & project continuity | **COMPLETE** (accepted with 3D.2 completion requirements) |
| **3D.2** | Research deposit + Git Checkpoint #4 | **COMPLETE** |
| **3E.1** | SEO Architecture | **FINALIZED** — nested URLs + release-controlled indexing approved; Checkpoint #5 |
| **3E.2A** | Priority English Content Cluster (8 pages) | **COMPLETE** |
| **3E.2A.1** | Content + UX polish (jargon, terminology, hub, 2027, key facts) | **COMPLETE** — Checkpoint #6 |
| **3E.2B** | Remaining verified patterns + compare-schedules | **COMPLETE** |
| **3E.2** | English Content Cluster (parent) | **COMPLETE** |
| **3E.3** | Internal SEO Quality Gate | **ACCEPTED** — Checkpoint #7; see `PHASE_3E3_INTERNAL_SEO_QUALITY_GATE.md` |
| **3F** | Final SEO acceptance gate | **NO-GO** then remediated — see `PHASE_3F_INDEPENDENT_AUDIT.md` |
| **3F.1** | Independent audit remediation | **ACCEPTED** — see `PHASE_3F1_AUDIT_REMEDIATION.md` |
| **3F.2** | Targeted independent recheck | **GO** — P1 closed; see `PHASE_3F2_INDEPENDENT_RECHECK.md` |
| **Checkpoint #8** | Phase 3 close | **COMPLETE** — Phase 4 ready (not started) |

### Phase 4 subdivision (owner-authorized; does not reorder Phase 0–9)

| Subphase | Intent | Status |
|---|---|---|
| **4A** | Professional requirements + source verification (Firefighter / Nurse / FIFO) | **ACCEPTED** — Checkpoint #9 |
| **4B** | Firefighter tools (hub, calendar tool, crew UX) | **ACCEPTED** — Checkpoint #9 |
| **4B.1** | Rotation correctness (48/96 0/2/4) + UX polish | **ACCEPTED** — Checkpoint #9 |
| **Checkpoint #9** | Firefighter professional tools commit/push | **COMPLETE** when local HEAD = remote HEAD |
| **4C** | Nurse tools (hub, calendar tool, 8h/12h templates) | **ACCEPTED** — Checkpoint #10 |
| **4C.1** | Nurse settings summary fix, config UX, discard confirm | **ACCEPTED** — Checkpoint #10 |
| **Checkpoint #10** | Nurse professional tools commit/push | **COMPLETE** when local HEAD = remote HEAD |
| **4D** | FIFO tools (hub, calendar tool; optional verified presets) | **ACCEPTED** — Checkpoint #11 |
| **Checkpoint #11** | FIFO professional tools commit/push | **COMPLETE** when local HEAD = remote HEAD |
| **4E.1** | Internal professional quality gate (mandatory remediations + audits) | **COMPLETE** |
| **4E.2** | Independent Codex profession quality audit | **COMPLETE — NO-GO for Phase 5** (`PHASE_4E2_INDEPENDENT_AUDIT.md`) |
| **4E.3** | Independent audit remediation | **COMPLETE** |
| **4E.4** | Independent targeted recheck | **COMPLETE** — F1/F3/F4/F5 fixed; F2 residual; no P0/P1 (`PHASE_4E4_INDEPENDENT_RECHECK.md`) |
| **4E.5** | Final F2 keyboard boundary fix (Cursor-verified) | **COMPLETE** |
| **4E** | Profession quality audit parent | **COMPLETE** |
| **Checkpoint #12** | Phase 4 completion commit/push | **COMPLETE** — `aa132aa8a3942131e91f65e88a8b6f45b1c6afae` |
| **Checkpoint #13** | Phase 5A acceptance commit/push | **COMPLETE** — feat `a8a599087bd7efc0bbfb6b75b7ab806b1d8648e0`; docs SHA `7314ce42214abeee009e7fdc2ac4d0e354d477c7` |
| **Checkpoint #14** | Phase 5B export polish commit/push | **COMPLETE** — feat `8d473582cbb519480c1c3e6312c79fce9f87e0c1`; docs SHA `05797dc…` |
| **Checkpoint #15** | Phase 5C comparison polish commit/push | **COMPLETE** — feat `7341df2d8ba1ead49d42e9d97993a59112e9e83c` |
| **5D audit** | Independent Phase 5 quality audit | **COMPLETE — NO-GO** — fingerprint `d526922f…` @ `814980ff…` |
| **5E remediation** | Fix F1–F4 + FR-CMP-01 comparison editing | **COMPLETE** |
| **Checkpoint #16** | Phase 5 completion commit/push | **COMPLETE** — fix `6c977083d644c03e3d27d3120650e72bb8ed7b13` |

**Phase 4E.1 closed remediations:** Advanced draft-backed start/duration; FIFO Home overnight carry-in test; ISO datetime clock validation; ARIA grid + arrow-key navigation (scoped).

**Phase 4E.2 NO-GO findings (historical verdict preserved):** closed in 4E.3; 4E.4 confirmed F1/F3/F4/F5; 4E.5 closed residual F2 month-start arrow navigation (Cursor verification per D-20261201-14). Accepted audit closure: independent NO-GO → remediation → targeted recheck → Cursor residual F2 → Checkpoint #12.

**Phase 5 COMPLETE — GIT CHECKPOINT #16 COMPLETE.** Phase 5D historical NO-GO preserved; all four findings resolved in 5E.

### Phase 6 subdivision (owner Option B — D-20261201-26)

| Subphase | Intent | Status |
|---|---|---|
| **6A** | International localization planning | **COMPLETE** — `PHASE_6A_LOCALIZATION_PLAN.md` |
| **6B** | International localization architecture | **COMPLETE** (owner accepted) — `PHASE_6B_LOCALIZATION_ARCHITECTURE.md` |
| **Checkpoint #17** | Commit/push Phase 6A/6B architecture | **COMPLETE** — `2ceab923cb048432b5108ccc50ca95bf0ee26d9d` |
| **6C** | English completeness + Australian FIFO adaptation | **COMPLETE** (owner accepted) — `PHASE_6C_EN_AU_LOCALIZATION.md` |
| **Checkpoint #18** | Commit/push Phase 6C | **COMPLETE** — `f5bc15cc3030346f32cd1967739fccea4240fe45` (local = remote) |
| **6D** | Brazilian Portuguese localization (~15–20 pages) | **COMPLETE** (owner accepted) — `PHASE_6D_PT_BR_LOCALIZATION.md` (17 pages) |
| **Checkpoint #19** | Commit/push Phase 6D | **COMPLETE** — `a23e7e4e39cb51aee9351312a1feb3c65f6a672f` (local = remote) |
| **6E** | German localization (~15–20 pages) | **COMPLETE** (owner accepted) — `PHASE_6E_DE_LOCALIZATION.md` (18 pages) |
| **Checkpoint #20** | Commit/push Phase 6E | **COMPLETE** — `6a4523014f912dd4fb8ef790da624c519e0bfba7` (local = remote) |
| **6F** | Consolidated localization quality gate | **COMPLETE** — `PHASE_6F_LOCALIZATION_QUALITY_GATE.md` |
| **6F.1** | Final localization closure | **COMPLETE** |
| **Checkpoint #21** | Commit/push Phase 6F/6F.1; close Phase 6 | **COMPLETE** — `b4b90a8fd8b416deea31affd71ad1846a46a907f` (local = remote) |

**Phase 6 national outcomes (preserved for Phase 9):** BR 12×36 **DEFER**; BR 6×1 **DEFER**; BR 5×2 national pack **REJECT**; DE Kontischicht **DEFER**. Full-suite perf smoke load-sensitivity documented — not claimed entirely green.

### Phase 7 subdivision (revised 2026-12-02 — D-20261202-02)

Historical 7A/7A.1 option analysis remains on record. The **current** direction supersedes the recommendation to keep interactive tools permanently free of third-party ads.

| Subphase | Intent | Status |
|---|---|---|
| **Checkpoint #22** | Freemium strategy + Phase 7 architecture docs | **COMPLETE** — `970f40cc7f40034a7a08d016b43620fe2563d282` |
| **7B** | Privacy-aware Yandex Metrika (disabled) | **COMPLETE / ACCEPTED** — `PHASE_7B_PRIVACY_AWARE_METRIKA.md` |
| **Checkpoint #23** | Commit Phase 7B | **COMPLETE** — `f377620f026a64ee3c9abe8d76add4c536417787` |
| **7D** | App promotion | **COMPLETE / ACCEPTED** — infrastructure preserved; RuStore off EN/pt-BR/de; Google Play off — `PHASE_7D_APP_ECOSYSTEM.md` |
| **Checkpoint #24** | Commit Phase 7D + PWA/TWA strategy docs | **COMPLETE** — `1a2ea0fe1717bb27a86fe0339c83e8a38cf0acfb` |
| **7C.1** | Advertising readiness | **COMPLETE / ACCEPTED** — `PHASE_7C1_ADVERTISING_READINESS.md` (not activated) |
| **Checkpoint #25** | Commit Phase 7C.1 | **COMPLETE** — `6c4d38906f96f6acff4191b1ceac15549c95693d` |
| **7C** | Advertising activation | NOT STARTED — blocked on Yandex support + owner GO |
| **7E** | Privacy/security quality gate | **AUDIT READY** — `PHASE_7E_AUDIT_READINESS.md` (no new functionality; Codex not invoked) |

Temporary execution order while Yandex advertising support is pending: **7B → 7D → 7C → 7E**. No cross-origin storage migration in Phase 7. No SaaS, auth, billing, or cloud sync before release. PWA/TWA is Phase 9 research only (D-20261202-07).

### Architectural constraints to preserve (not new infrastructure)

Calculation engines stay independent of auth and billing. Local-first behavior stays. Persistence should remain replaceable behind an asynchronous storage adapter and versioned backup contracts so a later platform account can attach. A single advertising policy must be able to turn ads off for a future subscriber without rewriting tools.

### Phase 5B UX requirements (recorded at Checkpoint #13)

Preserve Phase 5A persistence / privacy / data-loss contracts while adding exports:

1. Keep mobile calendar controls compact.  
2. Consider a collapsible saved-schedule management panel.  
3. Organize export and Share actions without excessive vertical space.  
4. Preserve clear save, conflict, and error status visibility.

**STOP until approved release/indexing gate:** preserve privacy isolation and **noindex** on sensitive Shift Work surfaces.  
**STOP for 3E.1:** no full landing content, no disputed public URL routes, no IndexNow/submissions, no production indexing changes.

Any acceleration or reordering of Phase 0–9 requires explicit owner approval + DECISIONS entry.

---

## Approved scope (first release / program commitments)

| Item | Phase / timing | Classification |
|---|---|---|
| English-first launch | Through Phase 8B | **Approved** |
| 2027 calendar opportunity | Phase 3 (conditional unique content) | **Approved candidate** |
| Verified pattern landing pages | Phase 3 | **Approved** (candidates ≠ quota) |
| Original engine-generated research/content | Phase 3+ | **Approved principle** |
| Persistence + JSON backup/restore | Phase 5A | **Approved** |
| PDF, ICS, CSV, print, share text | Phase 5B | **Approved** |
| Days Off Together (personal two-schedule) | Phase 5C | **Approved Extended MVP** |
| Professional calendars | Phase 4 | **Approved when verified** |
| Australia FIFO | Phase 4 | **Approved when verified** |
| Brazil (pt-BR) and Germany (de) | Phase 6 (shipped) | **Approved** — moved from Phase 9 by D-20261201-26 |
| Vacation optimization | Phase 9 / Post-MVP | **Approved deferred** |
| Country-specific pay calculators | Phase 9 / Post-MVP | **Approved deferred** |
| First Calc Mobile Web (PWA / TWA research) | Phase 9 / Post-MVP | **Approved strategic direction** — research/feasibility only; must not delay Phase 8 (D-20261202-07) |
| Optional sitewide auth + cloud sync + paid ad-free | Post-release (separate approval) | **Deferred** — see `docs/FREEMIUM_STRATEGY.md`. Not a pre-release milestone |
| Safe analytics, advertising, app promotion | Phase 7 | **Approved mandatory** — D-20261202-02 |
| Early B2B workforce management | — | **Excluded** |
| SaaS before initial public release | — | **Excluded** (D-20261202-01) |

---

## First SEO cluster candidates (18)

Recorded in Phase 3D.2. **Candidates, not an unconditional publication quota.**  
Every page must satisfy distinct search intent and standalone user value.  
Nested `/schedules/…` and `/tools/…` architecture requires confirmation against Phase 0C SEO Map before implementation.

See [`SEO_AEO_GEO.md`](./SEO_AEO_GEO.md) for the full candidate list and notes.

Also preserve **`/shift-work/research`** as a future original-research section candidate (not in the 18).

---

## Global gates (reminder)

| Gate | Blocks |
|---|---|
| G0 | Passed (2026-11-27) |
| G-privacy | Passed with evidence before real-data 2A |
| G1 | After 1B |
| G2 | After 2B |
| G3 | After 5C |
| G4 | After 8A |
| G5 | Owner release command |
| Privacy dual-root + Scenario B vendors | Ongoing — SW analytics/ads remain off until separate GO |

---

## Codex checkpoints

Cursor is the default implementation/verification agent (D-20261201-14). Codex is selective: major phase audits and difficult problems (Implementation Plan §3 gates after 0C.2, 1B, 2B, 5C, 8A). Git checkpoints do not automatically require Codex; do not repeat completed audits without material changes.
