# Shift Work Tools — Roadmap (Canonical Progress View)

**Status:** Checkpoint #10 COMPLETE — Phase 4C/4C.1 owner-accepted; 4D ready not started; 4E not started; 3F.2 recheck GO  
**Normative phase contracts:** `SHIFT_WORK_PHASE0C_IMPLEMENTATION_PLAN.md` (do not silently reorder)  
**Live status:** [`STATUS.md`](./STATUS.md)  
**Deferred / candidates:** [`BACKLOG.md`](./BACKLOG.md)  
**Phase 4A spec:** [`PHASE_4A_PROFESSIONAL_REQUIREMENTS.md`](./PHASE_4A_PROFESSIONAL_REQUIREMENTS.md)  
**Phase 4B report:** [`PHASE_4B_FIREFIGHTER_IMPLEMENTATION.md`](./PHASE_4B_FIREFIGHTER_IMPLEMENTATION.md)  
**Phase 4B.1 report:** [`PHASE_4B1_ROTATION_UX.md`](./PHASE_4B1_ROTATION_UX.md)  
**Phase 4C report:** [`PHASE_4C_NURSE_IMPLEMENTATION.md`](./PHASE_4C_NURSE_IMPLEMENTATION.md)  
**Phase 4C.1 report:** [`PHASE_4C1_NURSE_UX.md`](./PHASE_4C1_NURSE_UX.md)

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
| **4** | Profession tools | **IN PROGRESS (Firefighter + Nurse accepted)** | 4A–4C.1 owner-accepted (Checkpoints #9–#10); 4D ready not started; 4E not started |
| **5A** | Persistence + JSON backup/restore | **NOT STARTED** | Retention feature |
| **5B** | PDF spike + print + ICS + CSV + share text | **NOT STARTED** | Retention / share |
| **5C** | Days Off Together | **NOT STARTED** | Strategic differentiator (personal comparison) |
| **6** | Localization completeness & intl architecture | **NOT STARTED** | |
| **7** | SEO, analytics, monetization | **NOT STARTED** | **Mandatory** safe analytics/monetization review |
| **8A** | Final QA & independent audit | **NOT STARTED** | Codex G4 |
| **8B** | Release | **NOT STARTED** | G5 owner command only |
| **9** | Post-launch expansion | **NOT STARTED** | BR/DE, vacation, pay, auth/sync later; **no early B2B** |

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
| **4E** | Profession quality gate (mandatory remediations + independent Codex audit) | **READY — NOT STARTED** |

**Phase 4E mandatory remediations (before Codex audit):** (1) fix misleading disabled Advanced start/duration for active custom drafts across profession tools; (2) dedicated overnight carry-in regression for first FIFO Home roster date.

**STOP until owner issues a Phase 4E brief:** no 4E implementation, no indexing changes, no merge/deploy without owner command.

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
| Brazil (pt-BR) and Germany (de) | Phase 9 | **Approved post-English** |
| Vacation optimization | Phase 9 / Post-MVP | **Approved deferred** |
| Country-specific pay calculators | Phase 9 / Post-MVP | **Approved deferred** |
| Optional sitewide auth + Android sync | Later | **Approved deferred** |
| Safe analytics & monetization review | Phase 7 | **Approved mandatory** |
| Early B2B workforce management | — | **Excluded** |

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
| Privacy/noindex | Until approved release/indexing gate |

---

## Codex checkpoints

Cursor implements. Codex is selective: after 0C.2, 1B, 2B, 5C, 8A (see Implementation Plan §3).
