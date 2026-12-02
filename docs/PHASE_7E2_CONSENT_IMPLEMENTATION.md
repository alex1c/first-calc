# Phase 7E.2 — Consent Implementation + 7E Remediation

**Status:** PROVISIONALLY ACCEPTED — verified in Phase 7E.3 quality gate  
**Date:** 2026-12-02  
**Baseline HEAD at start:** `6c4d38906f96f6acff4191b1ceac15549c95693d`  
**Worktree:** `D:\petProject\first-calc-shift-work`  
**Branch:** `feature/shift-work-tools`  
**Follow-on:** `docs/shift-work/PHASE_7E3_CONSENT_QUALITY_GATE.md`  

---

## 1. What shipped

### Consent Manager

| Piece | Location |
|---|---|
| Types / storage | `lib/consent/*` |
| UI copy + locales | `lib/consent/copy.ts`, `locales/*/consent.json` |
| Provider | `components/consent/consent-provider.tsx` |
| Banner + preferences | `components/consent/consent-manager.tsx` |
| Tracked vendor gate | `components/consent/tracked-vendor-gate.tsx` |
| Footer preferences link | `components/footer.tsx` |
| Tracked layout | `app/(tracked)/layout.tsx` — no SSR vendor scripts |
| Privacy layout | `app/(privacy)/layout.tsx` — Consent UI only; no vendors |

Behaviour:

- Accept all / Reject all / Customize  
- Optional categories denied by default; no preselection  
- Versioned LocalStorage; invalid/obsolete → fail closed + re-prompt  
- Cross-tab sync via `storage` + `first-calc:consent-change`  
- Withdrawal → persist + reload when vendors were initialized  
- Calculators usable without a choice (no cookie wall)

### Policy integration

`resolveCollectionPolicy` now returns `loadMetrika` / `loadAdvertising` /
`loadVendorScript`. Tracked surfaces require the matching consent grant.
`SHIFT_WORK_ANALYTICS_ENABLED` and `SHIFT_WORK_ADVERTISING_ENABLED` remain
`false` and override user consent on sensitive tools.

### Analytics remediations

- `calculation_completed` only when `schedule.ok`  
- Print → `export_handoff` (not `export_completed`)  
- Preset aliases including `24-on-48-off` → `24-48`  
- Event contract updated in `lib/analytics/product-events.ts`

### Privacy policy

EN tracked privacy page rewritten to distinguish local Shift Work vs server
calculators, LocalStorage, consent, Metrika/Webvisor on tracked pages after
consent, advertising, withdrawal, export/share, retention, and same-origin
storage limitations — without claiming legal certification or complete
isolation.

---

## 2. Network / consent matrix (expected)

| Scenario | Metrika | Ads | Notes |
|---|---|---|---|
| Fresh browser (tracked) | No | No | Banner visible |
| Reject all | No | No | Persists |
| Analytics only | Yes | No | |
| Advertising only | No | Yes | |
| Accept all | Yes | Yes | |
| After reload with saved grant | Per grant | Per grant | |
| Withdraw after init | No | No | Full reload |
| Invalid/obsolete record | No | No | Re-prompt |
| Shift Work after Accept all | No | No | Flags win |
| Calculator use without consent | N/A | N/A | Essential UI works |

Vendor hosts are mocked/intercepted in e2e — no synthetic schedules sent to
production vendors.

---

## 3. Tests and evidence

| Suite | Path |
|---|---|
| Consent storage | `tests/unit/consent/consent-storage.test.ts` |
| Policy / events | `tests/unit/shift-work/phase7b-privacy-aware-metrika.test.ts` |
| Ads readiness | `tests/unit/shift-work/phase7c1-advertising-readiness.test.ts` |
| Consent e2e | `e2e/shift-work-7e2-consent.spec.ts` |
| Shift Work vendor absence | `e2e/shift-work-7b.spec.ts`, `e2e/shift-work-7c1.spec.ts` |

Screenshots (mocked vendors):

- `docs/shift-work/evidence/phase-7e2/consent-desktop-banner.png`
- `docs/shift-work/evidence/phase-7e2/consent-desktop-preferences.png`
- `docs/shift-work/evidence/phase-7e2/consent-mobile-banner.png`
- `docs/shift-work/evidence/phase-7e2/consent-mobile-preferences.png`

Also run: full unit suite, TypeScript, lint, production build, Shift Work
locale/noindex/sitemap checks (59 combinations).

---

## 4. Residual risks

1. **Same-origin LocalStorage (T3):** tracked vendors granted after consent can
   still read origin storage — consent is not isolation.  
2. **Metrika Webvisor on tracked pages** after analytics consent — disclosed.  
3. **Provider Autoplacement/`disableGrab` confirmations** still open — Scenario A
   blocked.  
4. **Regional certified CMP / AdSense** deferred.  
5. **Localized privacy pages** beyond EN still backlog (footer labels exist).

---

## 5. Remaining blockers

### Release blockers (Scenario B path)

- Phase 8 QA / acceptance  
- Owner indexing / noindex flip plan  
- Privacy gate for real-data public release  
- Owner acceptance of this 7E.1–7E.2 package

### Monetization-only blockers

- Yandex support answers  
- Flip `SHIFT_WORK_*_ENABLED` only after separate owner GO  
- Scenario A consent/provider pack  
- Possible certified CMP for AdSense later

---

## 6. Recommended next step

Owner review and acceptance of Phase 7E.1–7E.2. Then proceed toward Phase 8
under Scenario B (Shift Work vendors remain off). Do not merge, deploy, or
index from this package alone.

**STATUS: PHASE 7E.1–7E.2 COMPLETE — READY FOR OWNER REVIEW**  
**STOP.**
