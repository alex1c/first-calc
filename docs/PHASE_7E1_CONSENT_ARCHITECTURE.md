# Phase 7E.1 — Consent Architecture (Global Prior Opt-In)

**Status:** OWNER-APPROVED MINIMAL ARCHITECTURE  
**Date:** 2026-12-02  
**Authority:** D-20261202-11  
**Scope:** Site-wide first-party Consent Manager — not a full CMP platform  

---

## 1. Decision summary

| Choice | Value |
|---|---|
| Geographic model | **Global same rules** — no geolocation |
| Default for optional categories | **Denied** (prior opt-in) |
| Categories | Essential (always on); Analytics; Advertising |
| Vendor scope now | Yandex Metrika (analytics); YAN Autoplacement (advertising) |
| Shift Work | Activation flags stay false; consent cannot override |
| Regional optimization | **Deferred** (timely release preferred) |
| External CMP accounts | **Not used** |

---

## 2. Focused provider / regulatory checks (implementation-necessary only)

### 2.1 Yandex Metrika

- Counter bootstrap already centralized (`lib/analytics/yandex-metrika.ts`).  
- Tracked profile may include Webvisor/clickmap when loaded — disclose accurately.  
- Restricted Shift Work profile remains prepared but unmounted.  
- No additional Metrika-only consent category beyond **analytics** for the current
  first-party manager.

### 2.2 Yandex Advertising Network / Autoplacement

- Existing page id `19853636` preserved on tracked root after **advertising** consent.  
- Provider docs reference GDPR/cookie consent flags for some integrations; the
  first-party manager gates **script load** before those tags run.  
- Additional certified-CMP signaling for other networks (e.g. Google AdSense) is
  **out of scope** and documented as future work.

### 2.3 Regulatory posture (non-legal advice)

- EEA/UK/CH and similar regimes generally require prior opt-in for non-essential
  tracking/advertising technologies — addressed by global prior opt-in.  
- LGPD-oriented expectations for optional cookies are addressed by the same
  global deny-by-default model.  
- This architecture is **not** a legal certification.

---

## 3. Architectural rules

1. Essential site/calculator function never blocked by consent (no cookie wall).  
2. Analytics and advertising are separate optional grants.  
3. Invalid / missing / obsolete LocalStorage consent records **fail closed**.  
4. Consent record is versioned (`first-calc-consent`, version `1`).  
5. Withdrawal persists denial; if vendors already initialized, perform a
   controlled full document reload (do not assume script-tag removal stops
   runtimes).  
6. Consent withdrawal must not delete Shift Work schedules or other essential
   application keys.  
7. Dual roots preserved: `(tracked)` may mount vendors after consent;
   `(privacy)` never mounts vendors while Shift Work flags are false.  
8. Hard navigation boundaries preserved.  
9. Consent is **not** technical storage isolation from same-origin scripts.

---

## 4. Future compatibility

| Capability | Status |
|---|---|
| Centralized advertising policy | Preserved (`resolveCollectionPolicy`) |
| Future `adFree` subscription hook | Preserved (callers pass false until billing) |
| Product First → Market First → SaaS Later | Preserved |
| PWA/TWA Phase 9 research | Preserved — not implemented |
| Google AdSense | May require a certified CMP + extra categories — **not implemented** |
| Regional TCF/IAB CMP | Deferred |

---

## 5. Explicit non-goals

- Full-featured CMP marketplace / vendor UI kits  
- Geolocation or country-specific templates  
- Cross-origin schedule migration  
- Shift Work analytics/advertising activation  
- SaaS, PWA, AdSense implementation now  

Related implementation report: [`PHASE_7E2_CONSENT_IMPLEMENTATION.md`](./PHASE_7E2_CONSENT_IMPLEMENTATION.md).
