# Shift Work Tools — Live Status

**Last updated:** 2026-12-03 (Phase 8D.2 complete — production verified)  
**Update rule:** Agents must refresh this file after each implementation or governance phase before handoff.

---

## Current program state

| Field | Value |
|---|---|
| **Phase** | **PHASE 8D.2 COMPLETE — PRODUCTION VERIFIED — READY FOR INDEXING APPROVAL** |
| **Next** | Owner: explicit indexing approval (separate command). No vendor activation until separately approved. |
| **Deployed SHA** | `5053c782d55fc1c20d01f294af28bbe02d80d21b` |
| **CI (exact SHA)** | success — https://github.com/alex1c/first-calc/actions/runs/46928757784 |
| **Deploy run** | success — https://github.com/alex1c/first-calc/actions/runs/47066787950 |
| **Production** | Shift Work live under Scenario B (`/shift-work` 200, noindex); homepage/calculators 200 |
| **Port bind** | `127.0.0.1:3003->3000/tcp` |
| **Rollback image** | `first-calc:rollback` (`sha256:4b331dbc…`) + `first-calc:pre-shift-work-backup` |
| **Deploy workflow** | **active** (manual SHA dispatch only) |
| **Shift Work analytics** | **Disabled** |
| **Shift Work advertising** | **Disabled** |
| **Smoke** | 59/59 combinations verified — [`evidence/phase-8d2/production-smoke.json`](./evidence/phase-8d2/production-smoke.json) |

**Evidence:** [`PHASE_8D2_PRODUCTION_DEPLOYMENT.md`](./PHASE_8D2_PRODUCTION_DEPLOYMENT.md) · hotfix notes [`PHASE_8D2_PROD_CONFIG_HOTFIX.md`](./PHASE_8D2_PROD_CONFIG_HOTFIX.md)

---

## Agent operating reminder

Do not flip indexing, IndexNow, or Shift Work vendors without a new explicit owner command. Do not redeploy a different SHA without approval.
