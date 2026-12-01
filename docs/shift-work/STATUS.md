# Shift Work Tools — Live Status

**Last updated:** 2026-12-01 (GIT CHECKPOINT #17 — Phase 6A/6B architecture committed)  
**Update rule:** Agents must refresh this file after each implementation or governance phase before handoff.

---

## Current program state

| Field | Value |
|---|---|
| **Phase** | **GIT CHECKPOINT #17 COMPLETE** — Phase 6B accepted; Phase **6C** next (EN completeness + AU FIFO) |
| **Next** | Phase 6C English completeness + Australian FIFO adaptation. No pt-BR/de mass translation, merge, deploy, or indexing without owner command. |
| **Branch** | `feature/shift-work-tools` |
| **Worktree** | `D:\petProject\first-calc-shift-work` |
| **Baseline (pre-#17)** | `744f7ce44fdf71cec5e91ac501ae4ee0b5a31453` |
| **Checkpoint #17** | *(recorded after push — feat SHA below)* |
| **Owner decision** | Option B — pt-BR + de in Phase 6 (D-20261201-26); supersedes D-20261127-03 timing only |
| **Privacy root** | All Shift Work routes under `(privacy)` |
| **Indexability** | All **24** EN pages noindex; sitemap excludes Shift Work; pt-BR/de pages **not published** (404 via registry gates) |

**Reports:**  
[`PHASE_6A_LOCALIZATION_PLAN.md`](./PHASE_6A_LOCALIZATION_PLAN.md)  
[`PHASE_6B_LOCALIZATION_ARCHITECTURE.md`](./PHASE_6B_LOCALIZATION_ARCHITECTURE.md)  
[`PHASE_5E_AUDIT_REMEDIATION.md`](./PHASE_5E_AUDIT_REMEDIATION.md)

### Verification (Phase 6B — accepted)

| Check | Result |
|---|---|
| Unit | **431** passed |
| Playwright 5A–5E | **21** passed |
| Playwright 3E.2A SEO surfaces | **8** passed |
| tsc / lint / i18n:validate / build | pass |

---

## Phase 6B delivered (architecture only)

- Locale split: `siteLocales` / `Locale` vs `routingLocales` + `shiftWorkMarketLocales` (`pt-BR`, `de`)  
- Registry partial coverage + page gates; EN URLs preserved  
- Hreflang / x-default national-only helpers; locale-aware breadcrumbs/canonical builders  
- Intl formatting + week-start preference persistence fields  
- Dictionary contracts + completeness helpers; EN `shift-work/seo` stub  
- Export copy interface + locale-aware source URLs  
- Fixtures/tests for pt-BR/de without exposing public pages  

---

## Implemented Shift Work pages (EN) — 24

All remain privacy-isolated, noindex, sitemap-excluded. Market locales routable but **unavailable** until 6D/6E expand `availableLocales`.

---

## Agent operating reminder

**Checkpoint #17** records accepted Phase 6A/6B architecture. Proceed to Phase **6C** per owner brief. Preserve privacy isolation and noindex on all 24 Shift Work pages.
