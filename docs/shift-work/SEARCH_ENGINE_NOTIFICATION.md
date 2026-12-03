# Search Engine Notification Procedure (reusable)

**Purpose:** After a production release that changes indexable URLs, notify search engines safely.  
**Applies to:** first-calc.com production only (`https://first-calc.com`).  
**Last updated:** 2026-12-03 (Phase 8D.3)

---

## Preconditions

1. Exact production SHA deployed and healthy.  
2. Indexability verified for the intended URL set (robots meta, canonicals, sitemap membership).  
3. No staging / test / localhost URLs in the set.  
4. No `noindex`, candidate, private, or personalized (`?` / `#` state) URLs.  
5. Owner authorization for IndexNow when submitting URL lists (sitemap UI resubmit may be routine ops).

---

## Step A — Verify discovery surfaces

```bash
curl -sL https://first-calc.com/robots.txt
curl -sL https://first-calc.com/sitemap.xml | findstr /I "Sitemap loc lastmod"
```

Confirm:

- `robots.txt` contains `Sitemap: https://first-calc.com/sitemap.xml`  
- New canonical URLs appear in `sitemap.xml`  
- Excluded/unreleased URLs do **not** appear

Record counts in dated evidence under `docs/shift-work/evidence/…`.

---

## Step B — Sitemap resubmission (required path)

Resubmit **only** `https://first-calc.com/sitemap.xml` in:

1. Google Search Console → Sitemaps  
2. Bing Webmaster Tools → Sitemaps  
3. Yandex Webmaster → Indexing → Sitemap files  

Do **not** call deprecated `ping?sitemap=` endpoints.

---

## Step C — Optional IndexNow (URL list notification)

When authorized and the ownership key file is live:

1. Confirm key file:  
   `curl -sL https://first-calc.com/<key>.txt` returns the key string.  
2. Dry run: `npm run seo:indexnow:dry-run`  
3. Submit: `npm run seo:indexnow:submit`  
4. Archive `docs/shift-work/evidence/.../indexnow-submission.json`  
5. Treat HTTP **200/202** as “notification accepted”, **not** “indexed”.

Shift Work helper builds the approved 59-URL set from the registry (`lib/seo/indexnow.ts`). Future non–Shift Work IndexNow sets need an explicit allowlist and owner GO.

---

## Step D — Optional Google manual Inspection

Use the prepared URL list only for targeted Inspection requests. Prefer sitemap discovery for bulk coverage. Avoid mass automated Inspection.

---

## Step E — Documentation

Update:

- Phase evidence JSON/TXT  
- STATUS / ROADMAP notes if this closes a release gate  
- Never state “indexed” without Search Console / Webmaster confirmation

---

## Forbidden

| Action | Why |
|---|---|
| Deprecated sitemap ping URLs | Retired by engines; unreliable |
| Submitting noindex / candidates | Pollutes discovery; policy violation |
| Staging or localhost hosts | Wrong property / key mismatch |
| Personalized schedule URLs | Privacy + thin/duplicate risk |
| Equating submission with indexing | False SEO claims |

---

## Related code

- `app/robots.ts` — sitemap reference  
- `app/sitemap.ts` — URL emission  
- `lib/seo/indexnow.ts` — IndexNow payload + guards  
- `scripts/submit-indexnow.mjs` — submit CLI  
- `public/<key>.txt` — ownership key file
