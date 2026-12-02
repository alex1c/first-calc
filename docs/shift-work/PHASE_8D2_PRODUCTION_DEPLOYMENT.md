# Phase 8D.2 — Controlled Production Deployment

**Date:** 2026-12-02  
**Approved candidate SHA:** `66bff5d00c72508068503411394cadbd5df687f8`  
**Approved CI run:** https://github.com/alex1c/first-calc/actions/runs/46918727414 (`success`)

---

## Current verdict

# BLOCKED — production unchanged after SSH fix

SSH authentication is **repaired**. A second controlled dispatch still **did not** mutate the running application.

---

## Attempt 1 (pre-SSH fix)

| Field | Value |
|---|---|
| Run | https://github.com/alex1c/first-calc/actions/runs/46924022295 |
| Result | **failure** |
| Cause | `Test SSH connection` → `Permission denied (publickey)` |
| Server mutation | None |

Owner repaired dedicated Actions SSH key; local `SSH_OK`; GitHub `SSH_PRIVATE_KEY` updated.

---

## Attempt 2 (post-SSH fix)

| Field | Value |
|---|---|
| Run | https://github.com/alex1c/first-calc/actions/runs/46925940152 |
| Result | **failure** |
| Passed | SHA validate → verify-deploy-candidate → Setup SSH → **Test SSH connection** |
| Failed | `Deploy exact verified SHA` |
| Exact error | `Cloning repository...` / `fatal: destination path '.' already exists and is not an empty directory.` (git exit **128**) |
| Server mutation | Clone aborted; `deploy-production.sh` **not** reached |

### Root cause

Remote path `/var/www/first-calc` exists and is **non-empty**, but has **no `.git` directory**.

The deploy remote script does:

1. `if [ -d .git ]` → fetch + `checkout --detach $SHA`  
2. else → `git clone https://github.com/alex1c/first-calc.git .`

Branch (2) fails when the directory already contains files without a git work tree.

This is a **server workspace layout** blocker, not an application defect in `66bff5d…`.

### Evidence not available

- Deployed SHA on host  
- Docker image / rollback tag identities  
- Container health after candidate deploy  
- Production smoke for Shift Work release  

### Production baseline still observed

https://first-calc.com `/shift-work` was **404** before attempt 2; attempt 2 did not complete deploy, so Scenario B smoke against the candidate remains **not verified**.

---

## Exact owner actions to unblock (no agent code change)

Prepare `/var/www/first-calc` as a git checkout **or** an empty clone target, then re-dispatch the **same** SHA.

Recommended (owner on server):

```bash
# Option A — convert existing tree into a fetchable clone (preferred if files must stay)
cd /var/www/first-calc
git init
git remote add origin https://github.com/alex1c/first-calc.git
git fetch --prune origin
# Do not start the app from tip; the Actions job will detach to the approved SHA.

# Option B — if the directory may be replaced safely
# move aside non-git contents, leave an empty /var/www/first-calc for clone
```

Then: Actions → Deploy to Server → `sha=66bff5d00c72508068503411394cadbd5df687f8`.

Do **not** deploy tip unless separately approved and CI-green.

---

## STOP

No further deploy retries until `/var/www/first-calc` has a usable `.git` (or is empty for clone).  
No indexing. No vendor activation. No workflow code changes in this retry phase.
