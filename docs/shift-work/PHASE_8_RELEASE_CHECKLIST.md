# Phase 8A–8B — Release Checklist

**Status:** PHASE 8 COMPLETE — SHIFT WORK TOOLS PUBLIC SEO LAUNCH VERIFIED — READY FOR PHASE 9  
**Companion report:** [`PHASE_8_RELEASE_READINESS.md`](./PHASE_8_RELEASE_READINESS.md)  
**8C audit (historical NO-GO):** [`PHASE_8C_INDEPENDENT_AUDIT.md`](./PHASE_8C_INDEPENDENT_AUDIT.md)  
**8C.1 remediation:** [`PHASE_8C1_RELEASE_REMEDIATION.md`](./PHASE_8C1_RELEASE_REMEDIATION.md)  
**Phase 8 baseline HEAD:** `9e1410d1db3b64d21aac53ce67a9e3b95c70e7f9`  
**Checkpoint #27 immutable RC:** `bece09f7acfa2f61d05ac888af13b2bfd6fe7bac`  
**Tip at 8C.1 start:** `8924d454da5c69c57c8685a1ff16198bdf410021`  
**Checkpoint #28 final immutable RC:** `ce74a4f564678b45d84e34fa8700da994f136773`

Use this checklist for owner go/no-go. Items marked **DONE** were verified in Phase 8. Items marked **OWNER** require explicit approval before action.

---

## A. Governance

- [x] Read AGENTS, strategy, freemium, shift-work STRATEGY/ROADMAP/SEO/RESEARCH/DECISIONS/STATUS/BACKLOG
- [x] Verify local HEAD = origin/feature = expected tip
- [x] Inspect origin/main relationship (main ancestor of feature)
- [x] Preserve Scenario B + D-20261202 decisions
- [x] No unrelated worktree modifications

## B. Inventory

- [x] EN 24 + pt-BR 17 + de 18 = 59
- [x] Candidates excluded (`SW-TOOL-AM-I-WORKING`, `SW-RESEARCH-HUB`)
- [x] All combinations `implemented`, not `release-approved`
- [x] All noindex / sitemap-ineligible
- [x] No unfinished pages in release set

## C. Product QA

- [x] Hub / first visit
- [x] Standard + custom schedules
- [x] Month/year navigation
- [x] Overrides / overnight / stats / in-tool Am I Working
- [x] Persistence + JSON backup/restore
- [x] PDF / CSV / ICS / print / share
- [x] Compare-schedules vs Days Off Together
- [x] Firefighter / nurse / FIFO templates
- [x] Desktop + mobile + 320px overflow smoke
- [x] Launch locales EN / de / pt-BR

## D. Privacy / consent (Scenario B)

- [x] SW analytics disabled
- [x] SW advertising disabled
- [x] Global prior opt-in
- [x] Consent does not override SW flags
- [x] Local persistence preserved
- [x] Dual-root + hard nav vendor drop
- [x] Intercepted vendor proofs
- [x] Localized privacy EN/de/pt-BR
- [x] Residual same-origin risk documented
- [ ] **OWNER:** Approve Scenario B public release

## E. SEO / AEO / GEO

- [x] SSR content, unique meta, H1, examples, methodology
- [x] Canonical + reciprocal hreflang + x-default
- [x] Breadcrumbs + structured data samples
- [x] Sitemap empty of Shift Work; robots noindex
- [x] HTTP 200 on 59 combinations; no candidate hub links
- [x] No personal schedule indexable URLs; no infinite years
- [x] Training crawler policy unchanged
- [x] No llms.txt / unsupported AI promises
- [ ] **OWNER:** Indexing flip (later, separate from deploy)

## F. Annual 2027

- [x] Year URLs + metadata + calculations checked
- [x] Lifecycle preserved (no unlimited years)

## G. Performance / a11y

- [x] Lab metrics recorded (not RUM CWV)
- [x] No release-blocking a11y regressions in scoped gates
- [ ] Formal WCAG pass (backlog)

## H. Full verification

- [x] Unit 512/512
- [x] Playwright evidence split documented (full-suite vs targeted); freeze confirmation recorded in readiness
- [x] tsc / lint / i18n validate
- [x] Production standalone used for e2e + lab metrics
- [x] Consent + calculator smoke
- [x] E2E maintenance reviewed: privacy/consent/SEO assertions not weakened
- [x] Essential Phase 8 evidence kept under `docs/shift-work/evidence/phase-8/`; generated qa-artifacts/playwright-report excluded from commit

## I. Indexing preparation (do not activate)

- [x] Document exact `release-approved` flip procedure
- [x] Document expected sitemap/canonical/hreflang outcomes
- [x] Keep current branch noindex / sitemap-excluded
- [ ] **OWNER:** Authorize indexing subset
- [x] **OWNER:** Authorize IndexNow (optional, after indexable) — fired 2026-12-03

## J. Integration / deploy

- [x] Document merge readiness (feature contains main)
- [x] Controlled deploy: `workflow_dispatch` + full SHA only (no auto-deploy on merge)
- [x] Verify SHA on main + successful CI; fail closed (`verify-deploy-candidate.sh`)
- [x] Rollback tag / state / auto-restore + manual `rollback-production.sh`
- [x] Safe transition from old `workflow_run` documented (`docs/DEPLOYMENT.md`)
- [x] Local fixture + unit deploy guards (not production)
- [x] **OWNER:** Authorize merge to main — done (PR #8)
- [ ] **OWNER:** Authorize first controlled SHA production deploy
- [x] Phase 8 / 8C.1 itself: no production deploy

## K. Final independent audit

- [ ] **OWNER:** Invoke Codex with scope in readiness §12

## L. Deferred (preserve)

- [x] Monetization activation deferred
- [x] National patterns deferred/rejected as recorded
- [x] Freemium / SaaS deferred
- [x] PWA/TWA Phase 9 research only

---

## Checkpoint #27

- [x] Owner accepted Phase 8A–8B
- [x] Commit Phase 8 docs + e2e maintenance (+ reproducible lab scripts/evidence)
- [x] Push `feature/shift-work-tools`; local HEAD equals origin
- [ ] Merge / deploy / indexing / vendor activation — **still blocked**

## Phase 8C / 8C.1

- [x] Preserve independent audit NO-GO + evidence (`PHASE_8C_INDEPENDENT_AUDIT.md`)
- [x] P1 controlled immutable deploy
- [x] P2 rollback + local fixture
- [x] P2 DE/pt-BR Home breadcrumbs → `/`
- [x] Percentage fractional defect recorded in BACKLOG only
- [x] Owner accepted 8C.1 → Checkpoint #28 freeze

## Checkpoint #28

- [x] Commit remediation + evidence; push `feature/shift-work-tools`
- [x] Confirm 519 unit tests; 59 noindex; SW analytics/ads off
- [x] Read-only Actions inspection: no queued/running deploys; remote workflow currently `disabled_manually`
- [x] Owner authorized Scenario B + merge

## Phase 8D.1 — Controlled release integration

- [x] Pre-merge gate (RC/main ancestry; deploy disabled; no queued deploys; Scenario B posture)
- [x] Merge PR #8 → main `21e69d50662fa4768ee06cd7ca75e3fa2419820a`
- [x] Follow-up CI unblockers on main: Ubuntu 24.04 pin (PR #9); consent-aligned legacy e2e (PR #10)
- [x] CI **success** for exact deploy SHA `66bff5d00c72508068503411394cadbd5df687f8` (run 46918727414)
- [x] `deploy.yml` on main: `workflow_dispatch` only; verify-deploy + detached SHA; concurrency `production-deploy`; rollback preserve
- [x] Deploy workflow was `disabled_manually` at 8D.1 close

## Phase 8D.2 — Controlled production deployment

- [x] Pre-deploy: SHA on main; CI `46918727414` success; manual-only workflow; no concurrent deploys
- [x] Enabled Deploy to Server (`active`)
- [x] Dispatched exact SHA `66bff5d00c72508068503411394cadbd5df687f8`
- [x] Verify-deploy-candidate passed in Actions
- [x] Attempt 1 **FAILED** SSH — `Permission denied (publickey)` — https://github.com/alex1c/first-calc/actions/runs/46924022295
- [x] Owner repaired SSH; attempt 2 SSH **OK**
- [x] Attempt 2 **FAILED** deploy — `git clone` into non-empty `/var/www/first-calc` without `.git` (exit 128) — https://github.com/alex1c/first-calc/actions/runs/46925940152
- [x] `deploy-production.sh` not reached → production **unchanged**
- [x] Evidence: [`PHASE_8D2_PRODUCTION_DEPLOYMENT.md`](./PHASE_8D2_PRODUCTION_DEPLOYMENT.md)
- [x] Owner prepared `/var/www/first-calc` git workspace + backups (`first-calc:pre-shift-work-backup`)
- [x] Prod config hotfix: localhost bind `127.0.0.1:3003:3000` + checkout harden + legacy health compatibility — [`PHASE_8D2_PROD_CONFIG_HOTFIX.md`](./PHASE_8D2_PROD_CONFIG_HOTFIX.md)
- [x] CI green on hotfix tip `5053c782d55fc1c20d01f294af28bbe02d80d21b` (run 46928757784)
- [x] Owner GO for deploy of `5053c78…`
- [x] Attempt https://github.com/alex1c/first-calc/actions/runs/47065380544 — SSH/checkout OK; **FAILED** Docker build (parallel `app/[locale]` leftover + `app/(tracked)/[locale]`)
- [x] Production unchanged after attempt 3 (build failed before container replace)
- [x] **OWNER:** Quarantined conflicting untracked `app/[locale]` (external backup; porcelain empty)
- [x] **OWNER:** Re-dispatched **same** SHA `5053c782d55fc1c20d01f294af28bbe02d80d21b`
- [x] Deploy success — https://github.com/alex1c/first-calc/actions/runs/47066787950
- [x] Verify deployed SHA / health / `127.0.0.1:3003->3000/tcp` / `first-calc:rollback` + `pre-shift-work-backup`
- [x] Production smoke matrix (59/59 + Scenario B) — [`evidence/phase-8d2/production-smoke.json`](./evidence/phase-8d2/production-smoke.json)
- [x] Calculators + Google/Yandex verification metas verified on production
- [x] **OWNER:** Authorize indexing for all 59 shipped combinations (Scenario B) — D-20261203-01

## Phase 8D.3 — SEO launch / indexing activation

- [x] Integrate 8D.2 docs checkpoint into indexing branch
- [x] Flip 24 shipped pages `implemented` → `release-approved` (candidates remain out)
- [x] Sitemap eligibility for 59 locale URLs + meaningful lastmod when trustworthy
- [x] Unit/SEO regression suites updated for indexable posture
- [x] PR #18 → main `acb4af3…` + CI green https://github.com/alex1c/first-calc/actions/runs/47080993423
- [x] Exact-SHA deploy https://github.com/alex1c/first-calc/actions/runs/47082487925 (healthy, localhost bind, rollback preserved)
- [x] Post-deploy SEO verification 59/59 — [`evidence/phase-8d3/post-deploy-seo.json`](./evidence/phase-8d3/post-deploy-seo.json)
- [x] Webmaster sitemap submission instructions recorded (Google / Yandex / Bing)
- [x] IndexNow remaining steps documented
- [x] IndexNow live submit — HTTP **202** for 59 URLs (`evidence/phase-8d3/indexnow-submission.json`)
- [x] Final Phase 8 Git checkpoint
- [ ] Vendor activation — **still blocked**

## STOP

Phase 8 complete under Scenario B. No vendor activation. IndexNow notification accepted (≠ indexed). Training-crawler policy unchanged.
