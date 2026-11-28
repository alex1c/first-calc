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

- **Status:** Approved  
- **Authority:** Owner / Product Spec  
- **Summary:** English-first public release. Brazilian Portuguese and German are post-English expansions (Phase 9 unless owner expands).  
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

- **Status:** Approved  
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

- **Status:** Approved as **proposed plan** (implementation not started)  
- **Authority:** Owner (Phase 3D.2)  
- **Summary:** Proposed next: **3E.1** SEO Architecture; **3E.2** English Content Cluster; **3E.3** Internal SEO Quality Gate; **3F** Final SEO acceptance gate. Privacy isolation and noindex preserved until approved release gate. No routes/landings/IndexNow/i18n/app changes in 3D.2.  

---

## Open questions (not decisions)

From Product Spec / prior phases / 3D.2 — still need owner answers when relevant:

1. Year page lifecycle policy for 2027 → 2028?  
2. Final Panama/Pitman/DuPont/Continental releasability after full preset compare?  
3. Indexability flip timing for hub vs calendar tool (and which surfaces stay noindex)?  
4. Whether Am I Working is `/tools/am-i-working`, in-tool only, or both?  
5. **Nested URL confirmation:** adopt research `/schedules/…` + `/tools/…` tree vs Phase 0C flatter `/shift-work/{pattern}` paths (or redirects)? — **must resolve in 3E.1**  
6. Publication order / which subset of the 18 candidates ship in the first indexed release?

Record answers here when decided.
