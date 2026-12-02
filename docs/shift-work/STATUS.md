# Shift Work Tools — Live Status

**Last updated:** 2026-12-02 (Phase 8D.2 prod config hotfix — awaiting CI / owner deploy approval)  
**Update rule:** Agents must refresh this file after each implementation or governance phase before handoff.

---

## Current program state

| Field | Value |
|---|---|
| **Phase** | **PHASE 8D.2 PROD CONFIG HOTFIX — CI GREEN — AWAITING OWNER DEPLOY APPROVAL** |
| **Next** | Owner: controlled deploy of new candidate SHA below (do not deploy superseded `66bff5d…`) |
| **New deploy candidate** | `5053c782d55fc1c20d01f294af28bbe02d80d21b` |
| **CI (exact SHA)** | success — https://github.com/alex1c/first-calc/actions/runs/46928757784 |
| **Prior candidate (superseded)** | `66bff5d00c72508068503411394cadbd5df687f8` — lacked localhost port bind + checkout harden |
| **Hotfix** | [`PHASE_8D2_PROD_CONFIG_HOTFIX.md`](./PHASE_8D2_PROD_CONFIG_HOTFIX.md) — `127.0.0.1:3003:3000`, deploy checkout `--force --detach`, legacy health=`none` OK |
| **Deploy workflow** | **active** (manual `workflow_dispatch` only) |
| **Production** | Still on pre-Shift-Work release until new SHA is explicitly deployed |
| **Shift Work analytics** | **Disabled** |
| **Shift Work advertising** | **Disabled** |
| **Indexability** | Scenario B noindex / sitemap exclusion preserved in code |

**Prior deploy attempts:** SSH fixed; git workspace recovered; deploy of `66bff5d…` not completed before this hotfix. See [`PHASE_8D2_PRODUCTION_DEPLOYMENT.md`](./PHASE_8D2_PRODUCTION_DEPLOYMENT.md).

---

## Agent operating reminder

Do not deploy until the hotfix SHA has successful CI and owner approval. Do not deploy superseded `66bff5d…` after this hotfix lands. No indexing or vendor activation.
