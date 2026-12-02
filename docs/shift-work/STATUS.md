# Shift Work Tools — Live Status

**Last updated:** 2026-12-02 (Phase 8D.2 blocked — SSH publickey failure; production unchanged)  
**Update rule:** Agents must refresh this file after each implementation or governance phase before handoff.

---

## Current program state

| Field | Value |
|---|---|
| **Phase** | **PHASE 8D.2 BLOCKED — SSH AUTH FAILURE — PRODUCTION UNCHANGED** |
| **Next** | Owner: repair `SSH_PRIVATE_KEY` / server `authorized_keys` → re-dispatch **same** SHA `66bff5d…` → smoke → indexing later |
| **Approved deploy SHA** | `66bff5d00c72508068503411394cadbd5df687f8` |
| **CI (exact SHA)** | success — https://github.com/alex1c/first-calc/actions/runs/46918727414 |
| **Deploy attempt** | failure — https://github.com/alex1c/first-calc/actions/runs/46924022295 (`Permission denied (publickey)`) |
| **Deploy workflow** | **active** (manual `workflow_dispatch` only) |
| **Production** | Unchanged — `/shift-work` still **404** on https://first-calc.com |
| **Shift Work analytics** | **Disabled** |
| **Shift Work advertising** | **Disabled** |
| **Indexability** | noindex intended under Scenario B; not verified on live SW pages (not deployed) |

**Evidence:** [`PHASE_8D2_PRODUCTION_DEPLOYMENT.md`](./PHASE_8D2_PRODUCTION_DEPLOYMENT.md)

Scenario B + main integration remain approved. Application candidate is CI-green. Release is blocked only on production SSH credentials.

---

## Agent operating reminder

Do not retry deploy until SSH is fixed. Do not deploy a different SHA without approval. No indexing or vendor activation.
