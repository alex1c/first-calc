# Phase 8D.2 — Production Configuration Hotfix

**Date:** 2026-12-02  
**Base:** `origin/main` at hotfix branch cut  
**New deploy candidate SHA:** `5053c782d55fc1c20d01f294af28bbe02d80d21b`  
**CI:** success — https://github.com/alex1c/first-calc/actions/runs/46928757784  
**Scope:** Infrastructure binding + deploy workspace safety only (no product features)

---

## Server recovery (owner-completed; recorded)

| Item | Status |
|---|---|
| GitHub Actions → host SSH | Working |
| `/var/www/first-calc` git workspace | Initialized + fetched |
| Existing production container | Remained healthy during recovery |
| Source backup | Created; archive readability verified |
| Extra image safety tag | `first-calc:pre-shift-work-backup` |

Prior deploy blockers (see [`PHASE_8D2_PRODUCTION_DEPLOYMENT.md`](./PHASE_8D2_PRODUCTION_DEPLOYMENT.md)):

1. SSH `publickey` — fixed by owner.  
2. Non-empty directory without `.git` — fixed by owner git init/fetch.

---

## Configuration discrepancy

| Surface | Binding |
|---|---|
| Working production (observed) | `127.0.0.1:3003:3000` |
| Repository `docker-compose.yml` (before hotfix) | `3003:3000` (= all interfaces) |
| Rollback/`docker run` helpers (before hotfix) | `-p 3003:3000` |

Publishing `0.0.0.0:3003` would diverge from the live reverse-proxy model (Apache → loopback).

### Hotfix

- `docker-compose.yml` → `'127.0.0.1:3003:3000'`  
- `scripts/deploy-production.sh` / `scripts/rollback-production.sh` → same `PUBLISH_PORT`  
- Health wait accepts `running:none` so legacy images without HEALTHCHECK (including a retagged `first-calc:pre-shift-work-backup`) can pass rollback health gates  
- Deploy remote checkout: `git checkout --force --detach $SHA`; refuse clone-into-non-empty; **no** `git clean`

Automatic rollback still uses `first-calc:rollback` (tagged from the running container before replace). Owner emergency tag `first-calc:pre-shift-work-backup` remains available; operators may `docker tag first-calc:pre-shift-work-backup first-calc:rollback` before `rollback-production.sh` if the automatic tag is missing.

---

## Scenario B posture (unchanged)

59 combinations, noindex, sitemap exclusion, Shift Work analytics/advertising **disabled**.

---

## Release note

Do **not** deploy until this hotfix SHA has successful CI and explicit owner approval. Do not substitute an unverified tip.
