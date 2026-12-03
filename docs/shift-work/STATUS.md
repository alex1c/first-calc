# Shift Work Tools — Live Status

**Last updated:** 2026-12-03 (Phase 8D.2 blocked — server untracked route tree breaks Docker build)  
**Update rule:** Agents must refresh this file after each implementation or governance phase before handoff.

---

## Current program state

| Field | Value |
|---|---|
| **Phase** | **PHASE 8D.2 BLOCKED — SERVER UNTRACKED ROUTE TREE — PRODUCTION UNCHANGED** |
| **Next** | Owner: quarantine conflicting untracked `app/[locale]` on server → re-dispatch SHA `5053c78…` |
| **Approved deploy SHA** | `5053c782d55fc1c20d01f294af28bbe02d80d21b` |
| **CI (exact SHA)** | success — https://github.com/alex1c/first-calc/actions/runs/46928757784 |
| **Latest deploy attempt** | failure — https://github.com/alex1c/first-calc/actions/runs/47065380544 |
| **Cause** | Docker build saw both `app/[locale]` (leftover) and `app/(tracked)/[locale]` → Next.js parallel page conflict |
| **Production** | Still pre–Shift Work (`/shift-work` 404); homepage/calculators 200 |
| **Deploy workflow** | **active** (manual only) |
| **Shift Work analytics** | **Disabled** |
| **Shift Work advertising** | **Disabled** |

**Evidence:** [`PHASE_8D2_PRODUCTION_DEPLOYMENT.md`](./PHASE_8D2_PRODUCTION_DEPLOYMENT.md) · hotfix notes [`PHASE_8D2_PROD_CONFIG_HOTFIX.md`](./PHASE_8D2_PROD_CONFIG_HOTFIX.md)

---

## Agent operating reminder

Do not retry deploy until conflicting untracked app routes are quarantined on the server. Do not `git clean -fd` blindly over backups. No indexing or vendor activation.
