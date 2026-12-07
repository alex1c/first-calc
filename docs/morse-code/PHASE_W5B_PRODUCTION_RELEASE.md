# Phase W5B — Morse Code Tools Production Release

**Date:** 2026-12-07  
**Workspace:** `D:\petProject\first-calc-shift-work`  
**W5A baseline:** `18c9aa4d76d4d161c487b4bf65ec4ed662f864ec`  
**Feature SHA:** `270f71e6f989836a04d72b87c3a371084b261697`  
**Deployed SHA:** `4a62237596a7b8d913f59f614a2005b83781f4be`

---

## Verdict

# PRODUCTION VERIFIED — READY FOR INDEXNOW

W5B merged, deployed, and production-verified the 40 Morse variants. IndexNow is prepared and **not submitted**. Submission waits for a separate owner GO.

---

## Release identity

| Item | Value |
|---|---|
| Merge | `feature/morse-code-tools` → `main` |
| Deployed SHA | `4a62237596a7b8d913f59f614a2005b83781f4be` |
| CI run | [`47816689775`](https://github.com/alex1c/first-calc/actions/runs/47816689775) success |
| Deploy run | [`47818276589`](https://github.com/alex1c/first-calc/actions/runs/47818276589) success |
| Previous production HEAD | `3f67285800f47d223d6c5703145fc905a53d4337` |
| Rollback image | `sha256:bd6674fd2ed3a91d3d0f8306eb884d378c0fa5d0e136a0dd9aec5aa2d1f0db02` as `first-calc:rollback` |
| Manual rollback | `scripts/rollback-production.sh` on the production host |

Deploy used the existing exact-SHA workflow. `verify-deploy-candidate.sh` confirmed main ancestry and successful CI on the exact SHA. The container became healthy after the new image started. Rollback artifacts were retained (`SKIP_IMAGE_PRUNE=1`).

---

## What changed

- Morse registry pages moved from `implemented` to `release-approved`
- Morse layout no longer permanently forces `noindex`; staging/test still force noindex
- Sitemap now includes exactly 40 Morse canonicals
- Localized RuStore promotion added on shipped Morse locales
- Google Play remains unverified, hidden, and unlinked
- Morse IndexNow helper lists exactly 40 production canonicals and does not submit

Vendor-free Morse routing is unchanged: `data-privacy-surface="morse-code"`, `data-analytics-policy="disabled"`, no Metrika, no ads.

---

## Targeted local checks

W5A evidence reused: 40/40 unpublished route probe, Morse unit 76/76, Playwright 12/12, WAV, privacy, vendor-free HTML.

W5B targeted checks:

| Check | Result |
|---|---|
| Morse + app-registry unit tests | 92/92 |
| Typecheck | Pass |
| i18n validate | Pass with pre-existing ES/TR/HI warnings |
| Production build | Pass; pre-existing lint warnings only |
| Playwright Morse W2/W3/W4 | 12/12 |
| Local 40-route probe | 40/40 indexable, canonical, hreflang, RuStore, vendor-free |
| Local sitemap | Exactly 40 Morse URLs |
| Local closed locales | `/hi/morse-code`, `/de`, `/fr` 404 |
| IndexNow dry listing | 40 URLs, not submitted |

---

## Production HTTPS smoke

| Check | Result |
|---|---|
| HTTP → HTTPS | 301 |
| HTTPS homepage | 200 |
| 40 Morse routes | 40/40 HTTP 200 |
| Robots meta | `index, follow` |
| Canonicals | Self-canonical production URLs, English unprefixed |
| Hreflang | Reciprocal ten-locale set plus `x-default` |
| Sitemap | Exactly 40 Morse URLs; no `/hi/morse-code` |
| robots.txt | Allow `/`; Disallow `/admin` and `/api/`; sitemap `https://first-calc.com/sitemap.xml` |
| RuStore promo | Present on shipped locales; Play links absent |
| Privacy | Morse HTML remains vendor-free |
| Closed locales | `/hi/morse-code` 404; `/de`, `/fr`, `/it`, `/pl`, `/id`, `/pt-BR` site homepages 404 |
| Existing sections | `/`, `/calculators`, `/shift-work`, `/ru`, `/ru/calculators`, `/de/shift-work`, `/pt-BR/shift-work`, `/about`, `/privacy`, `/standards`, `/tools` 200 |
| Functional smoke | Translator SOS → `... --- ...`; playback started; alphabet search filtered `-..-`; audio SOS enabled Play and WAV |
| Share / URL | Translator stayed at `/morse-code/translator` with no query or hash |
| IndexNow key | `https://first-calc.com/ccec5f8107f847f5ff76b6e34b597b0e.txt` 200 and matching |

`/ru/shift-work` returns 404. Shift Work public locales remain EN, pt-BR, and DE. This is the existing Shift Work locale contract, not a Morse regression.

Homepage locale switcher remains `en/ru/es/tr/hi`. Morse market locales are not advertised as site chrome.

A brief TLS handshake timeout occurred during smoke from this environment, then recovered. Rechecked HTTPS, TLS 1.3, and the 40-route probe after recovery.

---

## IndexNow

Prepared payload: [`evidence/w5b/indexnow-url-list.json`](./evidence/w5b/indexnow-url-list.json)

- 40 production canonicals
- Host `first-calc.com`
- Key file live
- `submitted: false`

Do not submit until a separate owner GO.

---

## Privacy and locale isolation

- Morse pages keep the vendor-free root and disabled analytics policy
- User text did not appear in URLs during functional smoke
- Hindi Morse remains closed
- Morse market locales remain Morse-only; they did not become site homepages
- Existing calculator, Shift Work, standards, and tools sections remain reachable

---

## Out of scope / not done

- IndexNow submission
- Morse analytics or advertising activation
- Google Play promotion
- New dependencies
- Unrelated dirty files (`docs/shift-work/BACKLOG.md`, `playwright-report/`, `docs/audits/`, `qa-artifacts/`)
- Temporary local standalone server stopped after local probes
