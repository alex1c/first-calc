# Phase 3E.1 — SEO, AEO & GEO Architecture Report

**Status:** FINALIZED — owner decisions applied (Checkpoint #5)  
**Date:** 2026-11-28  
**Branch tip expected at start:** `467099b79bdf8602053c88073e88bf800a224838`  
**Classification:** Architecture foundation. See DECISIONS D-20261128-11…16 for approvals.

---

## 1. Existing SEO infrastructure audit

### Findings (reuse)

| Capability | Location | Shift Work use |
|---|---|---|
| Dual root layouts | `app/(privacy)` / `app/(tracked)` | Privacy isolation for personal schedules |
| Canonical / locale URLs | `lib/site-url.ts` | Reused by `buildShiftWorkPageMetadata` |
| Hreflang helpers | `languageAlternates`, `localizedContentMetadata` | EN-only initially |
| Sitemap builder | `app/sitemap.ts` | Extended with registry-gated `shift-work` group |
| Robots | `app/robots.ts` | Unchanged; staging kill-switch preserved |
| Breadcrumb + JSON-LD patterns | `lib/navigation/breadcrumbs.ts`, `components/schema/*` | Mirrored by Shift Work pure builders |
| Preset catalog | `lib/shift-work/domain/presets/catalog.ts` | Validates pattern page preset IDs |

### Gaps / risks addressed in 3E.1

| Gap | Mitigation |
|---|---|
| No page registry | `lib/shift-work/seo/registry.ts` |
| Hub/calendar metadata ad-hoc | Wired to registry metadata builder (still noindex) |
| Candidates could leak to sitemap | Eligibility requires `release-approved` |
| Nested vs flat URL conflict | Documented proposal; no disputed routes implemented |
| Privacy vs future indexable landings | `privacySurface` field + open owner decision |
| AI Search SSR readiness | `ssr-foundation.ts` contracts; no AI-only pages |

### Live runtime today

- `/shift-work` and `/shift-work/calendar` remain under `(privacy)` with **noindex**.
- No Metrika / Webvisor / ads on privacy layout.
- No Shift Work sitemap entries (zero release-approved pages).

---

## 2. URL structure (**approved**)

Owner-approved **nested topical architecture** (D-20261128-11). Phase 0C flats retained only as `phase0cFlatRoute` history:

```
/shift-work
/shift-work/calendar                 (preserve; personal tool)
/shift-work/calendar-2027
/shift-work/schedules
/shift-work/schedules/[verified-pattern]
/shift-work/tools/[tool]
/shift-work/methodology
/shift-work/compare-schedules
/shift-work/research                 (future hub)
/shift-work/research/[study]         (future)
/shift-work/firefighter|nurse|fifo   (Phase 4)
/shift-work/guides/[guide]           (later)
```

**Compatibility notes**

- Preserve live `/shift-work` and `/shift-work/calendar`.
- No `/en` prefixes.
- Phase 0C flat paths stored as `phase0cFlatRoute` for redirect planning only.
- Pattern slug `24-48` maps to preset id `24-on-48-off` (and similar).
- `compare-schedules` = standard verified pattern comparison ≠ personal Days Off Together.
- **Do not implement disputed public URL changes before owner approval.**

### Maintainability evaluation (summary)

| Criterion | Nested | Flat (0C) |
|---|---|---|
| Navigation / IA | Clear topical buckets | Shorter URLs |
| Collisions | Lower among patterns vs tools | Higher as catalog grows |
| Localization | Easy national subsets under buckets | Also workable |
| Privacy boundary | Calendar stays `/calendar`; landings can move to tracked | Same if split carefully |
| Scalability | Better for research/guides/professions | Harder long-term |

**Decision:** nested is canonical. Add redirects from any previously published flats if ever shipped.

---

## 3. Registry design

Module: `lib/shift-work/seo/*`

| Field | Purpose |
|---|---|
| `id` | Stable page ID |
| `route` | Proposed/live pathname |
| `pageType` | hub/tool/pattern/… |
| `primaryIntent` | Search intent |
| `verifiedPresetId` | Domain preset link |
| `availableLocales` | EN-only now |
| `releaseStatus` | candidate / implemented / release-approved |
| `indexabilityPolicy` | never / after-release-gate / year-conditional |
| `hreflangPolicy` | en-only (initial) |
| metadata keys + fallbacks | Titles/descriptions |
| `relatedPageIds` | Internal linking |
| breadcrumb parent/label | Hierarchy |
| `year` / `contentRevision` | Annual lifecycle |
| `privacySurface` | privacy / tracked / undecided |
| `firstClusterCandidate` | Marks the documented 18 |

**Distinctions enforced**

- Candidates ∉ public nav, sitemap, indexable metadata.
- Implemented hub/calendar exist but remain noindex.
- Release-approved is required before sitemap/index.

First **18** cluster candidates registered as planning data; `/shift-work/research` registered as extra future candidate.

---

## 4. Metadata and indexability contracts

`buildShiftWorkPageMetadata`:

- Title, description, canonical (`localeUrl`)
- robots noindex unless `isShiftWorkIndexable`
- Open Graph + Twitter summary
- en-only hreflang / x-default when policy is `en-only`

Sitemap: `listSitemapEligibleShiftWorkPages()` only — currently **empty**.

Personal state / arbitrary year query params are forbidden in indexable URLs (policy; no such routes added).

---

## 5. SSR and structured-data strategy

- Public H1, definitions, methodology, engine HTML tables, breadcrumbs, internal links, assumptions → **server**.
- Interactive calendar / editors → **client islands**.
- JSON-LD builders: BreadcrumbList, WebApplication (tools/hub), Article (methodology/research/guides).
- No fabricated ratings/reviews; no special AI schema; no Markdown mirrors.
- Original research figures must come from verified domain calculations (3E.2+).

---

## 6. Annual page lifecycle (**proposal**)

Encoded in `SHIFT_WORK_ANNUAL_LIFECYCLE_POLICY` + `year-conditional` pages:

- Evergreen `/shift-work/calendar` permanent.
- Useful year pages may coexist (e.g. 2027).
- Historical years remain while useful.
- New year pages need explicit owner approval.
- No mass year URL generation.
- No artificial lastmod.
- No year-only redirects/canonical collapse.

Registry support: `year`, `indexabilityPolicy`, `contentRevision`.

---

## 7. Search and training crawler policy (**proposal**)

Documented in `crawler-policy.ts`:

| Bot | Intent |
|---|---|
| Googlebot / Bingbot / OAI-SearchBot / PerplexityBot | Allow for search after release gate |
| GPTBot / Google-Extended | Owner decision (training ≠ search) |

IndexNow: **not** in 3E.1; requirements recorded for release stage.

Locally unverifiable: production WAF/CDN bot challenges and live header behavior.

Current `app/robots.ts` unchanged (do not weaken protections).

---

## 8. International localization strategy

- English-first; `availableLocales: ['en']`.
- Future pt-BR / de as national subsets without fake EN equivalents.
- `hreflangPolicy: 'national-only'` reserved; helpers must not emit nonexistent EN x-default (Phase 6 adaptation still required site-wide).
- No new languages in 3E.1.

---

## 9. Privacy guarantees

- Privacy layout isolation preserved.
- Hub + calendar metadata remain noindex.
- No Metrika / Webvisor / ads reintroduced on privacy surface.
- No personal schedules in URLs, metadata, or JSON-LD.
- Phase 7 remains mandatory analytics/monetization review.
- Sitemap emits no Shift Work URLs until release-approved.

---

## 10. Test evidence

See `tests/unit/shift-work/seo-registry.test.ts` plus existing privacy surface tests.

Covered: registry consistency, unique IDs/routes, release-state, canonical/robots, sitemap exclusion, locale alternates, breadcrumbs, JSON-LD serialization, candidate exclusion, SSR stubs, crawler/IndexNow guards.

Commands run in handoff section of STATUS / final report.

---

## 11. Remaining owner decisions

Resolved in finalization: nested URLs; privacy root for all routes; calendar release-controlled indexability; annual lifecycle; Am I Working deferred; search crawlers allow + proposed training opt-outs (not applied yet).

Still open: first indexed page subset timing; when to apply GPTBot/Google-Extended opt-out; 2028 year page timing; named complex preset releasability.

---

## 12. Recommended Phase 3E.2 implementation order

1. Owner GO on nested URLs + layout split.  
2. SSR content templates for hub polish + methodology stub (still noindex).  
3. Schedule index + first verified pattern pages (engine tables) behind noindex until 3E.3/3F.  
4. `calendar-2027` unique year content.  
5. `compare-schedules` (standard patterns) using domain engine.  
6. Internal linking + breadcrumbs UI wiring.  
7. Stop before public indexing; hand to **3E.3** quality gate then **3F**.

---

## Implemented foundation (code)

- `lib/shift-work/seo/**`
- `app/sitemap.ts` registry hook
- Hub/calendar metadata via registry
- Unit tests
- This report + STATUS/ROADMAP/BACKLOG updates
