# Phase 5D — Independent Phase 5 Audit (NO-GO)

**Status:** HISTORICAL NO-GO — remediations in Phase 5E  
**Audit date:** 2026-12-01  
**Audited HEAD:** `814980ff540a61b236a3ee57bfbcce17e3ffadd6`  
**Fingerprint:** `d526922f4bb0dc28ea4f32c93fac16ea81fbc048a4e31f3735278fabb5886f83`  
**Evidence archive:** `C:\Users\alex1\AppData\Local\Temp\first-calc-5d-07b85edf\2026-12-01-evidence`  
**Authority:** Independent Phase 5 audit; Architecture §9 / §10 / §11; Product Spec FR-PERSIST / FR-EXPORT / FR-CMP-01

This document preserves the independent **NO-GO** verdict. Do not rewrite history after remediation.

---

## Verdict

**NO-GO for Phase 5 acceptance / release progression.**

Four findings blocked acceptance. Privacy/noindex/sitemap posture for all 24 Shift Work pages remained intact during the audit.

---

## Findings (material evidence)

| ID | Severity | Title | Evidence (audit package) | Audited refs |
|---|---|---|---|---|
| F1 | **P1** | Backup semantic validation gap — malformed overrides accepted / silently emptied | `domain-results.json` (`unknown-shift` parse ok / runtime fail; `wrong-shape` overrides → `{}`); `unknown-shift-backup.json`; `wrong-shape-backup.json`; `invalid-restore-saved.png`; `persistence-browser.log` | `validate-workspace.ts` ~337, ~354 |
| F2 | **P1** | Comparison custom schedule editing ineffective — visible controls did not change effective intervals | `comparison-ignored-inputs.png`; browser comparison path; FR-CMP-01 independent A/B editing | `days-off-together-app.tsx` ~125 (`buildSlotSchedule` customDraft vs config) |
| F3 | **P2** | Late async load overwrote early user edits | `late-load.json` (`edited: 3-on-3-off` → `afterLateLoad: 2-on-2-off`); `late-load.cjs` | `shift-calendar-app.tsx` ~740, ~762 |
| F4 | **P2** | ICS UIDs collided across distinct persisted schedule identities | `privacy-uid.json` (`A`/`B` both `ui_1-ui_1__2027-01-01@…`, `collision: true`); `QA5D_A.ics` / `QA5D_B.ics` | `shift-calendar-app.tsx` ~1652; `export/model.ts` ~124 |

### F1 detail

`parsePersistedWorkspace` called `assertOverrideMap` on a coerced `{}` when `overrides` was not a plain object, and validated the base schedule **without** applying overrides. Backups with `shiftDefinitionId: "DOES_NOT_EXIST"` parsed as OK and could reach restore preview / misleading saved-state UX while runtime expansion failed later.

### F2 detail

When Schedule A held a `customDraft`, More-settings start/duration edited `config` only. `buildSlotSchedule` preferred the draft, so UI values were ignored. Audited reproduction: night 20:00×12h / off vs 3/3 in January 2027 UTC started at **0** common free days; changing the displayed duty to 08:00×1h did **not** reach the expected **10** common free days.

### F3 detail

`sessionDirty` was only set after `hydrationComplete`, so early preset changes before a delayed `loadWorkspace` resolution were overwritten when the late valid result applied.

### F4 detail

Export models used transient builder ids (`ui_1`) for `scheduleId` / assignment identity. Distinct persisted workspace identities therefore emitted identical ICS `UID` values.

---

## Regression weaknesses noted by the audit

- Conditional skipping of assignment cancellation in 5A browser coverage.
- Occupancy selectors / override persistence not always asserted.
- Conflict coverage asserting “status visible” rather than the conflict banner itself.
- Comparison coverage not asserting effective intervals / calculated common-free counts after custom edits.

---

## Out of scope / preserved MVP limits (audit-aligned)

- No durable dual-workspace / comparison persistence expansion.
- No comparison-specific PDF/ICS/CSV.
- No cloud sync / auth.
- No Phase 6 localization work in this audit.

---

## Follow-on

Remediation: [`PHASE_5E_AUDIT_REMEDIATION.md`](./PHASE_5E_AUDIT_REMEDIATION.md).

**Independent verdict remains NO-GO until owner acceptance of 5E.**
