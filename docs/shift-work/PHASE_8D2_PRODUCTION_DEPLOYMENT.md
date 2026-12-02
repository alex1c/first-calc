# Phase 8D.2 — Controlled Production Deployment

**Date:** 2026-12-02  
**Approved candidate SHA:** `66bff5d00c72508068503411394cadbd5df687f8`  
**Approved CI run:** https://github.com/alex1c/first-calc/actions/runs/46918727414 (`success`)  
**Deploy attempt:** https://github.com/alex1c/first-calc/actions/runs/46924022295 (`failure`)

---

## Verdict

# BLOCKED — production unchanged

Controlled dispatch verified SHA + CI, then failed at **Test SSH connection** with:

```text
Permission denied (publickey).
```

The **Deploy exact verified SHA** step was skipped. No container rebuild, no image swap, no rollback path exercised on the server.

**Do not claim production deployment verified.**  
**Do not retry** until SSH authentication is repaired.

---

## Pre-deployment verification

| Check | Result |
|---|---|
| SHA on `origin/main` history | PASS |
| CI success for exact SHA (`46918727414`) | PASS |
| `deploy.yml` manual-only (`workflow_dispatch`) | PASS |
| No queued/running production deploys before attempt | PASS |
| SW analytics / advertising disabled at candidate | PASS |
| Rollback scripts present (`first-calc:rollback`, state file) | PASS (in tree; not exercised on server) |
| Did not substitute current tip `31c0005…` | PASS — dispatched approved `66bff5d…` only |

---

## Controlled deployment attempt

1. Enabled workflow **Deploy to Server** (`disabled_manually` → `active`).  
2. Dispatched `deploy.yml` with `sha=66bff5d00c72508068503411394cadbd5df687f8`.  
3. Steps that succeeded: SHA normalize, checkout, **verify-deploy-candidate**, Setup SSH.  
4. Failed: Test SSH connection → `root@SERVER_HOST: Permission denied (publickey)`.  
5. Secrets present: `SERVER_HOST` (updated 2026-10-09), `SSH_PRIVATE_KEY` (updated 2026-08-13).

### Evidence not available (because deploy did not reach the host)

- Deployed SHA on server  
- Docker image identity  
- Previous rollback image identity  
- Container health after deploy  

---

## Production baseline (pre-candidate; not the new release)

HTTP checks against https://first-calc.com after the failed attempt:

| URL | Status |
|---|---|
| `/` | 200 |
| `/calculators/math/percentage-of-a-number` | 200 |
| `/shift-work` | **404** |
| `/de/shift-work` | **404** |
| `/pt-BR/shift-work` | **404** |
| `/robots.txt` | 200 |
| `/sitemap.xml` | 200; **no** `shift-work` URLs |

Interpretation: live production still does **not** serve the Shift Work release candidate. Smoke matrix for 59 combinations / Scenario B consent on production **cannot** be claimed for `66bff5d…`.

---

## Root cause

GitHub Actions public-key auth to the production host failed. Likely causes (owner must confirm):

1. `SSH_PRIVATE_KEY` repository secret is outdated or mismatched.  
2. Corresponding public key missing/changed in server `authorized_keys`.  
3. Server SSH policy no longer accepts this key for `root`.

This is an **infrastructure credential** blocker, not an application defect in `66bff5d…`.

---

## Exact owner actions to unblock

1. Repair SSH: install matching public key on the server **or** update `SSH_PRIVATE_KEY` (and confirm `SERVER_HOST`).  
2. Validate from a trusted environment: `ssh -i <key> root@$SERVER_HOST true`.  
3. Re-dispatch **the same** approved SHA only:  
   `66bff5d00c72508068503411394cadbd5df687f8`  
4. After green deploy: run Phase 8D.2 production smoke matrix; then consider indexing separately.

Workflow may remain **enabled** (manual-only). Do not deploy tip `31c0005…` unless it has its own successful CI and explicit approval.

---

## STOP

No further deploy retries in this phase. No indexing. No vendor activation.
