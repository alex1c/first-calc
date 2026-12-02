# Phase 8C.1 — Release Blocker Remediation

**Status:** ACCEPTED — included in Git Checkpoint #28 final RC  
**Date:** 2026-12-02  
**Branch:** `feature/shift-work-tools`  
**Baseline tip before remediation:** `8924d454da5c69c57c8685a1ff16198bdf410021`  
**Audited RC:** `bece09f7acfa2f61d05ac888af13b2bfd6fe7bac`  
**Checkpoint #28 final immutable RC:** `ce74a4f564678b45d84e34fa8700da994f136773`  
**Historical audit:** [`PHASE_8C_INDEPENDENT_AUDIT.md`](./PHASE_8C_INDEPENDENT_AUDIT.md) (NO-GO preserved)

**Actions note (Checkpoint #28):** remote workflow `.github/workflows/deploy.yml` was observed as `disabled_manually` on GitHub. Owner must re-enable before the first controlled `workflow_dispatch`. No queued/running deploy runs were found at freeze time.

---

## 1. Remediation table

| Finding | Action | Status |
|---|---|---|
| P1 auto-deploy / moving `origin/main` | Replace deploy workflow with SHA-only `workflow_dispatch`; verify main ancestry + CI; detached checkout | **Remediated in tree** |
| P2 rollback | Preserve `first-calc:rollback`, write `.deploy-state.json`, auto-restore on health failure; manual `rollback-production.sh` | **Remediated in tree** |
| P2 DE/pt-BR Home 404 crumbs | Home href → English `/` for market locales; JSON-LD uses same crumbs | **Remediated in tree** |
| NB percentage `step=1` | Recorded in BACKLOG only (out of Shift Work remediation scope) | **Documented** |

Release posture unchanged: 59 combinations, noindex, sitemap exclusion, SW analytics/ads **false**, prior opt-in, dual-root.

---

## 2. Controlled deployment architecture

```
Owner workflow_dispatch(sha)
        │
        ▼
 validate full 40-hex SHA
        │
        ▼
 scripts/verify-deploy-candidate.sh
   • SHA on origin/main ancestry
   • successful Actions workflow named "CI" for that head_sha
   • fail closed if token/API/gh missing
        │
        ▼
 SSH → /var/www/first-calc
   git fetch && git checkout --detach $SHA
   DEPLOY_SHA=$SHA SKIP_IMAGE_PRUNE=1
   scripts/deploy-production.sh
        │
        ├─ preserve running image as first-calc:rollback
        ├─ compose build / up
        ├─ healthcheck
        └─ on failure → restore rollback tag
```

Concurrency group: `production-deploy` (`cancel-in-progress: false`).

---

## 3. Exact SHA verification mechanism

Implemented in `scripts/verify-deploy-candidate.sh`:

1. Reject anything that is not `^[0-9a-f]{40}$`.  
2. `git merge-base --is-ancestor $SHA origin/main` (fail if not on main history).  
3. `gh api repos/.../actions/runs?head_sha=$SHA` → require ≥1 completed run with `name==CI` and `conclusion==success`.  
4. Missing `gh` / token / API failure → **non-zero exit** (fail closed).  
5. Deploy job checks out that SHA detached and asserts `git rev-parse HEAD == $SHA` before build.

CI success for SHA A cannot authorize SHA B because the workflow only ever passes the single input SHA into verification and remote checkout.

---

## 4. Safe workflow transition procedure

See also [`docs/DEPLOYMENT.md`](../DEPLOYMENT.md).

1. Merge this branch to `main` (product + new `deploy.yml`).  
2. CI runs for the merge commit.  
3. New `deploy.yml` has **no** `workflow_run` / `push` triggers → that CI completion **does not** deploy.  
4. First production update: Actions → Deploy to Server → paste full SHA that already has green CI.  
5. **No GitHub Environment approval** is assumed; protect who can run `workflow_dispatch` via repo access.  
6. **Owner prerequisite:** ensure default `GITHUB_TOKEN` retains `actions: read` for CI lookup (workflow declares it). No other settings change required for this design.  
7. Do not use legacy root `deploy.sh` for production (still pulls tip).

If an owner wants Environment protection rules later, that is an optional separate settings change — **not** required to stop auto-deploy.

---

## 5. Rollback implementation and test evidence

| Mechanism | Detail |
|---|---|
| Preserve | Tag running container image as `first-calc:rollback` before replace |
| State | `.deploy-state.json` with `deployedSha`, `imageId`, `previousImageId`, `status` |
| Auto restore | On start/health failure, re-run previous image on port 3003 |
| Manual | `scripts/rollback-production.sh` |
| Prune | Default `SKIP_IMAGE_PRUNE=1` in controlled deploy; does not delete rollback tag |
| Missing previous | Fail closed with explicit message |

**Tests (local / fixtures — not production):**

- Unit: `tests/unit/deploy/phase-8c1-deploy-guards.test.ts` (workflow shape, SHA reject, script contracts)  
- Fixture: `scripts/test-deploy-rollback-fixture.sh` via Git Bash (fake docker PATH; rollback fail-closed + healthy restore + workflow/SHA guards) — **PASS**  
- Full unit suite: **519 / 519** after remediation tests  
- `tsc --noEmit`: PASS · `npm run lint`: PASS (pre-existing unescaped-entity warnings only) · `npm run build`: PASS  
- **Not claimed:** live production rollback

---

## 6. Breadcrumb verification

| Locale | Home label | Home href (after fix) |
|---|---|---|
| en | Home | `/` |
| pt-BR | Início | `/` (not `/pt-BR`) |
| de | Start | `/` (not `/de`) |

Unit coverage: `phase-8c1-breadcrumbs.test.ts` walks all **59** implemented combinations; forbids `/de` and `/pt-BR` roots; leaf hrefs match `resolveShiftWorkLocalePath`. Visible crumbs and BreadcrumbList share `getShiftWorkBreadcrumbs`.

**Local browser (standalone `:3018`, not production):**

| URL | Result |
|---|---|
| `/de/shift-work` | 200; visible **Start** → `/`; JSON-LD Home `https://first-calc.com/`; `noindex, nofollow` |
| `/pt-BR/shift-work` | 200; visible **Início** → `/`; JSON-LD Home `https://first-calc.com/`; `noindex, nofollow` |
| Click Início | lands on `/` English homepage (200) |
| `/de`, `/pt-BR` | still **404** (no empty market homepages created) |

---

## 7. Exact controlled release procedure (owner)

1. Accept Phase 8C.1 remediation (commit/push when approved).  
2. Merge `feature/shift-work-tools` → `main`.  
3. Wait for CI green on the merge SHA.  
4. Run **Deploy to Server** with that full SHA.  
5. Verify https://first-calc.com health manually.  
6. Keep Shift Work **noindex** until a separate indexing decision.  
7. Keep SW analytics/ads disabled.

Rollback: `bash scripts/rollback-production.sh` on the server if needed.

---

## 8. Remaining production prerequisites

- Owner merge + first controlled dispatch  
- Confirm secrets `SSH_PRIVATE_KEY` / `SERVER_HOST` still valid  
- Optional: tighten who can run `workflow_dispatch`  
- Indexing / IndexNow / vendor activation still separate decisions  
- Percentage calculator fractional `step` remains platform backlog

---

## STOP

No commit/push/merge/deploy/indexing/vendor activation in this remediation turn until owner acceptance.
