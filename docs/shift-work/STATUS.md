# Shift Work Tools — Live Status

**Last updated:** 2026-12-03 (Phase 8 complete — public SEO launch verified)  
**Update rule:** Agents must refresh this file after each implementation or governance phase before handoff.

---

## Current program state

| Field | Value |
|---|---|
| **Phase** | **PHASE 8 COMPLETE — SHIFT WORK TOOLS PUBLIC SEO LAUNCH VERIFIED — READY FOR PHASE 9** |
| **Next** | Complete IndexNow live submit + docs checkpoint; then Phase 9 owner brief. Training-crawler / SW vendors still separate GO |
| **Production SHA** | `acb4af3387abb785d8a7e69618c108a72b46b6e2` |
| **CI (exact SHA)** | success — https://github.com/alex1c/first-calc/actions/runs/47080993423 |
| **Deploy run** | success — https://github.com/alex1c/first-calc/actions/runs/47082487925 |
| **Indexable scope** | EN 24 + pt-BR 17 + de 18 = **59** (candidates excluded) |
| **Sitemap** | 59 Shift Work URLs present |
| **Scenario B** | Analytics **off**; advertising **off** |
| **IndexNow** | Integration in Phase 8D.3 search discovery (submit after key file deploy) |
| **Training crawlers** | Unchanged |
| **Port bind** | `127.0.0.1:3003->3000/tcp` |
| **Rollback** | `first-calc:rollback` preserved from prior image |

**Evidence:** [`PHASE_8D3_SEO_LAUNCH.md`](./PHASE_8D3_SEO_LAUNCH.md) · [`evidence/phase-8d3/post-deploy-seo.json`](./evidence/phase-8d3/post-deploy-seo.json)

---

## Agent operating reminder

Do not claim search engines have indexed these URLs — only that they are correctly indexable and submitted via sitemap instructions. No IndexNow / vendor / training-crawler changes without a new owner command.
