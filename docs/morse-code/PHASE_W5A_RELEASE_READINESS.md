# Phase W5A — Morse Code Tools Release Readiness

**Date:** 2026-12-07  
**Workspace:** `D:\petProject\first-calc-shift-work`  
**Branch:** `feature/morse-code-tools`  
**W4.1 evidence SHA:** `28267696f18b4d9cea12303db14898cc29cd0946`  
**W4.1 push status:** `feature/morse-code-tools` matched `origin/feature/morse-code-tools`

---

## Verdict

# READY FOR W5B

W5A verified the unpublished 40-variant product, privacy posture, SEO gate wiring, and deploy/rollback procedure. This phase does **not** merge, deploy, enable indexing, submit IndexNow, or activate Morse analytics/advertising.

---

## Confirmed W4.1 coverage

| Item | Result |
|---|---|
| Locales | EN, RU, DE, ES, FR, PT-BR, IT, PL, TR, ID |
| Page types | hub, translator, alphabet, audio-generator |
| Route count | 40 unpublished variants |
| Hindi Morse | `/hi/morse-code` stays 404 |
| Indexing | `noindex,nofollow`; sitemap/IndexNow excluded |

W4.1 unit/e2e evidence reused: Morse unit 76/76, Playwright W2/W3/W4 12/12, 40/40 route probe.

---

## W5A checks

| Check | Result |
|---|---|
| Production build | Pass; pre-existing lint warnings only |
| Morse unit tests | 76/76 |
| Playwright Morse W2/W3/W4 | 12/12 |
| 40 localized routes | 40/40 HTTP 200 |
| SSR content | `data-morse-ssr-content` present on all 40 |
| Canonical / hreflang / `html lang` / JSON-LD `inLanguage` | Pass on all 40 |
| Unique hub titles | 10 distinct localized titles |
| Closed surfaces | `/hi/morse-code`, `/de`, `/fr`, `/id`, `/id/calculators`, `/fr/shift-work` = 404 |
| Sitemap Morse URLs | none |
| Calculators `/calculators` and Shift Work `/shift-work` | HTTP 200 |
| Translator SOS / unique privacy probe | Conversion stayed in-page; URL had no query/hash |
| Alphabet search + select | FR search `Ж` filtered to Zhe; pattern `...-`; playback enabled |
| Audio play/stop | UI state worked; audible output remains device-dependent |
| WAV export | `morse-code.wav`, 71486 bytes, `RIFF`/`WAVE` header |
| Share | Copy-link stayed on the canonical tool URL |
| Mobile | PT-BR audio generator usable at 390×844; SOS enabled Play and WAV |
| Vendor scripts on Morse HTML | none (`data-analytics-policy="disabled"`, `data-privacy-surface="morse-code"`) |

---

## Privacy findings

- Message conversion, playback, and WAV export stay in browser memory.
- A unique probe string did not appear in the URL, `localStorage`, `sessionStorage`, or request URLs/bodies.
- Share helpers strip query/hash and publish the production tool URL only.
- Morse pages omit Metrika and advertising scripts.
- Consent UI remains first-party; tracking meta is `disabled`.
- Option B sitewide minimal Metrika is **not** mounted on the vendor-free `(morse)` root.

Local standalone HTML currently reports homepage/Shift Work analytics policy `prior-opt-in` because Option B is a production build-time bake (`NEXT_PUBLIC_SITEWIDE_MINIMAL_ANALYTICS=1`). Morse isolation does not depend on that flag.

**Safe reuse assessment:** Option B can later be considered for Morse only after an owner gate. Loading Metrika JavaScript on message-bearing pages would change the current privacy contract. W5A does not activate analytics or advertising.

---

## App-store links

Morse pages currently contain **no** store links. That is the correct unpublished-app posture.

| Store | Finding |
|---|---|
| RuStore | Published listing verified: `https://www.rustore.ru/catalog/app/com.calculatorplatform.morsecodetrainer` — «Морзе-тренер», developer `forest-music`, version 1.0.0, 11 Sep 2026 |
| Google Play | `https://play.google.com/store/apps/details?id=com.calculatorplatform.morsecodetrainer` returned **404** |

Do not add Play links. Do not add the RuStore link until the owner approves Morse app promotion. The listing is recorded here; it is not wired into the UI.

---

## SEO release gate prepared for W5B

Current runtime remains:

- `releaseStatus: implemented`
- `isMorseIndexable()` false
- `listSitemapEligibleMorsePages()` empty
- `MORSE_INDEXNOW_REQUIREMENTS.productionIntegrationAuthorized` false
- IndexNow helper currently lists Shift Work canonicals only

W5B may enable public discovery only after owner GO, by:

1. Flip the four shipped Morse pages from `implemented` to `release-approved`.
2. Confirm metadata robots become indexable and sitemap emits all 40 canonicals.
3. Keep Hindi and unpublished market non-Morse URLs excluded.
4. Keep user text out of sitemap/IndexNow URLs.
5. Extend IndexNow listing to Morse **release-approved** canonicals only.
6. Submit IndexNow only after deploy + ownership verification + separate owner GO.
7. Do not claim pages are indexed merely because sitemap/IndexNow succeeded.

W5A does **not** perform those flips.

---

## Exact-SHA deploy and rollback

Existing pipeline:

- Merge to `main` does **not** auto-deploy.
- Deploy is `workflow_dispatch` of `.github/workflows/deploy.yml` with a full 40-character SHA.
- `scripts/verify-deploy-candidate.sh` refuses off-main SHAs and requires a successful `CI` run for that exact SHA.
- Current Morse SHA is on `feature/morse-code-tools`, not `origin/main`. CI currently runs on `main`/`develop` pushes and PRs to those branches.
- Therefore W5B production deploy requires owner merge (or equivalent main history), green CI on the merge SHA, then exact-SHA dispatch.
- Rollback: previous image is preserved as `first-calc:rollback`; `scripts/rollback-production.sh` restores it. Alternative: redeploy the previous healthy SHA through the same workflow.

W5A did not merge or deploy.

---

## Remaining manual / owner checks for W5B

1. Owner GO to merge `feature/morse-code-tools` into `main`.
2. Green CI on the merge SHA.
3. Exact-SHA production deploy and HTTPS smoke of the 40 routes.
4. Owner GO to flip indexing/sitemap.
5. Separate owner GO for IndexNow after the live sitemap is correct.
6. Owner decision on Morse Option B analytics; ads stay off.
7. Owner decision on RuStore promotion; Play stays unlinked.
8. Audible playback check on a real speaker/device.
9. Production privacy copy vs vendor-free Morse pages.
10. Shared footer “Copy link” / missing ES/TR footer dictionaries remain pre-existing chrome gaps.

---

## Out of scope / not done

- Merge, production deployment, indexing activation, IndexNow submission
- Analytics or advertising activation
- New dependencies
- Calculator or Shift Work product changes
- Unrelated dirty files (`docs/shift-work/BACKLOG.md`, `playwright-report/`, `docs/audits/`, `qa-artifacts/`)
