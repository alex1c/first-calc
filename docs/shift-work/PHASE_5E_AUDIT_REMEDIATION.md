# Phase 5E — Consolidated Audit Remediation

**Status:** PHASE 5E COMPLETE · PHASE 5 COMPLETE (Checkpoint #16) · PHASE 6 READY, NOT STARTED  
**Date:** 2026-12-01  
**Branch:** `feature/shift-work-tools`  
**Worktree:** `D:\petProject\first-calc-shift-work`  
**Baseline HEAD:** `814980ff540a61b236a3ee57bfbcce17e3ffadd6`  
**Checkpoint #16 fix:** `6c977083d644c03e3d27d3120650e72bb8ed7b13`  
**Authority:** Owner Phase 5E brief + Checkpoint #16 acceptance; Phase 5D independent NO-GO; Architecture §9 / §10 / §11; FR-CMP-01  
**Prior audit:** [`PHASE_5D_INDEPENDENT_AUDIT.md`](./PHASE_5D_INDEPENDENT_AUDIT.md)

Checkpoint #16 commits Phase 5E. Historical 5D **NO-GO** preserved. Cursor + owner verification only — **no new independent Codex GO**. No Phase 6 / merge / deploy / indexing in this checkpoint.

---

## Finding → fix matrix

| Finding | Fix | Fail-before | Pass-after |
|---|---|---|---|
| **F1 P1** Backup semantic validation | `parsePersistedWorkspace` rejects non-object override containers (no `{}` coercion); runs `assertScheduleOverridesValid` on the effective schedule (unknown shift refs, overlaps, replace/cancel semantics, domain limits). Backup top-level malformed `overrides` rejected. | Audit `domain-results.json` unknown-shift parse **ok**; wrong-shape → empty overrides | Unit: unknown-shift / string-overrides / overlap reject; e2e `shift-work-5e` unknown-shift restore leaves bytes + pattern unchanged |
| **F2 P1** Comparison custom editing / FR-CMP-01 | New `DaysOffTogetherSlotEditor`: edit real custom drafts via `CustomCycleEditor`; uniform start/duration updates draft when active; mixed timings hide misleading globals; cancel/replace/restore day actions; validate-before-apply; unchanged Apply preserves overrides; destructive Apply confirms; session-only (no workspace write) | Audit: night/off vs 3/3 Jan 2027 → UI edit ignored; expected 10 free days not reached | Unit comparison: before **0** / after **10** common free with effective 08:00×1h intervals; e2e 5e browser path + desktop/mobile screenshots |
| **F3 P2** Late-load overwrite | Block schedule mutations until hydration completes (`hydrationCompleteRef` guards + disabled preset select / `aria-busy`) | `late-load.json` early 3/3 overwritten by late 2/2 | Unit `late-load-hydration.test.tsx`: early change ignored; post-hydrate edits work; corrupt load still unlocks editing |
| **F4 P2** ICS UID collision | Bind live `WorkSchedule.id` to persisted `scheduleId`; `buildExportModel({ persistedScheduleId })` for ICS UIDs | `privacy-uid.json` A/B both `ui_1-…` | Unit export distinct QA5D_A/B UIDs; e2e ICS contains persisted id, not `ui_N-ui_N__` |

---

## Compatibility note (ICS)

ICS files exported **before** this fix used transient builder ids (`ui_N`) inside `UID`. Re-importing those events into a calendar client will **not** match new UIDs based on persisted `scheduleId`. Fresh exports after 5E are stable across reload / non-identity edits; reset and backup restore continue to follow approved identity semantics (new id on reset; restored id from backup).

---

## Strengthened regressions

- 5A: mandatory cancel on occupied cell; assert persisted `"kind":"cancel"` before/after reload.
- 5A: conflict banner (`shift-work-persistence-conflict`) + conflict status copy asserted.
- 5E browser: unknown-shift restore rejection; comparison night/off → 08:00×1h → 10 free days; ICS stable identity.
- Comparison unit: effective interval assertions, not input-only.

---

## Tests and gates

| Gate | Result |
|---|---|
| Unit | **411 passed** (60 files) |
| TypeScript | Pass (`tsc --noEmit`) |
| Lint | Pass (pre-existing warnings only) |
| i18n validate | Pass (75 pre-existing warnings) |
| Production build | Pass |
| Playwright 5A / 5B / 5C / 5E | **21 passed** (8 + 6 + 4 + 3) |
| Privacy / noindex / sitemap | All **24** Shift Work pages |

Screenshots (local QA, not committed):

- `qa-artifacts/phase-5e/5e-desktop-comparison-edit.png`
- `qa-artifacts/phase-5e/5e-mobile-comparison-edit.png`

---

## Remaining limitations

1. Comparison state remains **session-only** (D-20261201-21) — no durable dual workspace.
2. No comparison-specific PDF/ICS/CSV.
3. CustomCycleEditor hour input minimum remains 1h in shared chrome (audited 1h case supported).
4. Pre-5E ICS UIDs are not migrated.
5. Pre-Checkpoint #16 working tree is now committed; Phase 6 not started.

**STATUS: GIT CHECKPOINT #16 COMPLETE — PHASE 5 COMPLETE — READY FOR PHASE 6**
