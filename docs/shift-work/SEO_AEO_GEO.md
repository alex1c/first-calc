# Shift Work Tools — SEO, AEO & GEO Posture

**Status:** Phase 3E.1 — architecture foundation (review)  
**Normative route catalog (Phase 0C):** `SHIFT_WORK_PHASE0C_SEO_MAP.md`  
**Architecture report:** [`PHASE_3E1_SEO_ARCHITECTURE.md`](./PHASE_3E1_SEO_ARCHITECTURE.md)  
**Code registry:** `lib/shift-work/seo/`  
**Research package:** [`RESEARCH.md`](./RESEARCH.md) + full MD under `research/`  
**Site SEO patterns:** `docs/SEO.md`

---

## Definitions (working)

| Term | Meaning for this program |
|---|---|
| **SEO** | Classic search: unique indexable pages, metadata, internal links, sitemap/robots, intent match |
| **AEO** | Answer Engine Optimization: clear, verifiable statements answer engines can cite |
| **GEO** | Generative Engine Optimization: original, reproducible, crawlable content preferred by generative systems |

---

## Non-negotiables

1. **Product before pages** — ecosystem tool first; SEO reveals verified calculations.  
2. **No thin pages** — distinct intent + unique copy + verified presets (or hub/methodology utility).  
3. **No invented metrics** — keyword volumes/KD/traffic only if deposited research cites a reliable source (current package: qualitative only).  
4. **English canonical URLs omit `/en`**; other locales use `/<locale>`.  
5. **Hreflang only for real equivalents**; national-only pages must not invent fake EN URLs; **x-default omitted** when no EN equivalent exists (`buildShiftWorkLanguageAlternates`, Phase 6B).  
6. **Privacy / noindex** on personal schedule UI until an explicit approved release/indexing gate.  
7. **Original engine-backed claims** preferred over scraped competitor copy.  
8. **Share the tool**, not personal schedule URLs.  
9. Research findings / hypotheses / proposed opportunities / approved scope remain distinguishable.

---

## Current runtime posture

| Surface | Indexing posture | Rationale |
|---|---|---|
| `/shift-work` (EN) | **noindex** (release-controlled) | Until release gate |
| `/shift-work/calendar` | **noindex** (release-controlled; primary organic candidate) | Not permanently `never` |
| Nested schedules / methodology / 2027 | **noindex** until implemented + release-approved | Privacy root; independent of indexing |
| Standalone Am I Working | **Deferred** | Integrated lookup remains in calendar |

Do not flip to `index,follow` without owner approval and quality gates (3E.3 / 3F).  
**URL architecture:** nested topical (approved). **Privacy root:** all Shift Work routes until Phase 7.  
**Locales (Phase 6B / Option B):** EN paths preserved; future pt-BR/de under `/pt-BR/shift-work/…` and `/de/shift-work/…` with registry partial coverage. Site sitemap catalogs stay on `siteLocales` only — market locales do not auto-publish unrelated calculators.

---

## First SEO cluster candidates (18) — Phase 3D.2

**Classification:** candidates — **not** an unconditional publication quota.

| # | Candidate path | Notes |
|---|---|---|
| 1 | `/shift-work` | Hub |
| 2 | `/shift-work/calendar` | Primary interactive tool |
| 3 | `/shift-work/calendar-2027` | Seasonal 2027 opportunity; unique year content required |
| 4 | `/shift-work/schedules` | Pattern index |
| 5 | `/shift-work/schedules/2-on-2-off` | Verified pattern candidate |
| 6 | `/shift-work/schedules/3-on-3-off` | Verified pattern candidate |
| 7 | `/shift-work/schedules/4-on-4-off` | Verified pattern candidate |
| 8 | `/shift-work/schedules/5-on-2-off` | Verified pattern candidate |
| 9 | `/shift-work/schedules/7-on-7-off` | Verified pattern candidate |
| 10 | `/shift-work/schedules/14-on-14-off` | Verified pattern candidate |
| 11 | `/shift-work/schedules/21-on-21-off` | Verified pattern candidate |
| 12 | `/shift-work/schedules/28-on-28-off` | Verified pattern candidate |
| 13 | `/shift-work/schedules/24-48` | Fire/EMS style pattern candidate |
| 14 | `/shift-work/schedules/48-96` | Fire/EMS style pattern candidate |
| 15 | `/shift-work/schedules/24-72` | Fire/EMS style pattern candidate |
| 16 | `/shift-work/tools/am-i-working` | Date lookup tool/landing candidate |
| 17 | `/shift-work/methodology` | Trust / AEO asset |
| 18 | `/shift-work/compare-schedules` | **Standard verified pattern comparison** — **not** personal two-schedule Days Off Together |

### Additional future candidate (not in the 18)

- `/shift-work/research` — original-research section candidate (engine-generated datasets / reports).

### Architecture confirmation required (open)

Phase 0C SEO Map used flatter paths (e.g. `/shift-work/4-on-4-off`, `/shift-work/am-i-working`, `/shift-work/days-off-together`).  
Nested `/schedules/…` and `/tools/…` from Deep Research / this candidate list **must be confirmed against Phase 0C** in Phase **3E.1** before implementation. Do not ship both conflicting trees.

---

## Unverified quantitative claims

Quantitative keyword volumes, competitor traffic, and backlink profiles remain **unverified**. Competitive feature observations and qualitative intent clusters from the 2026-11-28 package are usable as planning inputs, not as invented metrics.

---

## AEO / GEO readiness checklist (Phase 7 / 8 / 3F)

- [ ] One clear H1 per indexable page  
- [ ] Verifiable claims tied to engine behavior  
- [ ] Crawlable HTML (critical content not client-only)  
- [ ] Stable canonicals and reciprocal alternates where pages exist  
- [ ] Original reproducible examples  
- [ ] No PII in public HTML, URLs, or analytics payloads  
- [ ] Internal links between hub, patterns, methodology, and tool  

---

## Phase gates

| Work | When |
|---|---|
| Deep research deposit | **3D.2 COMPLETE** |
| SEO Architecture | **3E.1** (proposed) |
| English content cluster | **3E.2** (proposed) |
| Internal SEO quality gate | **3E.3** (proposed) |
| Final SEO acceptance | **3F** (proposed) |
| Metadata / sitemap / safe analytics / ads | Phase 7 |
| IndexNow | Only after approved publish — not in 3D.2 |
