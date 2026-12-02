# Shift Work Tools — Live Status

**Last updated:** 2026-12-02 (Phase 8D.1 — main CI green; ready for manual production deployment)  
**Update rule:** Agents must refresh this file after each implementation or governance phase before handoff.

---

## Current program state

| Field | Value |
|---|---|
| **Phase** | **PHASE 8D.1 COMPLETE — MAIN CI GREEN — READY FOR MANUAL PRODUCTION DEPLOYMENT** |
| **Next** | Owner: re-enable Deploy to Server → `workflow_dispatch` with deploy SHA below → verify production health |
| **Checkpoint #28 final RC** | `ce74a4f564678b45d84e34fa8700da994f136773` |
| **Feature tip at freeze** | `2185247ad5586056aa5953e5a316f1dc5e3a29d7` |
| **Integrated main (PR #8 merge)** | `21e69d50662fa4768ee06cd7ca75e3fa2419820a` |
| **Manual deploy SHA (CI success)** | `66bff5d00c72508068503411394cadbd5df687f8` |
| **CI run** | https://github.com/alex1c/first-calc/actions/runs/46918727414 |
| **Direction** | Product First → Market First → SaaS Later (D-20261202-01) |
| **Consent** | Global prior opt-in (D-20261202-11); 7E.3 gate passed |
| **Shift Work analytics** | **Disabled** |
| **Shift Work advertising** | **Disabled** |
| **Indexability** | noindex; sitemap excludes Shift Work; **59** combinations `implemented` only |
| **Deploy workflow** | `workflow_dispatch` + full SHA only; remote state **`disabled_manually`** |

**Independent Phase 8C audit (historical):** [`PHASE_8C_INDEPENDENT_AUDIT.md`](./PHASE_8C_INDEPENDENT_AUDIT.md) — **NO-GO for production deployment** preserved.  
**Remediation:** [`PHASE_8C1_RELEASE_REMEDIATION.md`](./PHASE_8C1_RELEASE_REMEDIATION.md).  
**Reports:** [`PHASE_8_RELEASE_READINESS.md`](./PHASE_8_RELEASE_READINESS.md) · [`PHASE_8_RELEASE_CHECKLIST.md`](./PHASE_8_RELEASE_CHECKLIST.md)

Scenario B owner-approved and merged. Production host **unchanged** (no deploy started).

---

## Agent operating reminder

Do not enable Shift Work Metrika or advertising. No deploy, indexing, or vendor activation without owner command. Do not enable the Deploy workflow without owner command.
