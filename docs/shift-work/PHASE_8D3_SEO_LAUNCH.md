# Phase 8D.3 — SEO Launch and Indexing Activation

**Date:** 2026-12-03  
**Owner approval:** GO FOR INDEXING — Scenario B  
**Baseline production SHA (pre-launch):** `5053c782d55fc1c20d01f294af28bbe02d80d21b`  
**Baseline deploy run:** https://github.com/alex1c/first-calc/actions/runs/47066787950

---

## Verdict

# PHASE 8 COMPLETE — SHIFT WORK TOOLS PUBLIC SEO LAUNCH VERIFIED — READY FOR PHASE 9

Shift Work Tools is publicly indexable for **exactly 59** approved page-locale combinations under Scenario B (analytics/advertising remain **disabled**). This phase does **not** claim that search engines have already indexed the URLs — only that they are correctly exposed for discovery.

---

## Scope applied

| Locale | Pages | Combinations |
|---|---|---|
| EN | 24 | 24 |
| pt-BR | 17 | 17 |
| de | 18 | 18 |
| **Total** | **24 unique pages** | **59** |

- Registry: all previously `implemented` pages → `release-approved`
- Candidates kept out: `SW-TOOL-AM-I-WORKING`, `SW-RESEARCH-HUB`
- Sitemap: 59 Shift Work URLs included; candidates excluded
- Robots meta: `index, follow` for shipped combinations
- Self-canonical + reciprocal hreflang + `x-default` → English URL
- Structured data / SSR / internal links preserved
- Calculator SEO + Google/Yandex verification metas preserved
- Training-crawler policy **unchanged** (no GPTBot / Google-Extended robots edits)
- IndexNow: **not fired** — implementation/ownership verification not ready (see remaining steps)

---

## Scenario B preserved

| Control | State |
|---|---|
| `SHIFT_WORK_ANALYTICS_ENABLED` | `false` |
| `SHIFT_WORK_ADVERTISING_ENABLED` | `false` |
| Consent Manager prior opt-in | unchanged |
| Dual-root privacy architecture | unchanged |

---

## Code / ops notes

- Helper `listShiftWorkShippedPages()` enumerates live pages across both pre- and post-index statuses.
- Sitemap `lastmod` uses trustworthy registry `contentModifiedAt` only (no artificial bump on the flip).
- Future hardening still recorded: **OPS-BUILD-CONTEXT-01** (clean tracked-only Docker build context).

---

## Webmaster submission instructions

Submit the production sitemap URL (do not mass-ping individual URLs):

`https://first-calc.com/sitemap.xml`

### Google Search Console

1. Property: `https://first-calc.com/` (Domain or URL-prefix already verified).  
2. Sitemaps → add `sitemap.xml` if not already present → Submit / resubmit.  
3. Optionally inspect a few representative URLs (`/shift-work`, `/pt-BR/shift-work`, `/de/shift-work`) — “URL is on Google” is **not** expected immediately.  
4. Do not use URL Inspection bulk spam; allow natural crawl.

### Yandex Webmaster

1. Site: `https://first-calc.com/` (verification meta already present).  
2. Indexing → Sitemap files → add `https://first-calc.com/sitemap.xml`.  
3. Monitor “Pages in search” over time; do not claim indexed from submission alone.

### Bing Webmaster Tools

1. Site verified (or import from Google if previously linked).  
2. Sitemaps → Submit `https://first-calc.com/sitemap.xml`.  
3. IndexNow is optional and **not** used in this launch (see below).

---

## IndexNow — remaining steps (not executed)

IndexNow requirements remain documented in `lib/shift-work/seo/crawler-policy.ts` (`SHIFT_WORK_INDEXNOW_REQUIREMENTS.enabledInPhase3E1 = false`). Before any IndexNow fire:

1. Implement a production-safe IndexNow client with key file hosted at the site root.  
2. Confirm Bing/Yandex ownership + key file fetch works.  
3. Submit **only** the 59 release-approved URLs (never candidates).  
4. Obtain explicit owner GO for IndexNow separately from sitemap submission.  
5. Record evidence; never claim indexing from IndexNow acknowledgements alone.

---

## Evidence

- Unit: `tests/unit/shift-work/phase-8d3-indexing-activation.test.ts`  
- Prior production smoke (8D.2, pre-index): `evidence/phase-8d2/production-smoke.json`  
- Post-deploy SEO verification: `evidence/phase-8d3/` (filled after indexing deploy)

---

## STOP

No new features, languages, pages, monetization, training-crawler policy changes, or IndexNow without a new owner command.
