# Phase 9A.2 — Sitewide Minimal Analytics Production Activation

**Status:** COMPLETE — production verified  
**Date:** 2026-12-04  
**Owner decision:** Option B (activate sitewide minimal Metrika)

---

## Production deploy

| Field | Value |
|---|---|
| **Option B activation SHA** | `ac6e04b38ee64131bddb3a700c8da9842bed90e7` |
| **Live production SHA (closeout)** | `3f67285800f47d223d6c5703145fc905a53d4337` |
| **Merge** | PR #23 (activation) + PR #24 (docs/hub copy) → `main` |
| **CI (activation SHA)** | [run 47336196918](https://github.com/alex1c/first-calc/actions/runs/47336196918) — success |
| **CI (closeout SHA)** | [run 47344862577](https://github.com/alex1c/first-calc/actions/runs/47344862577) — success |
| **Deploy (activation)** | [run 47338172194](https://github.com/alex1c/first-calc/actions/runs/47338172194) — success |
| **Deploy (closeout)** | [run 47346863528](https://github.com/alex1c/first-calc/actions/runs/47346863528) — success |
| **Container** | `first-calc` healthy; bind `127.0.0.1:3003->3000/tcp` |
| **Rollback image** | Preserved as `first-calc:rollback` during deploy |
| **Build-time flag** | `NEXT_PUBLIC_SITEWIDE_MINIMAL_ANALYTICS` baked via Docker build-arg (compose default `1`) |

---

## Effective analytics policy

- Counter **48325316**
- Profile **sitewide-minimal** (`data-analytics-policy="option-b"` on tracked + privacy roots)
- Init without prior analytics consent when no explicit refusal is stored
- Explicit analytics refusal / Reject-all respected (Metrika unmount + disable flag + reload)
- Host allowlist: `first-calc.com`, `www.first-calc.com`
- Application hits: `origin + pathname` only (no query/hash in app-controlled `ym(..., 'hit', ...)`)
- Init flags: `webvisor:false`, `clickmap:false`, `trackLinks:false`, `ecommerce:false`, `sendTitle:false`, `accurateTrackBounce:true`, `defer:true`

### Owner-reviewed Metrika dashboard settings

| Setting | Owner configuration |
|---|---|
| Restricted mode | ON |
| Automatic goals | OFF |
| Webvisor | OFF |
| Scrollmap / form analytics | OFF |
| Ecommerce | OFF |
| Content analytics | OFF |
| Tag Manager | OFF |
| Market reports data sharing | OFF |
| Additional tracking | OFF |
| Vendor ecommerce promotion | OFF |
| Measurement Protocol | OFF |
| Surveys / feedback data usage | OFF |
| Legacy counter code | OFF |
| IP masking | **Unconfirmed** (not available in the reviewed dashboard section) |
| Domain restriction save | Confirm with owner if still unverified |

Do **not** use the Metrika UI-generated snippet (it still contains `clickmap:true` / `trackLinks:true`). Site uses the first-party sitewide-minimal bootstrap only.

---

## Advertising (unchanged)

- Advertising remains prior opt-in on tracked pages
- `SHIFT_WORK_ADVERTISING_ENABLED=false` (no Shift Work ads)
- Existing Autoplacement page id / block configuration unchanged
- Option B does **not** grant advertising

---

## Production network verification (limited probes)

Evidence files (local agent artifacts, not committed in bulk):

- `qa-artifacts/phase-9a2-browser-probe-results.json`
- `qa-artifacts/phase-9a2-resilient-probe-results.json`

Verified when the client bundle fully loaded:

| Surface | Policy | Metrika init | Watch `/watch/48325316` | Ads scripts (clean consent) |
|---|---|---|---|---|
| `/` | option-b | yes | yes (path-only page-url) | no |
| Calculator (tracked) | option-b | yes | yes | no |
| `/shift-work` | option-b | yes | yes | no |
| `/shift-work/calendar` | option-b | yes | yes | no |
| `/shift-work/tools/days-off-together` | option-b | yes | yes | no |
| `/de/shift-work/calendar` | option-b | yes | yes | no |
| `/pt-BR/shift-work/calendar` | option-b | yes | yes | no |

Additional checks:

- Bootstrap flags: Webvisor/clickmap/trackLinks/ecommerce false (no UI snippet)
- Opt-out: after explicit analytics denial, `#yandex-metrika` absent
- No duplicate simultaneous counter mounts observed
- `robots.txt` still allows `/` with sitemap `https://first-calc.com/sitemap.xml` (no `Disallow: /`)
- SEO metadata / hreflang architecture unchanged by this activation

**Distinguish:** network delivery to counter 48325316 was verified. Appearance of visits in the Metrika dashboard UI was **not** independently confirmed in this closeout.

Intermittent `ERR_CONNECTION_CLOSED` / TLS handshake failures occurred from some probe clients during the window; container healthchecks remained healthy. Treat those as connectivity flakes unless they recur with unhealthy containers.

---

## Rollback

1. Redeploy the previous healthy SHA using `.github/workflows/deploy.yml` **or**
2. On the server: `bash scripts/rollback-production.sh` (uses `first-calc:rollback`)
3. To disable Option B without full rollback: rebuild/deploy with `NEXT_PUBLIC_SITEWIDE_MINIMAL_ANALYTICS=0` (must be a **build-time** bake, not runtime-only)

---

## Remaining limitations (not verified as resolved)

1. **Legal applicability** of consent-independent Metrika for EU/EEA, UK, Switzerland, Brazil, and other mandatory-consent regions remains open. Restricted mode ≠ legal compliance. Global Option B may not satisfy every regional consent rule; retain prior opt-in locally if counsel requires.
2. **IP masking** unconfirmed in the reviewed dashboard UI.
3. **Domain restriction** persistence: confirm with owner if saving/enabling remains unverified.
4. **Residual same-origin risk:** once `tag.js` runs on `first-calc.com`, the vendor script can access same-origin storage. Disabling Webvisor is not isolation.
5. **Metrika nohit `page-url`:** application-controlled hits are path-only; Metrika’s own initialization/`nohit` requests may still echo the browser’s full `location.href` (including query) until further hardening. Do not treat query stripping as fully provider-enforced.
6. **Hub honesty copy:** EN methodology blurb corrected on live SHA `3f67285…` (no longer claims zero third-party analytics while Option B is on).
7. Dashboard **visit counts** not confirmed in this closeout — only network delivery.

---

## Verdict

**PHASE 9A COMPLETE — SITEWIDE MINIMAL ANALYTICS PRODUCTION VERIFIED**
