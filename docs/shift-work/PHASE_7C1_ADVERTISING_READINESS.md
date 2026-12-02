# Phase 7C.1 — Advertising Readiness

**Status:** COMPLETE / ACCEPTED (Checkpoint #25) — **not activated**  
**Date:** 2026-12-02  
**Checkpoint #24:** `1a2ea0fe1717bb27a86fe0339c83e8a38cf0acfb`  
**Checkpoint #25:** `6c4d38906f96f6acff4191b1ceac15549c95693d`  
**Authority:** D-20261202-02; D-20261202-09; Phase 7A threat model; Phase 7B policy  

Yandex Advertising Network support response remains **pending**.  
Safe Autoplacement on interactive calculator pages is a **working hypothesis**, not a confirmed capability.

No Shift Work advertising activation. No Metrika activation on Shift Work. No PWA/TWA. No CMP product implementation beyond policy preparation.

---

## 1. Existing integration (confirmed)

| Item | Location / evidence |
|---|---|
| Yandex Autoplacement page id **19853636** | `app/(tracked)/layout.tsx` — `context.js` + `ap-loader.js` |
| Yandex Metrika counter **48325316** | Tracked layout + `lib/analytics/yandex-metrika.ts` |
| Privacy / Shift Work root | `app/(privacy)/layout.tsx` — **no** Metrika or ads scripts; `first-calc-tracking=disabled` |
| Central policy | `lib/analytics/policy.ts` (Phase 7B, extended in 7C.1) |

Tracked-page advertising behavior is preserved. Shift Work remains dual-root isolated.

---

## 2. Centralized advertising controls (prepared)

Reuses the Phase 7B collection policy — no duplicate policy system.

| Flag / mode | Current value | Meaning |
|---|---|---|
| `SHIFT_WORK_ANALYTICS_ENABLED` | `false` | No Metrika on sensitive tools |
| `SHIFT_WORK_ADVERTISING_ENABLED` | `false` | No ads on sensitive tools |
| Tracked `advertising` | `existing-autoplacement` | Unchanged unless `adFree` |
| Tracked + `adFree` | `none` | Future subscriber hook (no billing) |
| Sensitive + future ads | `controlled-manual-blocks` | Prepared fallback mode if ads ever enable before Autoplacement is verified |
| Sensitive now | `none` | No vendor ads script |

Consent-dependent initialization is modeled (`consentGranted`) but does not load tags while master switches are false.

---

## 3. Consent / market requirements (distinguished)

### Provider requirements (Yandex / related docs reviewed 2026-12-02)

| Topic | Confirmed from provider docs | Still unresolved / support-pending |
|---|---|---|
| Autoplacement | Site-wide auto units; exclusions by URL/section in YAN UI; blacklist attributes for elements | Whether calculator pages can safely host Autoplacement without collecting inputs/storage |
| `disableGrab` | Turns off **visible page-text** context collection for contextual targeting on **manual** unit render APIs | Whether Autoplacement page tags honor an equivalent; whether inputs/DOM/localStorage are out of scope |
| EU / personalized flags | Adfox/YAN docs describe `gdpr-consent-flag` / `cookie-consent-flag` for consent signaling | Exact wiring for current Autoplacement loader on first-calc.com |
| Form / DOM / LocalStorage | Provider claims context grab targets visible text, not hidden inputs/passwords | Owner support ticket still open; do **not** treat claims as complete same-origin isolation |

### Legal / regulatory (launch-relevant markets — high level)

| Market | Requirement class | Practical implication |
|---|---|---|
| **EEA / UK / CH** | Legal + Google EU User Consent Policy (if Google ads later) | Consent before non-essential advertising / storage access technologies; disclose vendors; allow refusal/withdrawal |
| **Brazil (LGPD / ANPD cookie guidance)** | Legal + recommended practice | Free, informed, unambiguous consent for non-essential advertising cookies; avoid pre-ticked banners; purpose specificity |
| **Germany** | EEA GDPR/ePrivacy apply | Same consent posture as EEA; do not rely on “analytics-only” claims for ad tags |
| **United States (general)** | Mostly provider + disclosure practice for current stack | Transparency in privacy policy; no invented CCPA claims without counsel |
| **Russia (YAN primary)** | Provider rules + local practice | Follow YAN participation/placement rules; keep disclosures accurate |

Recommended practice (not a substitute for counsel): granular consent categories (analytics vs advertising), no forced consent walls for core calculator use, and privacy-policy text that matches runtime.

---

## 4. Privacy policy changes

**Applied** on the tracked privacy page (`app/(tracked)/[locale]/(main)/privacy/page.tsx`):

- Local schedule / calculator processing  
- LocalStorage and same-origin script risk (explicitly **does not** claim third-party scripts cannot read LocalStorage)  
- Analytics — states Metrika may run on general pages; **not** on Shift Work while disabled  
- Advertising — YAN may run on general pages; **not** on Shift Work while disabled  
- Consent / controls, retention, export/sharing, third-party links  

Further localization of the privacy page into pt-BR / de / ru remains backlog (EN page updated first).

---

## 5. Activation checklist (pending Yandex support)

Before any Shift Work advertising activation:

1. Receive and record Yandex support answers on Autoplacement, `disableGrab` (or equivalent), automatic collection, form content, DOM access, and LocalStorage.  
2. Decide Autoplacement-on-tools vs **controlled manual blocks** fallback.  
3. Confirm consent UX for EEA/UK/CH and Brazil before loading non-essential tags.  
4. Align privacy policy + in-product notices with the chosen configuration.  
5. Keep Webvisor / session replay off sensitive tools.  
6. Keep personal schedule content out of ads and analytics payloads.  
7. Set `SHIFT_WORK_ADVERTISING_ENABLED` only after owner GO.  
8. Verify no unexpected vendor requests on privacy routes in Playwright.  
9. Do not claim complete technical isolation from same-origin JavaScript.  
10. `adFree` remains a future hook — no billing implementation.

---

## 6. Controlled manual advertising block fallback (plan only)

If Autoplacement cannot be verified as safe for interactive tools:

- Prefer explicit, visible, non-hidden ad unit containers on approved editorial/tool chrome only.  
- Render units only after consent where required.  
- Pass `disableGrab: true` on manual render APIs when supported.  
- Never place units in hidden DOM or iframes (YAN placement rules).  
- Do not wrap YAN calls through opaque third-party callback layers prohibited by participation rules.  
- Keep calendar controls unobstructed; no interstitial overlays that trap calculation UX.  

**Not implemented in 7C.1** — documentation and policy mode name only. No speculative vendor unit IDs invented.

---

## 7. Verification

| Check | Result |
|---|---|
| No advertising requests on Shift Work | Privacy layout + e2e (7B/7D/7C.1) |
| No Metrika requests on Shift Work | Same |
| Tracked Autoplacement preserved | Tracked layout unchanged |
| Advertising disabled / adFree policy | Unit tests |
| 59 page-locale combinations | Unchanged |
| noindex + sitemap exclusion | Unchanged |

---

## 8. Remaining activation blockers

1. Yandex support reply still pending.  
2. No production CMP wired for EEA/UK/CH/Brazil.  
3. Autoplacement-on-tools remains unverified.  
4. Same-origin LocalStorage residual risk remains open.  
5. Owner GO required to flip `SHIFT_WORK_ADVERTISING_ENABLED`.  
6. Phase 7E privacy/security gate still ahead.
