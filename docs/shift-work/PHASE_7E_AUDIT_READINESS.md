# Phase 7E — Audit Readiness (Consolidated Review Package)

**Status:** AUDIT READY — no new functionality; Codex not invoked  
**Date:** 2026-12-02  
**Checkpoint #25:** `6c4d38906f96f6acff4191b1ceac15549c95693d`  
**Authority:** D-20261202-01 (freemium); D-20261202-02 (ads strategic); D-20261202-07 (PWA/TWA Phase 9); Phase 7A–7D / 7C.1 reports  

This package prepares an independent Phase 7 privacy/security review. It does **not** authorize advertising or analytics activation, CMP implementation, SaaS, PWA/TWA, merge, deploy, or indexing.

Preserved directions: Product First → Market First → SaaS Later; advertising remains a strategic monetization objective; PWA/TWA remains post-release Phase 9 research only.

---

## 1. Consolidated inventory

### 1.1 Analytics integration and event contracts

| Item | Location / status |
|---|---|
| Counter **48325316** | `lib/analytics/yandex-metrika.ts` — tracked bootstrap unchanged (Webvisor/clickmap/trackLinks on) |
| Restricted Shift Work profile | Prepared (`webvisor/clickmap/trackLinks/accurateTrackBounce/sendTitle` false); **not mounted** |
| Master switch | `SHIFT_WORK_ANALYTICS_ENABLED = false` in `lib/analytics/policy.ts` |
| Product events | `lib/analytics/product-events.ts` — typed allowlist, sanitization, dedupe |
| Event contract | `PHASE_7A_ANALYTICS_EVENT_CONTRACT.md`; implementation report `PHASE_7B_PRIVACY_AWARE_METRIKA.md` |
| Wiring | `shift-calendar-app.tsx`, `days-off-together-app.tsx` emit allowlisted events; vendor transport inactive while disabled |
| Account-level Metrika goals / form analysis | **Unresolved** — not controlled by page init alone |
| Tests | `tests/unit/shift-work/phase7b-privacy-aware-metrika.test.ts` (mocked vendor); `e2e/shift-work-7b.spec.ts` (absence) |

### 1.2 Advertising policy and activation flags

| Item | Location / status |
|---|---|
| Tracked Autoplacement **19853636** | `app/(tracked)/layout.tsx` — preserved |
| Master switch | `SHIFT_WORK_ADVERTISING_ENABLED = false` |
| Modes | `existing-autoplacement` \| `controlled-manual-blocks` \| `none` |
| Future `adFree` | Policy hook only — no billing |
| Safe Autoplacement on tools | **Working hypothesis** — Yandex support pending |
| Report | `PHASE_7C1_ADVERTISING_READINESS.md` |
| Tests | `phase7c1-advertising-readiness.test.ts`; `e2e/shift-work-7c1.spec.ts` |

### 1.3 Tracked and privacy root boundaries

| Boundary | Confirmed |
|---|---|
| Dual roots | `app/(tracked)` vs `app/(privacy)` |
| Privacy layout | No Metrika/ads scripts; `meta first-calc-tracking=disabled`; `data-privacy-surface="shift-work"` |
| Hard navigation | Into/out of Shift Work via hard document navigation |
| Indexing | noindex on Shift Work; sitemap exclusion; **59** page-locale combinations |
| Evidence | `PRIVACY_RUNTIME_EVIDENCE.md`; Phase 6F/7B/7C.1 e2e |

### 1.4 App promotion registry

| Item | Status |
|---|---|
| Registry / component | `lib/apps/*`, `components/apps/app-promo-card.tsx` |
| RuStore | Verified package `com.calculatorplatform.shiftcalendar`; **disabled** on EN/pt-BR/de; prepared for `ru` |
| Google Play | Prepared; **disabled** (public listing 404) |
| Report | `PHASE_7D_APP_ECOSYSTEM.md` |

### 1.5 Consent requirements

| Class | Summary |
|---|---|
| Provider | YAN/Adfox consent flags (`gdpr-consent-flag` / `cookie-consent-flag`); Autoplacement exclusions; `disableGrab` on manual units |
| Legal (EEA/UK/CH, LGPD BR) | Consent before non-essential advertising/storage access technologies; purpose specificity; refuse/withdraw |
| Product | No production CMP wired; consent modeled in policy (`consentGranted`) but inert while switches are false |

### 1.6 Privacy policy

| Item | Status |
|---|---|
| EN tracked page | Updated in Checkpoint #25 — local schedules, LocalStorage (does **not** claim third-party cannot read same-origin storage), analytics/ads off on Shift Work while disabled, consent, retention, export/share |
| Localization | pt-BR / de / ru privacy copy still backlog |

### 1.7 Same-origin localStorage exposure

| Fact | Implication |
|---|---|
| Storage is origin-scoped (`first-calc.com`) | Any script later running on the origin can read keys written by Shift Work |
| Dual-root + hard nav | Isolates **documents**, not origin storage |
| Disabled Shift Work vendor scripts | Do **not** eliminate exposure from **tracked** pages that already load Metrika/ads |
| Cross-origin migration | Documented option; **not started** (D-20261202-02) |

### 1.8 Pending provider confirmations

1. Yandex support: Autoplacement on calculator pages; `disableGrab`/equivalent; input fields; DOM; localStorage.  
2. Whether account-level Metrika automatic goals / form analysis can be limited per page or need a separate counter.  
3. Exact consent signaling for current Autoplacement loader on first-calc.com.

---

## 2. Release vs monetization gates

**Scenario B is a proposal, not an approved release decision.**

### Scenario A — Initial public release **with** approved Shift Work analytics and advertising

| Category | Items |
|---|---|
| **Mandatory release blockers** | Indexing/noindex flip plan; sitemap inclusion rules; Phase 8 QA; privacy policy matches **activated** behavior; consent UX for EEA/UK/CH/Brazil if ads/analytics cookies load; owner GO on Phase 8 |
| **Monetization-only blockers** | Yandex support answers; verified Autoplacement-or-manual-block config; `SHIFT_WORK_*_ENABLED` flipped only after GO; Webvisor remains off sensitive tools; allowlisted events only; tracked-page regression proof |
| **Privacy / security risks** | T1/T3/T6 reopen if vendor JS mounts on privacy docs; residual same-origin storage from tracked pages remains even after “safe” flags; policy must not overclaim isolation |
| **Required owner decisions** | Activate Scenario A vs defer monetization; approve CMP scope; approve counter settings / possible second Metrika counter; approve ad placement UX |
| **Required provider confirmations** | All §1.8 items |

### Scenario B — Initial public release **with Shift Work analytics and advertising disabled** (proposal)

| Category | Items |
|---|---|
| **Mandatory release blockers** | Same Phase 8 product/SEO/QA gates as today; privacy policy already states Shift Work vendor tags are off; keep dual-root isolation and noindex flip under owner control |
| **Monetization-only blockers** | Everything in Scenario A monetization list — **deferred** post-release or to a later Phase 7C activation brief |
| **Privacy / security risks** | Residual **T3** same-origin storage from tracked Metrika/ads pages remains; hard-nav regressions; tracked Autoplacement still active on non–Shift Work pages (disclose accurately) |
| **Required owner decisions** | Accept Scenario B as interim release posture (**proposal**); decide when to reopen monetization activation; accept residual T3 until a later hardening milestone |
| **Required provider confirmations** | Can remain pending for Shift Work activation; still useful for future 7C |

### Recommended posture (advisory — not a decision)

Prefer **Scenario B** for the **first** public Shift Work release while Yandex support and consent/CMP work remain open. Keep advertising as a strategic objective and activate via a dedicated owner brief after provider confirmation. Do **not** treat Scenario B as eliminating same-origin storage risk from tracked pages.

---

## 3. Independent audit checklist (Codex not invoked)

### 3.1 Scope areas

1. Third-party script isolation (privacy vs tracked)  
2. Sensitive data exposure (DOM, storage, share, export)  
3. Analytics payload validation (allowlist / sanitization / dedupe)  
4. Advertising activation controls (flags, modes, adFree)  
5. Consent requirements vs actual runtime  
6. Privacy policy accuracy  
7. App promotion eligibility  
8. Regression risks for existing tracked pages  

### 3.2 Exact files to review

```
lib/analytics/policy.ts
lib/analytics/yandex-metrika.ts
lib/analytics/product-events.ts
components/analytics/yandex-metrika.tsx
app/(tracked)/layout.tsx
app/(privacy)/layout.tsx
app/(tracked)/[locale]/(main)/privacy/page.tsx
components/shift-work/shift-calendar-app.tsx
components/shift-work/days-off-together-app.tsx
lib/apps/registry.ts
lib/apps/resolve-promotion.ts
lib/apps/activation.ts
components/apps/app-promo-card.tsx
docs/shift-work/PHASE_7A_PRIVACY_THREAT_MODEL.md
docs/shift-work/PHASE_7A_ANALYTICS_EVENT_CONTRACT.md
docs/shift-work/PHASE_7B_PRIVACY_AWARE_METRIKA.md
docs/shift-work/PHASE_7C1_ADVERTISING_READINESS.md
docs/shift-work/PHASE_7D_APP_ECOSYSTEM.md
docs/shift-work/PRIVACY_RUNTIME_EVIDENCE.md
docs/FREEMIUM_STRATEGY.md
docs/shift-work/DECISIONS.md
```

### 3.3 Commands

```bash
cd D:\petProject\first-calc-shift-work
git rev-parse HEAD
npm.cmd ci
npx.cmd tsc --noEmit
npm.cmd run lint
npm.cmd test -- --run tests/unit/shift-work/phase7b-privacy-aware-metrika.test.ts tests/unit/shift-work/phase7c1-advertising-readiness.test.ts tests/unit/shift-work/phase7d-app-ecosystem.test.ts tests/unit/shift-work/privacy-surface.test.ts
npm.cmd run build
npx.cmd playwright test e2e/shift-work-7b.spec.ts e2e/shift-work-7c1.spec.ts e2e/shift-work-7d.spec.ts
```

Optional broader regression (after successful build):

```bash
npx.cmd playwright test e2e/shift-work-6f.spec.ts
```

### 3.4 Reproducible test scenarios

| ID | Scenario | Expect |
|---|---|---|
| A1 | Open `/shift-work` and `/shift-work/calendar` | HTTP 200; `first-calc-tracking=disabled`; zero `mc.yandex.ru` / `yandex.ru/ads` scripts and network |
| A2 | Open a tracked calculator page (e.g. `/calculators`) | Existing Metrika + Autoplacement still present (regression) |
| A3 | Unit: `resolveCollectionPolicy` sensitive + consent | `loadVendorScript=false`, `advertising=none` while switches false |
| A4 | Unit: tracked + `adFree:true` | Script may load; `advertising=none` |
| A5 | Unit: product events with synthetic schedule markers | Rejected / not forwarded |
| A6 | Unit: `app_store_link_clicked` while analytics disabled | Validates; `sent=false`; mock transport not called |
| A7 | Unit/e2e: EN hub app promo | No RuStore/Google Play CTA rendered |
| A8 | Hard navigation privacy ↔ tracked | No soft-nav retention of vendor JS into privacy document (existing hard-nav contract) |
| A9 | Privacy policy text vs runtime | Must state Shift Work ads/analytics off; must not claim LocalStorage is unreachable by same-origin scripts |
| A10 | Do **not** send synthetic personal schedules to production Metrika counter | Audit uses mocks / absence checks only |

### 3.5 Out of scope for this audit invocation prep

- Implementing CMP  
- Flipping enable flags  
- Creating a second Metrika counter  
- Cross-origin storage migration  
- PWA/TWA/service worker  
- Codex execution (owner invokes separately)

---

## 4. Pending owner decisions

1. Accept or reject **Scenario B** as the interim public-release monetization posture (proposal only today).  
2. When to invoke the independent Codex Phase 7E privacy checkpoint.  
3. Whether to wait for Yandex support before any Shift Work monetization activation brief.  
4. CMP scope and markets for first indexed release.  
5. Re-enable RuStore on international pages vs wait for Google Play / Russian web locale.  
6. Timing of Phase 8 indexing flip relative to monetization activation.

---

## 5. Related reports

| Phase | Document |
|---|---|
| 7A | `PHASE_7A_MONETIZATION_ARCHITECTURE.md`, `PHASE_7A_PRIVACY_THREAT_MODEL.md`, `PHASE_7A_ANALYTICS_EVENT_CONTRACT.md` |
| 7A.1 | `PHASE_7A1_MONETIZATION_DECISION.md` (historical; superseded where noted) |
| 7B | `PHASE_7B_PRIVACY_AWARE_METRIKA.md` |
| 7C.1 | `PHASE_7C1_ADVERTISING_READINESS.md` |
| 7D | `PHASE_7D_APP_ECOSYSTEM.md` |
