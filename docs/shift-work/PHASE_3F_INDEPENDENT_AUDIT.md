# Phase 3F — Independent Audit (Codex)

**Date recorded:** 2026-11-30  
**Audited HEAD (expected):** `6f076c8cfcb2cfa7551ea9847bfdd38358154e48`  
**Branch:** `feature/shift-work-tools`  
**Worktree:** `D:\petProject\first-calc-shift-work`  
**Decision:** **NO-GO** for Phase 4 / release indexing — remediation required (Phase 3F.1)

This document records the independent audit findings as supplied for remediation. It does not invent evidence beyond what was verified in the audit brief and subsequent owner-authorized remediation.

---

## Scope

- Independent review of Shift Work SEO/product quality after Phase 3E.3.
- Blocking P1 and selected P2/P3 findings in scope for remediation.
- Phase 4 (profession tools) remains blocked until targeted independent recheck and owner acceptance.
- Indexability, robots, sitemap, IndexNow, merge, and deploy were **out of scope** for flip/change.

---

## Verified reproduction (P1)

| Field | Value |
|---|---|
| Preset | `2-on-2-off` |
| Anchor | `2025-03-09` |
| Timezone | `America/New_York` |
| Start | `02:30` |
| Nominal duration | 60 minutes |
| View | March 2025 |

**Domain behavior (correct):** engine returns `INVALID_INTERVAL` because independently resolved start and end coincide during the DST spring-forward gap.

**UI behavior at audited HEAD (incorrect):** projection error suppressed; empty month cell array; reporting `to` derived from last cell with fallback to `from`, producing an unintended one-day reporting range; statistics could appear as empty/zero rather than a failed calculation.

Approved DST resolution semantics must remain unchanged. Domain validation must not be weakened to make this example “pass.”

---

## Findings summary

### P1 — Projection error handling and reporting boundaries (blocking)

- Successful projections and projection failures were not represented explicitly in the calendar UI.
- Reporting boundaries were derived from rendered cells (`monthCells…at(-1)?.date || from`).
- Failed monthly projection could substitute a one-day reporting range.
- Partial/stale/zero/fallback statistics could be presented without a clear failure state.
- Equivalent suppression risk in year projection, reporting statistics, date lookup, and selected-day details.
- Valid empty results (e.g. all-off) must be distinguished from calculation failures.

### P2 — Server-rendered translation keys

- With JavaScript disabled, calendar SSR HTML showed raw keys such as:
  - `shift-work/ui.calendar.share`
  - `shift-work/ui.calendar.preset`
- Root cause: `ShiftCalendarApp` called `useClientT('en', SHIFT_WORK_NS)` without a server-loaded `initialDict`, despite the hook supporting it.

### P2 — Invalid structured data modification dates

- `components/shift-work/seo/shift-work-page-chrome.tsx` passed `contentRevision` (e.g. `2026-11-29-3e2b`) as Article `dateModified`.
- Revision identifiers are not ISO 8601 dates and must not be used as freshness signals.

### P2 — Elapsed rest versus nominal civil spacing

- Methodology and pattern copy could imply that named rest spacing (24/48, 48/96, 24/72) is always identical to continuous elapsed rest.
- Continuous elapsed rest = actual time between resolved work-interval instants.
- Nominal civil spacing = scheduled wall-clock / civil-time separation.
- These may differ across DST transitions. Calculation algorithms were not alleged defective.

### P3 — Ineffective accessibility regression assertion

- `e2e/shift-work-3e3.spec.ts` used a tautological `sample.count() >= 0` and generic body-text checks.
- Broader ARIA grid structure and arrow-key navigation remain mandatory pre-release work (not claimed complete by this audit).

---

## Scope limitations (as recorded)

- Independent audit materials available to remediation are the owner brief findings above plus code inspection at the audited HEAD.
- No separate Codex artifact file was deposited in-repo beyond this record.
- Full WCAG compliance was **not** claimed by the audit and is **not** claimed after remediation of the P3 assertion.

---

## Gate decision

| Gate | Result |
|---|---|
| Proceed to Phase 4 | **NO-GO** |
| Indexing / robots / sitemap flip | **NO-GO** (unchanged noindex) |
| Required next step | Phase **3F.1** remediation → targeted independent recheck → owner acceptance |

---

## Related documents

- Remediation report: `PHASE_3F1_AUDIT_REMEDIATION.md`
- Prior quality gate: `PHASE_3E3_INTERNAL_SEO_QUALITY_GATE.md`
- Live status: `STATUS.md`
