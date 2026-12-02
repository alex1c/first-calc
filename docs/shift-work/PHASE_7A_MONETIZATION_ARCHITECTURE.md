# Phase 7A — Analytics, Monetization and App Ecosystem Architecture

**Status:** Findings accepted. Advertising posture **updated by D-20261202-02** — do not treat “no third-party ads on interactive tools” as a permanent rule. Safe Autoplacement on tools is an unverified hypothesis.  
**Date:** 2026-12-01 (inventory); note 2026-12-02  
**Branch:** `feature/shift-work-tools`  
**Worktree:** `D:\petProject\first-calc-shift-work`  
**Checkpoint #21:** `b4b90a8fd8b416deea31affd71ad1846a46a907f`  
**Authority:** Owner Checkpoint #21 + Phase 7A brief; STRATEGY; ROADMAP Phase 7; D-20261128-05; Phase 0C/2A privacy; Phase 3–6 reports  

**Companions:**  
[`PHASE_7A1_MONETIZATION_DECISION.md`](./PHASE_7A1_MONETIZATION_DECISION.md) ← **owner decision matrix / Stage 1–2 recommendation**  
[`PHASE_7A_PRIVACY_THREAT_MODEL.md`](./PHASE_7A_PRIVACY_THREAT_MODEL.md)  
[`PHASE_7A_ANALYTICS_EVENT_CONTRACT.md`](./PHASE_7A_ANALYTICS_EVENT_CONTRACT.md)

Planning and documentation only. No production code, ads/analytics activation, new dependencies, accounts, IndexNow, or indexing flips in this phase.

---

## 1. Scope reconciliation

Approved roadmap Phase **7** = mandatory safe analytics & monetization review before release-grade growth work.

| Subphase | Intent | This document |
|---|---|---|
| **7A** | Architecture and planning | **This delivery** |
| **7B** | Privacy-safe analytics | Specced; not implemented |
| **7C** | Advertising and consent | Specced; not activated |
| **7D** | App ecosystem integration | Specced; no store links without verified listings |
| **7E** | Consolidated privacy/security quality gate | Planned; one Codex checkpoint after implementation |

National presets remain per Checkpoint #21: BR 12×36/6×1 **DEFER** (Phase 9), BR 5×2 pack **REJECT**, Kontischicht **DEFER**.

---

## 2. Current infrastructure inventory

Legend: **Confirmed** = observed in this worktree source. **Assumption** = not verified in code or externally.

### 2.1 Analytics (tracked)

| Item | Status | Evidence |
|---|---|---|
| Yandex Metrika counter `48325316` | **Confirmed** | `lib/analytics/yandex-metrika.ts` |
| Webvisor | **Confirmed enabled** | `webvisor: true` in bootstrap |
| Clickmap / trackLinks / accurateTrackBounce | **Confirmed** | same bootstrap |
| App Router navigation `hit` tracker | **Confirmed** | `components/analytics/yandex-metrika.tsx` |
| Metrika on `(privacy)` | **Confirmed absent** | `app/(privacy)/layout.tsx`; unit + e2e probes |
| Google Analytics / GTM | **Confirmed absent** | no integration in app source |
| Custom Shift Work product events | **Confirmed absent** | no allowlist emitter yet |

### 2.2 Advertising (tracked)

| Item | Status | Evidence |
|---|---|---|
| Yandex `context.js` | **Confirmed** | `app/(tracked)/layout.tsx` |
| Yandex Autoplacement page id `19853636` | **Confirmed** | `ap-loader.js` + `data-page-id` |
| Ads on `(privacy)` | **Confirmed absent** | privacy layout + tests |
| Google AdSense tags | **Confirmed absent** in layouts | privacy policy **mentions** Google Ads generically (**copy assumption**, not proof of live AdSense) |

### 2.3 Consent / CMP

| Item | Status |
|---|---|
| IAB TCF / Google-certified CMP | **Confirmed absent** |
| Cookie banner / regional consent gate | **Confirmed absent** |
| Privacy policy page | **Confirmed** exists (`app/(tracked)/.../privacy/page.tsx`) — generic wording; does not fully describe Webvisor/Autoplacement/retention |

### 2.4 Privacy / security headers

| Item | Status |
|---|---|
| Dual roots `(privacy)` / `(tracked)` | **Confirmed** |
| Hard navigation into/out of Shift Work | **Confirmed** (`hardNavigateExternal`) |
| `first-calc-tracking=disabled` meta | **Confirmed** on privacy |
| Repository CSP in `next.config.js` | **Confirmed absent** — PHASE5A note: external Apache CSP **assumption** if any |
| Security headers (CSP/XFO/etc.) in Next config | **Confirmed absent** |

### 2.5 Verification, robots, sitemap

| Item | Status |
|---|---|
| Google site verification | **Confirmed** in both layouts’ metadata |
| Yandex Webmaster verification | **Confirmed** |
| Bing verification meta | **Not found** in layouts (**assumption:** may exist only in Bing UI) |
| `app/robots.ts` / `app/sitemap.ts` | **Confirmed** present; Shift Work release-controlled exclusion per SEO registry |
| IndexNow submissions | **Confirmed not activated** (governance) |

### 2.6 App promotion

| Item | Status |
|---|---|
| Reusable app promo components | **Confirmed absent** |
| RuStore / Google Play links in UI | **Confirmed absent** |
| Auth / cloud sync | **Confirmed absent** (correct — out of scope) |

### 2.7 Share

| Item | Status |
|---|---|
| Public tool Share = URL only | **Confirmed** product behavior (Phase 5B) |
| Personal result share with confirm | **Confirmed** |
| Metrika `reachGoal` for share | **Confirmed absent** |

---

## 3. Recommended analytics architecture

**Primary recommendation:**  

1. Keep **vendor Metrika (incl. Webvisor) strictly on `(tracked)`**.  
2. Implement **first-party allowlisted events** for Shift Work tools per `PHASE_7A_ANALYTICS_EVENT_CONTRACT.md` — no vendor JS on `(privacy)`.  
3. Add consent gating for tracked vendor tags where EU/UK/CH (and provider policy) require it — Phase **7C**.  
4. **No session replay** on any document that can render personal schedules.

Optional later: minimal server-side aggregation endpoint (same origin) — owner-approved in 7B, not 7A.

Preserve existing Metrika SPA `hit` semantics on tracked pages unless consent architecture replaces bootstrap.

---

## 4. Recommended advertising architecture

### 4.1 Comparison (planning)

| Approach | Privacy risk | Revenue potential | Intl coverage | Complexity | Consent | CWV/SEO |
|---|---|---|---|---|---|---|
| Keep Yandex Autoplacement on **tracked only** | Medium (cookies/scripts on tracked) | Medium (stronger RU/CIS **hypothesis**) | Uneven internationally | Low (already live) | Needed for EU/UK if serving those users | Existing async scripts; watch CLS |
| Isolated units on tracked editorial only | Lower than tool-page ads | Medium | Same as network | Medium | Same | Better control vs Autoplacement |
| Ads inside `(privacy)` interactive tools | **High** — rejected for first wave | Uncertain | — | High + threat T6 | Does not fix DOM risk | Bad for UX/CWV |
| Google AdSense (future) | Medium; needs **Google-certified CMP** for EEA/UK/CH personalized ads ([AdSense consent help](https://support.google.com/adsense/answer/13554116)) | Strong intl **hypothesis** | Broad | High (account, CMP, UX) | Strict for EEA/UK/CH | Script weight + CLS |
| Contextual / non-personalized only | Lower | Lower | Varies | Medium | Still often needs storage consent | Milder |

**Official YAN notes (accessed 2026-12-01):** non-resident partners can join with documents/payouts in USD/EUR/etc. ([YAN other legal entities](https://yandex.com/support/partner/en/payments/with-other-legal-entities)); resources must pass moderation and participation rules ([YAN rules](https://yandex.ru/legal/partner/en/)). **Do not assume** account eligibility, payment eligibility, or approval.

**AdSense:** EEA/UK/CH personalized ads require a **Google-certified CMP** with IAB TCF; TCF v2.3 transition mandatory for new TC strings from **1 March 2026** ([Google TCF guidance](https://support.google.com/adsense/answer/9804260)). Do not assume AdSense approval.

### 4.2 First-wave recommendation (refined in 7A.1)

Phase 7A initially leaned toward excluding interactive-tool third-party ads. **7A.1** clarifies that revenue remains strategic and that permanent exclusion of *all* tool monetization is **not** approved — while **safe vendor ads inside interactive privacy tools are still not established**.

**Stage 1 (7A.1 recommendation):**

1. **Sustain A** — Yandex on **`(tracked)` only**; no Metrika/Webvisor/YAN on `(privacy)` interactive tools.  
2. **Add D** — first-party promo / sponsorship / verified app CTAs on Shift Work surfaces (no third-party ad JS).  
3. **Reject B** — cross-origin iframe hosting of YAN unit tags conflicts with current official embedding guidance.  
4. **Defer C** — cross-origin isolation of schedule storage as a **future milestone** if apex script surface or residual T3 risk requires it.  
5. AdSense = **7C+** candidate with CMP/TCF — not assumed approved; not inside app/schedule origin.

See decision matrix in `PHASE_7A1_MONETIZATION_DECISION.md`.

**No advertising activation in 7A / 7A.1.**

---

## 5. Consent and regional requirements

Distinguish **law** (counsel), **ad-provider policy**, and **engineering recommendation**. This section is **not legal advice**.

| Region | Engineering reading | Provider notes | Recommendation |
|---|---|---|---|
| **EU/EEA + DE** | ePrivacy/GDPR-style consent expectations for non-essential cookies/trackers **hypothesis** needing counsel | AdSense: certified CMP + TCF for personalized ads | Prefer **certified CMP** over custom banner if AdSense or EU ad scale is planned |
| **UK** | Similar practical cookie consent expectations | Same Google CMP requirement for personalized ads | Same as EU for provider compliance |
| **Switzerland** | — | Google CMP requirement for personalized ads (per Google help) | If serving CH ads via Google |
| **Brazil** | LGPD may require disclosures/legal bases — **counsel** | YAN/AdSense policies still apply | Update privacy notice; assess CMP vs lighter notice for analytics-only |
| **US** | State privacy patchwork — **counsel** | Network policies | Avoid precise geolocation APIs; use coarse CDN/Accept-Language only if needed |
| **RU / other tracked traffic** | Existing Metrika/YAN already live | YAN offer/rules | Document Webvisor in privacy policy |

**Prefer existing compliant CMP** (e.g. Google CMP or other Google-certified) **if** EU/UK personalized ads are in scope — lower maintenance than a custom TCF stack.  
**Avoid** browser geolocation permissions and precise lat/long collection for consent routing.

### Unresolved questions

1. Legal basis and disclosure adequacy for **current** tracked Metrika+Webvisor+Autoplacement toward EU/UK/BR visitors.  
2. Whether first monetization release targets RU-heavy tracked traffic only (narrower consent scope) vs global.  
3. Counsel sign-off before AdSense application.  
4. Privacy policy rewrite timeline vs Phase 8 indexing.

---

## 6. App ecosystem plan

### Goals

Reusable promo blocks for website→app (and later app→website) without auth/sync.

### Rules

- Locale-appropriate copy via existing i18n namespaces.  
- Link **only** to verified, published store listings.  
- **Google Play promotion disabled** until a First Calc listing is public and owner-verified (none in repo today).  
- **RuStore** likewise gated until owner supplies a verified live URL (not invented here).  
- No unpublished package placeholders.  
- Outbound clicks: `app_store_link_clicked` per event contract; use `referrerpolicy` / no schedule data in URLs.  
- Measurement stays first-party or tracked-page-safe — never require Metrika on privacy tools.

### Components (7D design, not built)

- `AppPromoCard` / `AppPromoInline` with props: `locale`, `storeTargets`, `placement`.  
- Feature-flag or registry gate until listings verified.  
- Optional QR for desktop editorial pages.

### Explicit non-goals

Authentication, cloud sync, push of personal schedules to vendors.

---

## 7. SEO and growth measurement framework

Prepare (do **not** submit/index prematurely):

| Channel | Use |
|---|---|
| Google Search Console | Already verified; organic + locale performance after release gate |
| Bing Webmaster | Add verification when owner ready (**not found** in app meta today) |
| Yandex Webmaster | Already verified |
| First-party events | Tool engagement, export/share adoption, app referral |
| AI search visibility | Manual/sample checks where measurable; respect approved crawler policy |

**Crawlers / IndexNow:** preserve release-controlled indexing; proposed GPTBot/Google-Extended opt-outs remain **governance open questions** (DECISIONS). No IndexNow fire in Phase 7A.

Shift Work stays **noindex** until an explicit release/indexing gate.

---

## 8. Proposed Phase 7 implementation sequence

| Stage | Deliverable | Depends on | Acceptance criteria (summary) | Owner decisions |
|---|---|---|---|---|
| **7A** | Architecture docs (this set) | Checkpoint #21 | Threat model + event contract + sequence approved | Accept 7A; choose ads posture |
| **7B** | Privacy-safe analytics emitter + tests | 7A | Allowlist enforced; privacy routes vendor-free; Share semantics preserved | Collector hosting; retention |
| **7C** | Consent + advertising placement policy implementation | 7A (+ counsel as needed) | CMP or scoped consent on tracked; **no** tool-page ads unless explicitly overridden; CWV budgets | CMP vendor; AdSense yes/no; YAN changes |
| **7D** | App promo components | Verified listings + 7A | Only live store URLs; click events safe | Confirm store URLs |
| **7E** | Consolidated privacy/security gate | 7B–7D | Runtime probes, CSP plan, policy copy, regression suite | Release readiness |

**Codex:** one targeted independent privacy/security checkpoint **after implementation (around 7E)**, not after each subphase (D-20261201-14 selective Codex).

---

## 9. Decisions requiring owner approval

1. Accept Phase 7A architecture package.  
2. Hard rule: **no Metrika/Webvisor/ads on `(privacy)` interactive tools** for first monetization wave? (Recommended: **yes**.)  
3. Consent strategy: certified CMP vs deferred EU ad scale.  
4. AdSense pursuit timing vs sustain YAN-on-tracked-only.  
5. First-party analytics collector scope and retention.  
6. Privacy policy rewrite before any indexing/ads expansion.  
7. Bing verification + crawler opt-out timing.  
8. App store listing readiness before 7D.  
9. Authorize Phase **7B** brief when ready.

---

## 10. Restrictions reminder

No production code in 7A. No activation. No new dependencies/accounts. No merge/deploy/indexing. No 7A commit before acceptance.
