# Phase 7A — Privacy Threat Model (Shift Work Monetization)

**Status:** COMPLETE — architecture / planning only (no activation)  
**Date:** 2026-12-01  
**Checkpoint #21:** `b4b90a8fd8b416deea31affd71ad1846a46a907f`  
**Authority:** Owner Checkpoint #21 + Phase 7A brief; Architecture privacy contracts; Phase 2A evidence; D-20261128-05  

This model distinguishes **confirmed** repo behavior from **hypotheses**. Consent alone is **not** technical data isolation.

---

## 1. Assets

| Asset | Where it lives today | Sensitivity |
|---|---|---|
| Schedule configuration (cycle, TZ, start times) | Browser memory + localStorage (Phase 5A workspace) | High |
| Custom shift names / labels | DOM + persistence JSON | High (often personal/employer jargon) |
| Assignment dates, overrides, cancel/replace | DOM + persistence | High |
| Comparison schedules (Days Off Together) | Session-only UI state | High |
| Backup / export blobs (JSON, PDF, ICS, CSV) | User device downloads; transient client memory | High |
| Personal result-share text | Clipboard / Web Share payload (user-confirmed) | High if shared; must never hit analytics |
| Public tool Share URL | Clipboard — public path only | Low (by design) |
| URLs / titles / referrers | Browser + tracked-layout Metrika | Medium if they ever encoded config (they must not) |

---

## 2. Trust boundaries (confirmed)

| Boundary | Confirmed mechanism |
|---|---|
| Dual App Router roots | `app/(privacy)` vs `app/(tracked)` |
| Privacy layout | No Metrika / Ads / Autoplacement scripts; `meta first-calc-tracking=disabled`; `data-privacy-surface="shift-work"` |
| Tracked layout | Metrika bootstrap (Webvisor + clickmap) + Yandex `context.js` + Autoplacement loader |
| Navigation into/out of Shift Work | Hard document navigation (`hardNavigateExternal` on privacy Header) so prior third-party JS does not retain the privacy document |
| Indexing | Release-controlled noindex on Shift Work SEO registry; sitemap excludes Shift Work |

**Runtime evidence:** `PRIVACY_RUNTIME_EVIDENCE.md` (Phase 2A) + Phase 6F privacy probes.

---

## 3. Threat scenarios

### T1 — Session replay / automatic capture on a privacy document

- **Vector:** Webvisor or similar replay if Metrika were loaded on `(privacy)`.  
- **Impact:** DOM may show custom labels, assignment grids, notes.  
- **Current control:** Metrika omitted from privacy layout (**confirmed**).  
- **Residual:** Future “consent-gated Metrika on tools” would **reopen** T1 — rejected for sensitive tools in Phase 7 analytics contract.

### T2 — Same-origin third-party script after soft navigation

- **Vector:** If a soft SPA transition kept Metrika/Ads JS alive while mounting Shift Work UI, scripts could read localStorage / DOM.  
- **Current control:** Dual roots + hard navigation into/out of privacy tree (**confirmed** intent and tests).  
- **Residual:** Any future soft-nav shortcut that skips hard reload is a **STOP** regression.

### T3 — Same-origin script access from a *tracked* page to localStorage written by Shift Work

- **Fact:** localStorage is origin-scoped (`first-calc.com`). Scripts on `/calculators` can technically read keys written by `/shift-work/calendar` if they know/enumerate keys.  
- **Hypothesis:** Yandex scripts do not currently target First Calc workspace keys — **unverified vendor behavior**.  
- **Engineering stance:** Do **not** rely on vendor goodwill. Prefer:  
  1. Keep vendor JS off privacy documents;  
  2. Avoid putting highly identifying payloads in localStorage when avoidable;  
  3. Consider key naming that is non-descriptive;  
  4. Never send workspace JSON to third parties;  
  5. Evaluate future hardening (partitioning strategies) without breaking Phase 5A contracts.  
- **Verdict:** Dual-root architecture is **necessary and currently sufficient for document-level isolation**, but **not sufficient alone** against same-origin storage inspection by any script that later runs on the origin. Monetization must not place high-privilege vendor JS on privacy documents.

### T4 — Analytics event over-collection

- **Vector:** Custom `ym(reachGoal)` / first-party events with schedule params, labels, ISO dates, export bodies.  
- **Control (proposed 7B):** strict allowlist — see `PHASE_7A_ANALYTICS_EVENT_CONTRACT.md`.

### T5 — Referrer / URL leakage

- **Vector:** Query params encoding config; Referer to third parties.  
- **Current control:** Share First = public tool URL only; personal config not in URLs (**confirmed** product contract).  
- **Residual:** Keep forbidding config in query strings; watch outbound app-store links (`referrerpolicy`).

### T6 — Advertising scripts on interactive tools

- **Vector:** Autoplacement / AdSense on calendar DOM → layout shift, clickmap adjacency, possible DOM scraping.  
- **Recommendation:** Prefer ads on **tracked editorial / hub surfaces** after release; **no ads inside interactive privacy tool chrome** unless a later owner decision with stronger isolation proof.

### T7 — Export / backup exfiltration

- **Vector:** Telemetry attaching file contents or ICS/CSV text.  
- **Control:** Export events may record **format + success/fail enum only** — never payload.

### T8 — Consent theater

- **Risk:** Banner click without technical enforcement still loads Webvisor on sensitive pages.  
- **Rule:** Consent is necessary but not sufficient. Webvisor stays off sensitive tools. Vendor tags on calculator pages stay off until Yandex capabilities are verified; a consent banner alone does not authorize them.

---

## 4. Is dual-root enough for safe monetization?

| Question | Answer |
|---|---|
| Enough to keep Metrika/Ads off personal schedule documents today? | **Yes** (confirmed by layout + tests + runtime probes) |
| Enough to monetize *tracked* site pages safely relative to schedule DOM? | **Mostly yes**, if hard-nav boundary holds |
| Enough against same-origin localStorage inspection from tracked pages? | **No absolute guarantee** — treat as residual risk; do not load extra powerful scripts without review |
| Enough for session replay anywhere schedules render? | **Only if replay stays off those documents forever** |

**2026-12-02 note (D-20261202-02):** residual same-origin script access to `localStorage` remains **documented and unsolved**. It is not a reason to start cross-origin migration in Phase 7. It is a reason not to activate advertising on Shift Work until Yandex confirms it will not collect input fields or storage for ad purposes (support request open; **hypothesis only**). Webvisor stays off sensitive tools regardless. Consent and an updated privacy disclosure are required before any activation. Controlled ad blocks are the fallback if Autoplacement cannot be made safe.

**Prior 7A.1 recommendation (retained, not the current rule):**

- Stage 1 was tracked third-party ads (**A**) + first-party promo (**D**), without vendor ad JS on interactive tools.  
- Reject advertising-iframe “isolation” (**B**) — still stands.  
- Cross-origin storage isolation (**C**) is recorded but **not started**.

Consent-only Metrika/Webvisor on tools remains rejected.

---

## 5. Open questions for owner / counsel

1. Accept Stage 1 residual T3 vs schedule Stage 2 (**C**) storage isolation?  
2. Confirm **no third-party ad JS / no replay** on interactive privacy tools until C (or stronger) + explicit acceptance — while allowing **first-party** promo (**D**)?  
3. Legal basis narrative for existing tracked Metrika (RU-centric) vs EU/UK/BR visitors to tracked pages.  
4. Whether privacy policy rewrite is required before any Shift Work indexability or ads expansion.  

Detail: [`PHASE_7A1_MONETIZATION_DECISION.md`](./PHASE_7A1_MONETIZATION_DECISION.md).
