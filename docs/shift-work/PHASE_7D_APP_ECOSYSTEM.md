# Phase 7D — App Ecosystem Integration

**Status:** COMPLETE / ACCEPTED (Checkpoint #24) — international RuStore promotion temporarily disabled  
**Date:** 2026-12-02  
**Checkpoint #23:** `f377620f026a64ee3c9abe8d76add4c536417787`  
**Checkpoint #24:** `1a2ea0fe1717bb27a86fe0339c83e8a38cf0acfb`  
**Authority:** D-20261202-01, FREEMIUM_STRATEGY, Phase 7A app plan, Phase 7B event contract  

Temporary Phase 7 execution order while Yandex advertising support is pending: **7B → 7D → 7C → 7E**.

No Metrika activation. No advertising activation. No mobile-repo changes. No authentication or SaaS. No PWA/TWA implementation in this phase.

---

## 1. Architecture (preserved)

| Piece | Role |
|---|---|
| `lib/apps/types.ts` | Stable app/store/placement types reusable for future calculator categories |
| `lib/apps/registry.ts` | In-repo catalog — no service or database |
| `lib/apps/resolve-promotion.ts` | Release + verification + locale eligibility gate |
| `lib/apps/activation.ts` | Documented Google Play / RuStore activation checklist helpers |
| `lib/apps/promo-copy.ts` | EN / pt-BR / de copy with dictionary override support |
| `components/apps/app-promo-card.tsx` | Compact accessible outbound links; emits `app_store_link_clicked` |
| `locales/{en,pt-BR,de}/apps.json` | Localized promo strings |

Pages never hardcode store URLs. Unverified or release-hidden stores do not render.  
`AppPromoCard` mounts remain on hub and selected calendars; they render **nothing** while no eligible verified store is visible.

---

## 2. Final promotion visibility (Checkpoint #24)

| Store | Package | Listing | Current UI |
|---|---|---|---|
| **RuStore** | `com.calculatorplatform.shiftcalendar` | Verified public listing | **Temporarily disabled** on EN / pt-BR / de. `eligibleLocales: ['ru']` prepared for future Russian-language pages |
| **Google Play** | same package id prepared | Public listing **404** | **Disabled** until a verified public URL exists |

Infrastructure, localized copy, analytics wiring, and placement mounts are **preserved**.

### Activation requirements

**Google Play**
1. Confirm a publicly reachable Play listing for the package.  
2. Set `verified: true`, `url` to the live absolute HTTPS URL, `releaseVisible: true`.  
3. Keep `eligibleLocales` for the intended web locales (currently prepared: EN / pt-BR / de).  
4. Do not invent ratings, downloads, or capabilities.

**RuStore on Russian-language pages**
1. Ship a Russian Shift Work web locale surface when approved.  
2. Keep RuStore `eligibleLocales` including `ru` (already prepared).  
3. Confirm owner wants RuStore CTAs on that surface.  
4. Do not re-enable EN / pt-BR / de RuStore promotion without explicit owner approval.

**International RuStore**
- Currently **off**. Re-enable only with owner approval (update `eligibleLocales`).

---

## 3. Promotion placements (mounts kept)

| Surface | Placement | Runtime now |
|---|---|---|
| Shift Work hub | `hub` | Idle (null) on EN / pt-BR / de |
| Main calendar | `tool` | Idle |
| Firefighter / nurse / FIFO calendars | `tool` | Idle |

No popups, forced redirects, overlays, or third-party store SDKs.

---

## 4. Localization and eligibility

- Promo chrome localized for **EN**, **pt-BR**, and **de** (copy retained).  
- Eligibility is **registry-based**, not geolocation.  
- Mobile UI language remains recorded as **`ru` only**.  
- Google Play remains prepared without displaying unavailable listings.

---

## 5. Analytics

- Clicks would emit `app_store_link_clicked` when a CTA is visible.  
- `SHIFT_WORK_ANALYTICS_ENABLED` remains **`false`**.  
- No personal schedule data in event params or outbound URLs.

---

## 6. App-to-web integration plan (mobile repo — not modified)

1. About / Support website link to first-calc.com Shift Work (after indexing approval).  
2. Public tool deep links only — never personal schedules in URLs.  
3. Optional export footer links to matching public tools.  
4. Privacy-safe referral tokens (web allowlist currently empty).  
5. Future account / sync compatibility via versioned local backups.  
6. Do not publish unreleased / noindex pages as “live” from the mobile app.

---

## 7. Related strategic direction (not implemented here)

Owner-approved **post-release** Phase 9 research workstream: **First Calc Mobile Web** (PWA / TWA). See `docs/FREEMIUM_STRATEGY.md`, `docs/PROJECT_STRATEGY.md`, and D-20261202-07. Specialized React Native apps remain independent products. PWA/TWA must not delay the initial public release.
