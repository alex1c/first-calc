# Phase 6B — International Localization Architecture

**Status:** PHASE 6B COMPLETE — READY FOR OWNER ACCEPTANCE  
**Date:** 2026-12-01  
**Branch:** `feature/shift-work-tools`  
**Worktree:** `D:\petProject\first-calc-shift-work`  
**Baseline:** `744f7ce44fdf71cec5e91ac501ae4ee0b5a31453`  
**Authority:** Owner Phase 6B brief; Option B (pt-BR + de before first release); Phase 6A plan  

This phase implements **reusable localization infrastructure**. It does **not** mass-translate production content, publish incomplete locale pages, add unverified presets, commit/push, merge, deploy, or index.

---

## 1. Owner decision reconciliation

| Item | Outcome |
|---|---|
| Option B | **Approved** — expand Phase 6 to include **pt-BR** and **de** before first production release |
| D-20261127-03 | **Superseded for pt-BR/de timing only** (historical English-first remains). See D-20261201-26 |
| Phase order | 6A → **6B (this)** → 6C EN/AU → 6D pt-BR → 6E de → 6F quality gate → 7 → 8 → 9 |
| First-release targets | EN: all **24** pages; pt-BR ≈15–20; de ≈15–20 (estimates, not quotas) |
| Deferred | fr, es (Shift Work), pl, it, ru/tr/hi Shift Work |

---

## 2. URL and routing strategy

### Conventions

| Locale | Public URL shape | Notes |
|---|---|---|
| `en` | `/shift-work/...` | **Preserved** — no `/en` |
| `pt-BR` | `/pt-BR/shift-work/...` | Middleware-routable; **404 until registry `availableLocales`** |
| `de` | `/de/shift-work/...` | Same |
| Site chrome (`ru`/`es`/`tr`/`hi`) | unchanged | Shift Work stays unavailable (404) |

### Architecture split (avoid site-wide fallout)

| Set | Members | Used for |
|---|---|---|
| `siteLocales` | en, ru, es, tr, hi | Language switcher, sitemap catalogs, calculator content locales, i18n chrome parity |
| `shiftWorkMarketLocales` | pt-BR, de | Shift Work national markets |
| `locales` (union) | both | Middleware + App Router `[locale]` |

**Stable page IDs** (`SW-*`) remain the hreflang equivalence key. Optional `localeRoutes` may override pathnames per locale under `/shift-work` without changing IDs. App Router files still use English segments; alternate slugs are registry-ready for a future rewrite layer.

### Partial coverage

`requireImplementedShiftWorkLocale(pageId, locale)` gates every implemented page. Incomplete market locales are **notFound** — never silent EN HTML on a localized URL.

---

## 3. Translation architecture

### Reused site infrastructure

- `loadNamespaces` / `createT` / `useClientT` (EN fallback visible as key, not silent empty)
- Namespace files under `locales/<locale>/…`
- Privacy hard navigation for language switches away from Shift Work

### Shift Work contracts (`lib/shift-work/i18n/`)

| Module | Role |
|---|---|
| `contracts.ts` | Required UI sections + per-page section maps |
| `completeness.ts` | Key diff / page completeness gates |
| `export-copy.ts` | Locale-aware PDF/CSV/share labels |
| `format.ts` | Intl dates, weekdays, numbers, durations |
| `week-start.ts` | Locale defaults + explicit preference |
| `routes.ts` / `access.ts` / `locales.ts` | Paths + gates + catalogs |

Namespaces: `shift-work/ui` (existing EN), `shift-work/seo` (EN stub). **No mass pt-BR/de production dictionaries** in 6B — fixtures under `tests/fixtures/shift-work/i18n/` only.

SSR loaders: `loadShiftWorkUiDictionary`, `loadShiftWorkSeoDictionary`, `loadShiftWorkPageDictionaries` — dictionaries available before hydration when pages pass `initialDict`.

---

## 4. Formatting and week-start

- Display-only `Intl` helpers; civil dates / TZ / schedule IDs remain locale-independent.
- **Do not** infer schedule timezone from language.
- Locale defaults: `en` → Sunday (0); `pt-BR`/`de` → Monday (1).
- Explicit `preferences.weekStart` + `weekStartSource` in persistence; language change never overwrites `explicit`.
- Domain `createScheduleFromPreset` default remains Monday for backward compatibility; UI should call `resolveWeekStartForNewSchedule` when seeding new schedules (wired in later phases).

---

## 5. SEO / AEO / GEO

- `buildShiftWorkLanguageAlternates` — reciprocal maps; BCP 47 keys; **no fake EN** for national-only clusters; **x-default omitted** when EN absent.
- Self-canonical via `resolveShiftWorkLocaleUrl`.
- Open Graph locale via `toOpenGraphLocale`.
- Breadcrumbs locale-aware (`resolveShiftWorkLocalePath`).
- Sitemap: site pages use **`siteLocales` only**; Shift Work entries use `availableLocales` + path overrides; still empty while unreleased.
- All 24 EN pages remain **noindex** / sitemap-excluded until release gate.

---

## 6. Persistence, export, privacy

| Concern | 6B posture |
|---|---|
| Storage key | Unchanged `first-calc.shift-work.v1.workspace` (locale-independent) |
| Backups | Schema accepts optional week-start prefs; older backups valid |
| Export | `buildExportModel` accepts `uiDictionary`; legend from `resolveShiftWorkExportCopy`; public locale-aware source URL |
| ICS/CSV machine fields | Unlocalized timestamps/UIDs; CSV injection guards unchanged |
| PDF font | Self-hosted `public/fonts/NotoSans-Regular.ttf` (DE/pt-BR coverage from 5B spike) |
| Privacy | All Shift Work routes stay under `(privacy)`; Metrika/ads still excluded; hard nav boundary preserved |

---

## 7. Market calculation boundaries

**No new national presets in 6B.** Brazilian 12x36 / 6x1 / local 5x2 and German complex patterns remain **blocked** pending validation (6D/6E research INCLUDE). Schedule arithmetic must not imply labor-law compliance.

---

## 8. Verification (this phase)

| Check | Result |
|---|---|
| Unit full suite | **431** passed (includes **20** Phase 6B localization tests) |
| Playwright Phase 5A–5E | **21** passed |
| Playwright 3E.2A SEO surface sample | **8** passed |
| Playwright 3E.3 (after DOT copy assertion align) | green on re-run of fixed compare test; prior suite 93/95 before assertion fix |
| `tsc --noEmit` | pass |
| `npm run lint` | pass (pre-existing unescaped-entity warnings only) |
| `npm run i18n:validate` | pass (pre-existing chrome warnings only) |
| `npm run build` | pass |

---

## 9. Remaining work (not 6B)

| Phase | Work |
|---|---|
| **6C** | EN completeness + Australian FIFO editorial adaptation |
| **6D** | Genuine pt-BR dictionaries + ~15–20 pages + registry availability |
| **6E** | Genuine de dictionaries + ~15–20 pages |
| **6F** | Consolidated localization quality gate |
| Market validation | 12x36 / Kontischicht presets only after verified sources |

---

## 10. Decisions still needing owner input

1. Exact first-wave page lists for pt-BR and de (within 15–20 estimate).  
2. Whether any localized slugs ship in 6D/6E or keep English path segments.  
3. When to productize week-start control in calendar UI.  
4. National preset INCLUDE spikes (BR/DE) — separate from architecture.  
5. Whether market locales ever appear in the global language switcher before chrome dictionaries exist.

---

**STATUS: PHASE 6B COMPLETE — READY FOR OWNER ACCEPTANCE**
