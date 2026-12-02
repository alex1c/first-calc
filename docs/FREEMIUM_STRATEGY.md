# First Calc — Freemium Strategy (Platform)

**Status:** Owner-approved direction — **2026-12-02**  
**Authority:** Owner strategic update (this session); does not authorize implementation by itself  
**Parent:** [`PROJECT_STRATEGY.md`](./PROJECT_STRATEGY.md)  
**Shift Work detail:** [`shift-work/STRATEGY.md`](./shift-work/STRATEGY.md)  
**Decision:** D-20261202-01 in `docs/shift-work/DECISIONS.md`

Planning only. No prices, tiers, payment providers, or premium feature boundaries are defined here.

---

## Principle

**Product First → Market First → SaaS Later.**

| Horizon | Intent |
|---|---|
| **Now (through Phase 8 release)** | High-quality **free** product; international launch; organic growth; advertising monetization; mobile-app promotion; learn from real demand |
| **Long-term (post-release, separate approval)** | Free ad-supported access; paid ad-free access with advanced functionality; possible platform-wide subscription; unified First Calc account; cloud storage and sync; web + mobile ecosystem |

**Do not implement SaaS before the initial public release.**  
Existing free functionality is preserved. Authentication, billing, and cloud storage are **not** release milestones.

---

## Current priority (pre-release)

1. Deliver a useful free calculator / planner product (Shift Work first).  
2. Launch internationally (EN, pt-BR, de already in Phase 6 for Shift Work).  
3. Maximize organic growth (SEO / AEO / GEO, sharing) under release-controlled indexing.  
4. Monetize through advertising once provider capabilities and privacy requirements are **verified** — not before. Tracked Metrika/ads are gated by the global prior-opt-in Consent Manager (D-20261202-11); Shift Work activation flags remain off until a separate owner GO.  
5. Promote mobile applications only via **verified** public listings.  
6. Learn from real market demand after launch (Phase 9).  
7. After release, research **First Calc Mobile Web** (installable PWA / possible TWA store distribution) without delaying Phase 8.

---

## Post-release mobile web direction (approved strategy — not implementation)

**Decision:** D-20261202-07  

Owner approves **PWA / TWA** as a **post-release strategic direction** and Phase 9 research/feasibility workstream named **First Calc Mobile Web**.

Future evaluation topics (hypotheses until researched):

- Installable PWA experience  
- Android and iOS installation UX  
- Offline availability for suitable calculators  
- Service worker and cache update strategy  
- Trusted Web Activity distribution through Google Play  
- RuStore distribution feasibility  
- Store policy compliance  
- Advertising compatibility  
- Future account, subscription, and synchronization integration  
- A universal First Calc calculators and tools web application  

**Constraints**

- Existing specialized React Native applications remain **independent products**.  
- PWA / TWA **must not delay** the initial public release.  
- No PWA, TWA, or service-worker implementation is authorized by this section alone.

Distinguish: owner-approved strategic direction ≠ verified technical/commercial feasibility.

---

## Long-term freemium shape (not specified)

Documented as direction only:

- Free tier remains advertising-supported.  
- Paid access removes ads and may add advanced functionality (boundaries **TBD**).  
- A later platform-wide subscription may cover multiple First Calc tools.  
- A unified account, cloud storage, and sync may follow — subject to research and owner approval.  
- Web and mobile stay one ecosystem.

No final prices. No payment-provider selection. No premium cut-line in this document.

---

## Architectural implications (preserve; do not over-build)

| Constraint | Meaning now |
|---|---|
| Calculation engines | Independent of authentication and billing |
| Local-first | Schedules and calculator inputs work without an account |
| Storage | Current local persistence stays; future storage should be a **replaceable asynchronous adapter**, not a rewrite of the engine |
| Data contracts | Backup/export schemas stay **versioned** so a later account sync can read them |
| Accounts | Future platform-wide identity must be compatible with local workspaces — not required to use the product |
| Advertising policy | One centralized policy that can later grant **ad-free** to subscribers without scattering ad tags |

Avoid speculative SaaS abstractions and premature infrastructure (auth servers, billing, sync backends) before release.

---

## What this does not change

- Privacy contracts: personal schedule content must not be sent to ads or analytics.  
- Dual-root isolation remains until a verified, owner-approved advertising configuration replaces it.  
- No early B2B workforce-management product.  
- Phase 0–9 order stands: Phase 7 monetization/analytics/apps → Phase 8 public release → Phase 9 growth and expansion. SaaS is **after** release, not a hidden Phase 7–8 milestone.

---

## Related Phase 7 revision

Owner does **not** approve a permanent ban on advertising beside interactive tools.  
Safe Yandex Autoplacement on those tools is a **working hypothesis** pending Yandex support (disableGrab, inputs, localStorage) — not a verified fact.  
Cross-origin storage migration is **not** started.  
See [`shift-work/PHASE_7A1_MONETIZATION_DECISION.md`](./shift-work/PHASE_7A1_MONETIZATION_DECISION.md) (historical options + supersession note) and D-20261202-02.
