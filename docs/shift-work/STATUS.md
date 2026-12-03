# Shift Work Tools — Live Status

**Last updated:** 2026-12-03 (Phase 8D.3 search discovery closeout — IndexNow submitted)  
**Update rule:** Agents must refresh this file after each implementation or governance phase before handoff.

---

## Current program state

| Field | Value |
|---|---|
| **Phase** | **PHASE 8 COMPLETE — SHIFT WORK TOOLS PUBLIC SEO LAUNCH VERIFIED — READY FOR PHASE 9** |
| **Next** | Phase 9 owner brief. Training-crawler / SW vendors still separate GO |
| **Production SHA** | `652487017ec579fb27dbb3cdae5dd88d78f79a60` |
| **CI (exact SHA)** | success — https://github.com/alex1c/first-calc/actions/runs/47154683867 |
| **Deploy run** | success — https://github.com/alex1c/first-calc/actions/runs/47156798517 |
| **Indexable scope** | EN 24 + pt-BR 17 + de 18 = **59** (candidates excluded) |
| **Sitemap** | 59 Shift Work URLs present |
| **Scenario B** | Analytics **off**; advertising **off** |
| **IndexNow** | **Submitted** 2026-12-03 — api.indexnow.org HTTP **202** for 59 URLs (notification accepted ≠ indexed) |
| **Training crawlers** | Unchanged |
| **Port bind** | `127.0.0.1:3003->3000/tcp` |
| **Rollback** | `first-calc:rollback` preserved from prior image |

**Evidence:** [`PHASE_8D3_SEO_LAUNCH.md`](./PHASE_8D3_SEO_LAUNCH.md) · [`PHASE_8D3_SEARCH_DISCOVERY.md`](./PHASE_8D3_SEARCH_DISCOVERY.md) · [`evidence/phase-8d3/indexnow-submission.json`](./evidence/phase-8d3/indexnow-submission.json)

---

## Agent operating reminder

Do not claim search engines have indexed these URLs — only that they are correctly indexable and that sitemap/IndexNow notifications were accepted. No vendor / training-crawler changes without a new owner command.
