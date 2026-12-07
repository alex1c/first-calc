# Phase W6 — Morse Trainer and Practice Production Release

**Date:** 2026-12-07  
**Workspace:** `D:\petProject\first-calc-shift-work`  
**W6 implementation HEAD:** `8776195d2ba6836bfe94f44a9b0f34eb6c71af2c`  
**Release SHA:** `a33a673753f15ccd8aa1cd094e4b61b00f4632d1`  
**Deployed SHA:** `fc3225923b2f123890c481c7e6058c326dfdc8b4`

---

## Verdict

# PHASE W6 DEPLOYED — PRODUCTION VERIFIED — READY FOR W7

W6 published Morse Trainer and Practice in all 10 approved languages, opened indexing and sitemap inclusion for the 20 new routes, and submitted those URLs through the existing IndexNow integration after production verification.

---

## Release identity

| Item | Value |
|---|---|
| Merge | PR [#27](https://github.com/alex1c/first-calc/pull/27) `feature/morse-w6-trainer-practice` → `main` |
| Deployed SHA | `fc3225923b2f123890c481c7e6058c326dfdc8b4` |
| PR CI | [`47860798325`](https://github.com/alex1c/first-calc/actions/runs/47860798325) success |
| Merge CI | [`47862628018`](https://github.com/alex1c/first-calc/actions/runs/47862628018) success |
| Deploy run | [`47864554249`](https://github.com/alex1c/first-calc/actions/runs/47864554249) success |
| Previous production HEAD | `204bbb53d6857fc6a7026255cd2b41dba190951d` |
| Rollback image | `sha256:e12db5d9e420b0140dde35983e0f340b7d064dc557f0cef7ed1fa5a7f15db3fd` as `first-calc:rollback` |
| Manual rollback | `scripts/rollback-production.sh` on the production host |

Deploy used the existing exact-SHA workflow. `verify-deploy-candidate.sh` confirmed main ancestry and successful CI on the exact SHA. The container became healthy. Rollback artifacts were retained (`SKIP_IMAGE_PRUNE=1`).

---

## What changed

- Trainer and practice moved from `implemented` to `release-approved`
- Live sitemap now contains 60 Morse canonicals and 59 Shift Work canonicals
- Related-tool links on translator, alphabet, and audio generator include trainer and practice
- IndexNow helper now accepts the 20 new W6 URLs or the full 60-URL Morse set
- Option B analytics, consent-gated ads, local answers/progress, and verified RuStore promotion are unchanged
- Google Play remains unverified and unlinked

---

## Targeted local checks

W6 implementation evidence reused: Morse unit suite, W6 Playwright 5/5, production build, browser trainer/practice smoke.

W6 release checks:

| Check | Result |
|---|---|
| Morse + sitemap unit tests | 104/104 |
| Typecheck | Pass |
| Lint | Pass with pre-existing unescaped-entity warnings |
| i18n validate | Pass with 75 pre-existing site-locale warnings |
| Production build | Pass |
| Playwright W6 + W4 | 9/9 |
| Local sitemap after indexing | 60 Morse URLs |

---

## Production HTTPS smoke

Evidence: [`evidence/w6/production-probe.json`](./evidence/w6/production-probe.json)

| Check | Result |
|---|---|
| HTTP → HTTPS | 301 |
| 20 trainer/practice routes | 20/20 live with localized H1/title |
| Robots meta | `index, follow` |
| Canonicals | Self-canonical production URLs, English unprefixed |
| Hreflang | Reciprocal ten-locale set plus `x-default` |
| Sitemap | 60 Morse URLs, including 10 trainer and 10 practice; 59 Shift Work URLs |
| robots.txt | Allow `/`; Disallow `/admin` and `/api/`; sitemap `https://first-calc.com/sitemap.xml` |
| RuStore promo | Present; Play links absent |
| Analytics / privacy | `data-analytics-policy="option-b"`; `data-privacy-surface="morse-code"` |
| Closed locales | `/hi/morse-code` and `/hi/morse-code/trainer` 404; `/de` and `/fr` 404 |
| Functional smoke | EN trainer lesson 1 returned `Correct.`; RU practice digits returned feedback; URLs stayed clean |

A local TLS handshake interruption occurred after the first 20-route probe, then recovered. Rechecked sitemap totals, IndexNow key file, and representative flows after recovery.

---

## IndexNow

Evidence:

- [`evidence/w6/indexnow-url-list.json`](./evidence/w6/indexnow-url-list.json)
- [`evidence/w6/indexnow-dry-run.json`](./evidence/w6/indexnow-dry-run.json)
- [`evidence/w6/indexnow-submission.json`](./evidence/w6/indexnow-submission.json)

| Check | Result |
|---|---|
| Live sitemap | 60 Morse URLs; 20 new trainer/practice URLs present |
| Key file | `https://first-calc.com/ccec5f8107f847f5ff76b6e34b597b0e.txt` 200 |
| Submit status | HTTP 200, `ok: true`, `urlCount: 20` at `2026-12-07T16:32:18.005Z` |
| Indexing | Acceptance is not indexing |

---

## Out of scope / not done

- Koch / Farnsworth
- Adaptive learning, accounts, cloud sync, subscriptions
- Multilingual corpus expansion
- Google Play promotion
- New dependencies
- Unrelated dirty files (`playwright-report/index.html`, `qa-artifacts/`)
