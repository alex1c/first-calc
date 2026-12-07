# Phase W5C — Search Notification and Monetization

**Date:** 2026-12-07  
**Workspace:** `D:\petProject\first-calc-shift-work`  
**W5B deployed SHA:** `4a62237596a7b8d913f59f614a2005b83781f4be`  
**W5C feature SHA:** `7ea079f3ecf0c12e524ec14521d038412562e2ed`  
**Deployed SHA:** `7e231a07d85aaafb624f2a242a3b892d794f8073`

---

## Verdict

# PHASE W5 COMPLETE — READY FOR W6

W5C submitted the 40 live Morse URLs through the existing IndexNow integration and reused the sitewide Option B Metrika plus consent-gated advertising policy on Morse pages. Webvisor and click maps stay disabled. User-entered text is not analytics data.

---

## W5B baseline recorded at W5C start

| Item | Value |
|---|---|
| W5A baseline | `18c9aa4d76d4d161c487b4bf65ec4ed662f864ec` |
| W5B deployed SHA | `4a62237596a7b8d913f59f614a2005b83781f4be` |
| W5B CI | [`47816689775`](https://github.com/alex1c/first-calc/actions/runs/47816689775) success |
| W5B deploy | [`47818276589`](https://github.com/alex1c/first-calc/actions/runs/47818276589) success |
| W5B previous production HEAD | `3f67285800f47d223d6c5703145fc905a53d4337` |
| W5B rollback image | `sha256:bd6674fd2ed3a91d3d0f8306eb884d378c0fa5d0e136a0dd9aec5aa2d1f0db02` as `first-calc:rollback` |
| W5B docs SHA on `main` | `3e1f17602d652fc1365b614e95ba0b7942a1841c` |

---

## Release identity

| Item | Value |
|---|---|
| Merge | `feature/morse-w5c` → `main` |
| Deployed SHA | `7e231a07d85aaafb624f2a242a3b892d794f8073` |
| CI run | [`47821856664`](https://github.com/alex1c/first-calc/actions/runs/47821856664) success |
| Deploy run | [`47823737999`](https://github.com/alex1c/first-calc/actions/runs/47823737999) success |
| Previous production HEAD | `4a62237596a7b8d913f59f614a2005b83781f4be` |
| Rollback image | `sha256:f2c46d9df857711079e0cb195c323b9b0a12c608fc126253b365b57bc2ed59d9` as `first-calc:rollback` |
| Manual rollback | `scripts/rollback-production.sh` on the production host |

Deploy used the existing exact-SHA workflow. `verify-deploy-candidate.sh` confirmed main ancestry and successful CI on the exact SHA. The container became healthy. Rollback artifacts were retained (`SKIP_IMAGE_PRUNE=1`).

---

## What changed

- Live sitemap still contains exactly 40 indexable Morse URLs
- Existing IndexNow helper now accepts a Morse `--urls-file` of exactly 40 canonicals
- IndexNow submitted at `2026-12-07T12:33:40.370Z`; endpoint returned HTTP 200
- Morse layout mounts the existing `TrackedVendorGate`
- Morse pages reuse Option B Metrika (`data-analytics-policy="option-b"`) and consent-gated advertising
- Webvisor, click maps, trackLinks, and sendTitle stay off
- User-entered Morse text stays out of URLs and analytics hits
- Owner decision recorded: analytics and monetization are platform defaults; exceptions require concrete justification
- Shift Work advertising remains the documented platform exception (`SHIFT_WORK_ADVERTISING_ENABLED=false`)

No Morse-specific analytics architecture and no additional consent mechanism were introduced.

---

## IndexNow

Evidence:

- [`evidence/w5c/indexnow-url-list.json`](./evidence/w5c/indexnow-url-list.json)
- [`evidence/w5c/indexnow-dry-run.json`](./evidence/w5c/indexnow-dry-run.json)
- [`evidence/w5c/indexnow-submission.json`](./evidence/w5c/indexnow-submission.json)

| Check | Result |
|---|---|
| Live sitemap | 40 unique Morse URLs |
| Key file | `https://first-calc.com/ccec5f8107f847f5ff76b6e34b597b0e.txt` 200 |
| Submit status | HTTP 200, `ok: true`, `urlCount: 40` |
| Indexing | Acceptance is not indexing |

---

## Targeted local checks

| Check | Result |
|---|---|
| Morse + analytics unit tests | 96/96 |
| Production build | Pass; pre-existing lint warnings only |
| Playwright Morse W2/W3/W4/W5C | 14/14 |
| W5C Playwright rerun after policy-attribute fix | 2/2 |

Local standalone HTML may still emit `prior-opt-in` unless Option B is baked. Production image baked Option B.

---

## Production HTTPS smoke

Evidence: [`evidence/w5c/production-probe.json`](./evidence/w5c/production-probe.json) and [`evidence/w5c/production-browser.json`](./evidence/w5c/production-browser.json)

| Check | Result |
|---|---|
| HTTP → HTTPS | 301 |
| Sitemap | Exactly 40 Morse URLs; no `/hi/morse-code` |
| 40 Morse routes | 40/40 HTTP 200, `index, follow`, self-canonical |
| Morse SSR | `data-analytics-policy="option-b"`, `data-privacy-surface="morse-code"`, no SSR Metrika or ads tags |
| Explicit analytics refusal | Metrika stayed unloaded |
| Analytics consent | Metrika loaded; `webvisor: false`; `clickmap: false`; path-only hits |
| Ads before advertising consent | Absent |
| Ads after advertising consent | Existing Autoplacement scripts on Morse and homepage |
| User text | SOS / ПРИВЕТ / alphabet search stayed out of URLs and hit payloads |
| Closed locales | `/hi/morse-code` 404; Morse market homepages 404 |
| Existing sections | `/`, `/calculators`, `/shift-work`, `/ru`, `/ru/calculators`, `/de/shift-work`, `/pt-BR/shift-work`, `/about`, `/privacy`, `/standards`, `/tools` 200 |
| Homepage locales | Switcher remains `en/ru/es/tr/hi` |
| Shift Work ads | Still off after advertising consent |

Functional smoke: translator SOS → `... --- ...` and playback started; alphabet search `-..-` filtered Latin X and Russian Ь; audio SOS enabled Play and WAV; Russian ПРИВЕТ encoded as `.--. .-. .. .-- . -`.

---

## Out of scope / not done

- Google Play promotion
- New dependencies
- Broad refactoring
- Repeated full SEO audits
- Unrelated dirty files (`docs/shift-work/BACKLOG.md`, `playwright-report/`, `docs/audits/`, `qa-artifacts/`)
