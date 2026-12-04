# Phase 9A.1 — Sitewide Minimal Analytics Restoration (Option B)

**Date:** 2026-12-04  
**Status:** Implemented locally — **production activation OFF**  
**Counter:** `48325316`  
**Authority:** Owner Option B decision (implementation approved; production gate separate)

---

## Verdict (this phase)

Code and docs for Option B are ready for owner review.  
`NEXT_PUBLIC_SITEWIDE_MINIMAL_ANALYTICS` is **unset / not `1`**, so production continues prior opt-in fallback until an explicit activation GO.

**Do not claim** universal GDPR / ePrivacy / LGPD compliance from this technical profile.

---

## Root cause of historical undercounting (diagnostic)

1. Prior opt-in Consent Manager blocked Metrika until analytics consent.  
2. Scenario B kept Shift Work Metrika off.  
3. Pre-consent baseline was inflated by localhost / HeadlessChrome pollution (no host allowlist).

---

## Option B behavior (when activated)

| Item | Behavior |
|---|---|
| Surfaces | Homepage, calculators, all 59 Shift Work pages, all locales |
| Consent | Basic Metrika does **not** require prior analytics consent |
| Refusal | Ready record with `analytics: false` stops Metrika; not silently reinterpreted as consent |
| Advertising | Unchanged prior opt-in; `SHIFT_WORK_ADVERTISING_ENABLED` stays **false** |
| Profile | `sitewide-minimal` — see init flags below |
| Delivery | Hostname allowlist: `first-calc.com`, `www.first-calc.com` only |

### Application-controlled init flags (documented)

From Yandex tag initialization docs:

- `webvisor: false`
- `clickmap: false`
- `trackLinks: false`
- `ecommerce: false`
- `sendTitle: false`
- `accurateTrackBounce: true` (visit quality)
- `defer: true` + explicit `hit` with **origin + pathname only** (referrer retained for sources)

Also respects `window['disableYaCounter48325316']` on withdrawal.

### Dashboard-controlled settings (manual — required for minimal profile)

| Setting | Required state | Notes |
|---|---|---|
| Session Replay / Webvisor | **Off** | App also sets `webvisor: false` |
| Click map | **Off** | App also sets `clickmap: false` |
| Automatic goals | **Off** | Not controllable via init alone |
| Form analysis | **Off** | Not controllable via init alone |
| Ecommerce | **Off** | App sets `ecommerce: false` |
| Restricted mode | **Evaluate / prefer On** | First-party cookies; reduces some reports; **not** cookieless/anonymous |
| Do not store full IP addresses | **On** (recommended) | Masks last IPv4 octet / IPv6 bits |
| Advanced tracking / contact hashing | **Off** | Avoid advertising-enhancement data use |
| Market reports sharing | Owner choice | Prefer off for minimal posture |

---

## Activation

1. Owner confirms legal applicability for target jurisdictions (or accepts residual risk).  
2. Apply dashboard settings above.  
3. Set `NEXT_PUBLIC_SITEWIDE_MINIMAL_ANALYTICS=1` in production env and rebuild/deploy exact SHA.  
4. Smoke: homepage + one calculator + EN/DE/pt-BR Shift Work — Metrika present without consent; ads absent; refusal works.  
5. Record evidence; do not equate Metrika visits with “compliance complete”.

## Rollback

1. Unset / set `NEXT_PUBLIC_SITEWIDE_MINIMAL_ANALYTICS=0` and redeploy.  
2. Or redeploy previous image / `first-calc:rollback`.  
3. Prior opt-in fallback returns; Shift Work Metrika off again.

---

## Residual risks (explicit)

- Same-origin `tag.js` can read LocalStorage (schedules, consent). Disabling Webvisor ≠ isolation.  
- Restricted mode / IP masking are partial mitigations, not anonymity.  
- Consent-independent analytics remains legally unresolved for EU/EEA, UK, CH, BR, RU until counsel/owner decides.  
- Counter-level goals/forms can reintroduce sensitive collection if dashboard drifts.

---

## Related code

- `lib/analytics/policy.ts` — Option B + fallback  
- `lib/analytics/delivery.ts` — host allowlist  
- `lib/analytics/yandex-metrika.ts` — minimal bootstrap  
- `components/analytics/site-metrika-gate.tsx` — shared gate  
- `components/consent/tracked-vendor-gate.tsx` — ads only + Metrika gate  
- `app/(privacy)/layout.tsx` — SW Metrika gate (ads never)
