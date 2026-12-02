# First Calc — Controlled Production Deployment

**Status:** Phase 8C.1 controlled immutable deploy  
**Server path:** `/var/www/first-calc`  
**Container:** `first-calc` on host **`127.0.0.1:3003`** → container **3000** (loopback only)  
**Compose project:** `first-calc`  
**Note:** Publish binding must stay `127.0.0.1:3003:3000` in compose and rollback `docker run` helpers so Apache (or another host proxy) reaches the app without exposing 3003 on all interfaces.

---

## Safety rule

**Merging to `main` does not deploy.**  
Production updates require an explicit GitHub Actions `workflow_dispatch` with a **full 40-character commit SHA** that:

1. Belongs to `main` history  
2. Has a successful **CI** workflow run for that exact SHA  
3. Is checked out detached on the server (never `origin/main` tip chase)

---

## Safe transition from the old automatic workflow

### What changed

| Before (unsafe for RC) | After (8C.1) |
|---|---|
| `workflow_run` on successful CI for `main` | **Removed** |
| `workflow_dispatch` with no SHA (reset to `origin/main`) | `workflow_dispatch` **requires** `sha` |
| Server `git reset --hard origin/main` | `git checkout --detach $SHA` |

### Transition semantics

1. Merge the PR that contains the new `.github/workflows/deploy.yml` to `main`.  
2. CI runs for that merge commit.  
3. Because the updated workflow file **no longer listens to `workflow_run`**, that CI completion does **not** start a deploy.  
4. No GitHub Environment approval gates are assumed — authorization is the person who can run `workflow_dispatch` on this repository.  
5. **Owner prerequisite:** confirm repository Actions permissions still allow `actions: read` for the default `GITHUB_TOKEN` (required to query CI runs). No other settings change is required for this design.

### Owner actions before first controlled deploy

1. Confirm GitHub Actions workflow **Deploy to Server** is **enabled** (as of Checkpoint #28 freeze the remote workflow was `disabled_manually` — re-enable is a mandatory owner settings action before dispatch).  
2. Merge remediation to `main` and wait for CI green on the intended SHA.  
3. In GitHub → Actions → **Deploy to Server** → Run workflow → paste the **full SHA**.  
4. Do **not** run the legacy root `deploy.sh` (pulls `main` tip; deprecated for production).

---

## Deploy procedure

```text
1. Identify the exact SHA on main (full 40 hex chars).
2. Confirm CI workflow "CI" is successful for that SHA.
3. Actions → Deploy to Server → workflow_dispatch → sha=<SHA>
4. Workflow verifies SHA + CI, SSHs to the server, checks out that SHA, runs
   scripts/deploy-production.sh with DEPLOY_SHA and SKIP_IMAGE_PRUNE=1.
5. On success, .deploy-state.json records sha + image ids; previous image
   remains tagged first-calc:rollback.
```

---

## Rollback procedure

### Automatic

If the new container fails to start or fails healthchecks, `deploy-production.sh` restores `first-calc:rollback` and exits non-zero.

### Manual

On the server (or via a future dispatch that only runs rollback):

```bash
cd /var/www/first-calc
bash scripts/rollback-production.sh
```

If `first-calc:rollback` is missing, the script **fails closed** and instructs operators to inspect `.deploy-state.json` and `docker images` — it will not invent a previous version.

---

## What is not claimed

- Production rollback has **not** been exercised against the live host in Phase 8C.1.  
- Local fixture / unit guards simulate policy and fail-closed messaging only.  
- No new registry, orchestrator, or deploy SaaS was introduced.
