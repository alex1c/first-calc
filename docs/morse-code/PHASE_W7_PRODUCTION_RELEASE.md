# Phase W7 — Morse Koch and Farnsworth Production Release

**Date:** 2026-12-07  
**Workspace:** `D:\petProject\first-calc-shift-work`  
**W7 implementation HEAD (pre-release docs):** `62027d9…`  
**W7 release branch tip (incl. Koch fixes):** `3f72ad038808c573c10b14139384539b7f6050c8`  
**Deployed SHA:** `e6d7cc6ee1608bdc66dc1015888a9eff753431f9`

---

## Verdict

# PHASE W7 DEPLOYED — PRODUCTION VERIFIED — MORSE CORE PRODUCT COMPLETE

W7 published Koch and Farnsworth trainers in all 10 approved languages, opened indexing and sitemap inclusion for the 20 new routes, and submitted those URLs through the existing IndexNow integration after production verification.

---

## Release identity

| Item | Value |
|---|---|
| Merge | PR [#28](https://github.com/alex1c/first-calc/pull/28) `feature/morse-w7-koch-farnsworth` → `main` |
| Deployed SHA | `e6d7cc6ee1608bdc66dc1015888a9eff753431f9` |
| PR CI | [`47893067491`](https://github.com/alex1c/first-calc/actions/runs/47893067491) success |
| Merge CI | [`47895419769`](https://github.com/alex1c/first-calc/actions/runs/47895419769) success |
| Deploy run | [`47897590939`](https://github.com/alex1c/first-calc/actions/runs/47897590939) success |
| Previous production HEAD | `fc3225923b2f123890c481c7e6058c326dfdc8b4` |
| Rollback image | `sha256:f1c56a3831db485a251200799f9e221324f94aa405e03e408cf3381eeceb8733` as `first-calc:rollback` |
| Manual rollback | `scripts/rollback-production.sh` on the production host |

Deploy used the existing exact-SHA workflow. `verify-deploy-candidate.sh` confirmed main ancestry and successful CI on the exact SHA. The container became healthy. Rollback artifacts were retained (`SKIP_IMAGE_PRUNE=1`).

Release includes the Koch shared-symbol / Russian Я follow-up (`0ddb626…`) and the W3 audio `effectiveWpm` test expectation fix (`3f72ad0…`), not only the earlier docs checkpoint `62027d9…`.

---

## What changed

- Koch and Farnsworth moved from `implemented` to `release-approved`
- Live sitemap now contains 80 Morse canonicals and 59 Shift Work canonicals
- Related-tool links include Koch and Farnsworth trainers
- IndexNow helper accepts the 20 new W7 URLs or the full 80-URL Morse set
- Option B analytics, consent-gated ads, local answers/progress, and verified RuStore promotion are unchanged
- Google Play remains unverified and unlinked

---

## Targeted local checks

W7 implementation evidence reused: Morse unit suite, W7 Playwright 4/4, production build, browser Koch/Farnsworth smoke.

W7 release checks:

| Check | Result |
|---|---|
| Morse + sitemap unit tests | Pass (W7 suite + release gate) |
| Typecheck | Pass |
| Lint | Pass with pre-existing unescaped-entity warnings |
| i18n validate | Pass with pre-existing site-locale warnings |
| Production build | Pass |
| Playwright W7 | 4/4 |
| Local sitemap after indexing | 80 Morse URLs |

---

## Production HTTPS smoke

Evidence: [`evidence/w7/production-probe.json`](./evidence/w7/production-probe.json)

| Check | Result |
|---|---|
| HTTP → HTTPS | 301 |
| 20 Koch/Farnsworth routes | 20/20 live with localized H1/title |
| Robots meta | `index, follow` |
| Canonicals | Self-canonical production URLs, English unprefixed |
| Hreflang | Reciprocal ten-locale set plus `x-default` (11) |
| Sitemap | 80 Morse URLs, including 10 Koch and 10 Farnsworth; 59 Shift Work URLs |
| robots.txt | Allow `/`; Disallow `/admin` and `/api/`; sitemap `https://first-calc.com/sitemap.xml` |
| RuStore promo | Present; Play links absent |
| Analytics / privacy | `data-analytics-policy="option-b"`; `data-privacy-surface="morse-code"` |
| Closed locales | `/hi/morse-code` and `/hi/morse-code/koch-trainer` 404; `/de` and `/fr` 404 |
| Functional smoke | EN Koch Q1 returned `Correct.`; RU Farnsworth showed ARRL PARIS gaps 463/1081 ms and feedback; URLs stayed clean |

---

## IndexNow

Evidence:

- [`evidence/w7/indexnow-url-list.json`](./evidence/w7/indexnow-url-list.json)
- [`evidence/w7/indexnow-dry-run.json`](./evidence/w7/indexnow-dry-run.json)
- [`evidence/w7/indexnow-submission.json`](./evidence/w7/indexnow-submission.json)

| Check | Result |
|---|---|
| Live sitemap | 80 Morse URLs; 20 new Koch/Farnsworth URLs present |
| Key file | `https://first-calc.com/ccec5f8107f847f5ff76b6e34b597b0e.txt` 200 |
| Submit status | HTTP 200, `ok: true`, `urlCount: 20` at `2026-12-07T19:07:59.244Z` |
| Indexing | Acceptance is not indexing |

---

## Out of scope / not done

- Adaptive learning, accounts, cloud sync, subscriptions
- Multilingual corpus expansion
- Google Play promotion
- New dependencies
- Unrelated dirty files (`playwright-report/index.html`, `qa-artifacts/`)

---

## Git checkpoint

**STATUS: GIT CHECKPOINT W7 COMPLETE — PHASE W7 DEPLOYED — PRODUCTION VERIFIED — MORSE CORE PRODUCT COMPLETE — READY FOR W8**
