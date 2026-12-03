# Phase 8D.3 — SEO Launch and Indexing Activation

**Date:** 2026-12-03  
**Owner approval:** GO FOR INDEXING — Scenario B  
**Decision:** D-20261203-01  
**Production SHA:** `acb4af3387abb785d8a7e69618c108a72b46b6e2`  
**CI:** https://github.com/alex1c/first-calc/actions/runs/47080993423 (`success`)  
**Deploy:** https://github.com/alex1c/first-calc/actions/runs/47082487925 (`success`)  
**PR:** https://github.com/alex1c/first-calc/pull/18

---

## Verdict

# PHASE 8 COMPLETE — SHIFT WORK TOOLS PUBLIC SEO LAUNCH VERIFIED — READY FOR PHASE 9

Shift Work Tools is publicly **indexable** for exactly **59** approved page-locale combinations under Scenario B. Search engines have been given a correct sitemap discovery path. This phase does **not** claim that URLs are already indexed in Google/Yandex/Bing.

---

## Scope live in production

| Locale | Pages | Combinations | Posture |
|---|---|---|---|
| EN | 24 | 24 | `release-approved`, indexable |
| pt-BR | 17 | 17 | `release-approved`, indexable |
| de | 18 | 18 | `release-approved`, indexable |
| **Total** | **24** | **59** | Candidates excluded |

Excluded candidates: `SW-TOOL-AM-I-WORKING`, `SW-RESEARCH-HUB`.

---

## Deploy verification

| Check | Result |
|---|---|
| Detached HEAD | `acb4af3387abb785d8a7e69618c108a72b46b6e2` |
| Build context | Successful Docker build (no parallel-route conflict) |
| Health | `healthy` |
| Bind | `127.0.0.1:3003->3000/tcp` |
| Rollback tag | `first-calc:rollback` ← prior `sha256:e983295caa50daf90a1306ad9d29b2150898f62245153b95c9b682ab8f150da6` |
| Prior backup image | `first-calc:pre-shift-work-backup` retained from 8D.2 |

Clean tracked-only build-context hardening remains backlog **OPS-BUILD-CONTEXT-01**.

---

## Post-deploy SEO verification

Evidence: [`evidence/phase-8d3/post-deploy-seo.json`](./evidence/phase-8d3/post-deploy-seo.json)

| Check | Result |
|---|---|
| 59 combinations HTTP 200 | **59/59** |
| Robots indexable (no `noindex`) | **59/59** |
| Self-canonical | **59/59** |
| hreflang en + x-default | **59/59** |
| JSON-LD present | **59/59** |
| `first-calc-tracking=disabled` | **59/59** |
| Privacy surface `shift-work` | **59/59** |
| Active vendor script src | **none** |
| Sitemap Shift Work URLs | **59** |
| Candidate sitemap leak | **0** |
| Homepage / calculators | **200** |
| Google / Yandex verification meta | **present** |

---

## Scenario B preserved

| Control | State |
|---|---|
| `SHIFT_WORK_ANALYTICS_ENABLED` | `false` |
| `SHIFT_WORK_ADVERTISING_ENABLED` | `false` |
| Consent Manager prior opt-in | unchanged |
| Dual-root privacy architecture | unchanged |
| GPTBot / Google-Extended robots | **unchanged** (no apply) |

---

## Webmaster sitemap submission instructions

Submit (or resubmit) only:

`https://first-calc.com/sitemap.xml`

### Google Search Console

1. Open the verified `https://first-calc.com/` property.  
2. Sitemaps → submit / resubmit `sitemap.xml`.  
3. Optionally URL-inspect a few hubs (`/shift-work`, `/pt-BR/shift-work`, `/de/shift-work`).  
4. Do not mass-inspect or claim “indexed” from eligibility alone.

### Yandex Webmaster

1. Open the verified site.  
2. Indexing → Sitemap files → add `https://first-calc.com/sitemap.xml`.  
3. Monitor discovery over time.

### Bing Webmaster Tools

1. Open the verified site (or import verification).  
2. Sitemaps → submit `https://first-calc.com/sitemap.xml`.  
3. IndexNow remains optional and **not** used in this launch.

---

## IndexNow — remaining steps (not executed)

`SHIFT_WORK_INDEXNOW_REQUIREMENTS.enabledInPhase3E1` remains `false`.

1. Implement production IndexNow client + root key file.  
2. Verify ownership fetch for Bing/Yandex.  
3. Submit only the 59 release-approved URLs.  
4. Obtain a separate owner GO.  
5. Record evidence; do not equate IndexNow ACK with indexing.

---

## STOP

Phase 8 is complete for Scenario B public SEO launch.  
No IndexNow. No vendor activation. No training-crawler policy change. No new features/languages/pages without a Phase 9 / separate owner command.
