# Phase 8C — Independent Release Audit (Historical Record)

**Audit date:** 2026-12-02  
**Audited RC (immutable):** `bece09f7acfa2f61d05ac888af13b2bfd6fe7bac`  
**Tip at audit close:** `8924d454da5c69c57c8685a1ff16198bdf410021`  
**Temporary audit workspace:** `%TEMP%\first-calc-8c-846494f6` (disposable)  
**Essential retained evidence:** [`evidence/phase-8c/`](./evidence/phase-8c/)

> Historical conclusions below are preserved for governance.  
> Remediation is recorded separately in [`PHASE_8C1_RELEASE_REMEDIATION.md`](./PHASE_8C1_RELEASE_REMEDIATION.md).  
> **Do not rewrite this verdict after remediation.**

---

## Independent verdict (historical)

# NO-GO for production deployment

**Product / Scenario B privacy:** PASS — no identified blocking product defects for the Shift Work release candidate under Scenario B (analytics/ads off, prior opt-in, dual-root).  
**Production release operations:** **NO-GO** until P1 controlled immutable deploy and P2 rollback + breadcrumb defects are remediated.

---

## Findings

| ID | Severity | Finding | Evidence |
|---|---|---|---|
| **P1** | Blocking (deploy) | Automatic deploy on successful CI for `main` via `workflow_run`; server reset to moving `origin/main`; no exact-SHA pin; `workflow_dispatch` also redeployed tip | `.github/workflows/deploy.yml` at RC; `scripts/deploy-production.sh` pruned images after success |
| **P2** | Blocking (ops) | No reliable previous-version restore; `docker image prune -f` after healthy deploy; no deploy-state / rollback tag | `scripts/deploy-production.sh` |
| **P2** | Blocking (SEO UX) | DE/pt-BR Home crumbs linked to `/de` and `/pt-BR`, which 404 (market locales are not `siteLocales` homepage locales) | `spot-results.json`, `de-home-404.png`, `independent-results.json` BreadcrumbList `item: …/de` / `…/pt-BR` |
| **NB** | Non-blocking (platform) | Percentage calculator HTML `step=1` rejects fractional input `12.5` (`stepMismatch`) while API still computes | `calculator-smoke.json`, route `/calculators/math/percentage-of-a-number` |

---

## Independent test results (snapshot)

| Check | Result |
|---|---|
| Unit / tsc / lint / build on audited tree | Exercised in temp workspace (see retained logs if needed) |
| Playwright Shift Work freeze package | **233 / 233** (`freeze-report-summary.json` / `playwright-results.json`) |
| 59 combinations SSR spot / independent crawl | 200 + noindex samples retained in `independent-results.json` |
| Scenario B privacy probe | Shift Work calendar vendor-free after tracked consent (`privacy-independent.json`) |
| DE Home via breadcrumb | **404** page content captured (`de-home-404.png`, `spot-results.json`) |
| Calculation fixtures (selected presets) | Matches expected starts/hours (`math.json`) |
| Percentage fractional UI | `valid:false`, `stepMismatch:true` for `12.5` |

---

## Explicit non-claims

- Audit did **not** perform production SSH deploy or production rollback.  
- Training-crawler policy was not changed.  
- Indexing / vendor activation remained off.

---

## Retention note

Essential JSON/PNG evidence was copied into `docs/shift-work/evidence/phase-8c/` before relying on the disposable TEMP directory. Large Playwright HTML reports were not duplicated.
