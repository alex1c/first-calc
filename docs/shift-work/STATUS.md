# Shift Work Tools — Live Status

**Last updated:** 2026-12-02 (Phase 8D.2 blocked — server git workspace missing; production unchanged)  
**Update rule:** Agents must refresh this file after each implementation or governance phase before handoff.

---

## Current program state

| Field | Value |
|---|---|
| **Phase** | **PHASE 8D.2 BLOCKED — SERVER GIT WORKSPACE MISSING — PRODUCTION UNCHANGED** |
| **Next** | Owner: make `/var/www/first-calc` a git clone (or empty dir) → re-dispatch SHA `66bff5d…` → smoke → indexing later |
| **Approved deploy SHA** | `66bff5d00c72508068503411394cadbd5df687f8` |
| **CI (exact SHA)** | success — https://github.com/alex1c/first-calc/actions/runs/46918727414 |
| **Deploy attempt 1** | SSH publickey failure — https://github.com/alex1c/first-calc/actions/runs/46924022295 |
| **Deploy attempt 2** | SSH OK; clone failed (non-empty dir without `.git`) — https://github.com/alex1c/first-calc/actions/runs/46925940152 |
| **Deploy workflow** | **active** (manual `workflow_dispatch` only) |
| **Production** | Unchanged by attempt 2 (deploy script not reached) |
| **Shift Work analytics** | **Disabled** |
| **Shift Work advertising** | **Disabled** |

**Evidence:** [`PHASE_8D2_PRODUCTION_DEPLOYMENT.md`](./PHASE_8D2_PRODUCTION_DEPLOYMENT.md)

SSH credential blocker is cleared. Remaining blocker: production directory layout for detached SHA checkout.

---

## Agent operating reminder

Do not retry deploy until `/var/www/first-calc` has `.git` or is empty for clone. Do not change deploy workflow code without owner scope. No indexing or vendor activation.
