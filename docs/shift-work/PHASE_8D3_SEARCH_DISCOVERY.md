# Phase 8D.3 — Search Engine Discovery

**Date:** 2026-12-03  
**Production indexing SHA:** `acb4af3387abb785d8a7e69618c108a72b46b6e2`  
**Discovery tooling + IndexNow deploy SHA:** `652487017ec579fb27dbb3cdae5dd88d78f79a60`  
**Companion:** [`PHASE_8D3_SEO_LAUNCH.md`](./PHASE_8D3_SEO_LAUNCH.md)  
**Reusable procedure:** [`SEARCH_ENGINE_NOTIFICATION.md`](./SEARCH_ENGINE_NOTIFICATION.md)

---

## Verdict

Production sitemap and robots are correct for organic discovery. IndexNow ownership key is live; **59** release-approved Shift Work canonicals were submitted to `api.indexnow.org` and accepted with HTTP **202**.

**Do not claim pages are indexed** solely because sitemap/IndexNow submission succeeded.

---

## 1. Production sitemap verification

Evidence: [`evidence/phase-8d3/sitemap-robots-verification.json`](./evidence/phase-8d3/sitemap-robots-verification.json)

| Check | Result |
|---|---|
| Shift Work canonical URLs in sitemap | **59** |
| Exact match vs approved registry set | **yes** (0 missing / 0 extra) |
| Candidate leak (`am-i-working`, `/research`) | **0** |
| Total sitemap URLs (SW + existing eligible) | **388** (59 SW + 329 other) |
| `robots.txt` Sitemap directive | `Sitemap: https://first-calc.com/sitemap.xml` |

---

## 2. Google Search Console — manual indexing URL list

Exact list (one URL per line):  
[`evidence/phase-8d3/gsc-manual-indexing-urls.txt`](./evidence/phase-8d3/gsc-manual-indexing-urls.txt)

Use in GSC **URL Inspection → Request indexing** only for intentional spot checks. Prefer sitemap resubmission for bulk discovery. Do not automate mass Inspection abuse.

---

## 3. IndexNow integration

| Item | Value |
|---|---|
| Key | `ccec5f8107f847f5ff76b6e34b597b0e` |
| Key file | `public/ccec5f8107f847f5ff76b6e34b597b0e.txt` → `https://first-calc.com/ccec5f8107f847f5ff76b6e34b597b0e.txt` |
| Endpoint | `https://api.indexnow.org/indexnow` (shared multi-engine; **not** deprecated sitemap ping) |
| URL source | `lib/seo/indexnow.ts` → only `release-approved` + sitemap-eligible |
| Submit script | `npm run seo:indexnow:submit` (`scripts/submit-indexnow.mjs`) |
| Dry run | `npm run seo:indexnow:dry-run` |

Guards refuse: non-production origins, candidates, query/hash personalization, staging hosts.

Payload snapshot: [`evidence/phase-8d3/indexnow-url-list.json`](./evidence/phase-8d3/indexnow-url-list.json)  
Live submission: [`evidence/phase-8d3/indexnow-submission.json`](./evidence/phase-8d3/indexnow-submission.json)

| Field | Result |
|---|---|
| Key file HTTP | **200** (`ccec5f8107f847f5ff76b6e34b597b0e`) |
| Submitted at (UTC) | `2026-12-03T17:02:17.398Z` |
| Endpoint status | **202 Accepted** |
| URL count | **59** |
| Meaning | Notification accepted — **not** proof of indexing |

---

## 4. Webmaster sitemap resubmission instructions

### Google Search Console

1. Property `https://first-calc.com/`  
2. **Sitemaps** → submit / resubmit `https://first-calc.com/sitemap.xml`  
3. Optional: URL Inspection on a few hubs from the manual list  
4. Wait for crawl; do not equate “submitted” with “indexed”

### Bing Webmaster Tools

1. Verified site `https://first-calc.com/`  
2. **Sitemaps** → submit / resubmit `https://first-calc.com/sitemap.xml`  
3. IndexNow (api.indexnow.org) complements sitemap; check IndexNow reports if available

### Yandex Webmaster

1. Verified site `https://first-calc.com/`  
2. **Indexing → Sitemap files** → add/resubmit `https://first-calc.com/sitemap.xml`  
3. IndexNow via the shared endpoint may notify Yandex; still keep the sitemap authoritative

---

## 5. Deprecated practices (forbidden)

- Google/Bing legacy sitemap ping endpoints (`ping?sitemap=…`) — **do not use**  
- Submitting noindex, staging, private, personalized, or candidate URLs  
- Claiming successful indexing from HTTP 200/202 alone

---

## STOP

Scenario B vendors remain off. Training-crawler policy unchanged.
