# Phase 7B — Privacy-Aware Yandex Metrika

**Status:** COMPLETE / ACCEPTED (Checkpoint #23) — collection remains disabled  
**Date:** 2026-12-02  
**Checkpoint #22:** `970f40cc7f40034a7a08d016b43620fe2563d282`  
**Checkpoint #23:** `f377620f026a64ee3c9abe8d76add4c536417787`  
**Authority:** D-20261202-01, D-20261202-02, D-20261202-04, Phase 7A event contract  

No custom analytics backend. No production Shift Work collection. No advertising activation.

---

## 1. Architecture

| Piece | Role |
|---|---|
| `lib/analytics/policy.ts` | Surfaces: `tracked`, `sensitive-tool`, `disabled`. Future `adFree` flag turns advertising off without billing code. |
| `lib/analytics/yandex-metrika.ts` | Existing counter **48325316**. Tracked bootstrap unchanged. Restricted bootstrap prepared but not mounted. |
| `lib/analytics/product-events.ts` | Typed allowlist. Validates, dedupes, swallows vendor errors. |
| Privacy layout | Still loads **no** Metrika or ads. `SHIFT_WORK_ANALYTICS_ENABLED = false`. |

Tracked calculator pages keep the current Metrika init (Webvisor, click map, link tracking) and Yandex Autoplacement.

---

## 2. Metrika configuration

Official init parameters (Yandex tag initialization, accessed 2026-12-02): `webvisor`, `clickmap`, `trackLinks`, `accurateTrackBounce`, `defer`, `sendTitle`.

Restricted profile, **not loaded**:

| Flag | Value | Why |
|---|---|---|
| `webvisor` | `false` | No session replay. Official multi-tag note: this stops replay on that init even if the counter settings include the replay module. |
| `clickmap` | `false` | No click map |
| `trackLinks` | `false` | No automatic outbound-link tracking |
| `accurateTrackBounce` | `false` | No extra bounce timer |
| `sendTitle` | `false` | Titles can contain private context |
| `defer` | `true` | No automatic hit; explicit hit uses origin + path only |
| referrer | empty | Query strings are not forwarded |

**Confirmed:** those flags exist and `webvisor: false` is the documented way to stop replay on a given init.

**Not confirmed / unresolved:**

- Counter-level **automatic goals** and **form analysis** are configured in the Metrika UI. Init flags do not document a per-page override for them.
- The same counter’s settings still enable Webvisor for tracked pages, so `tag.js` may still **contain** the replay module. `webvisor: false` is supposed to stop it running. That is not complete isolation.
- Yandex Advertising `disableGrab` / Autoplacement / localStorage remains an open support request (D-20261202-02). This phase does not turn ads on.
- A **separate counter** was not created. Use one only if the owner decides account-level form collection cannot be limited per page.

**Do not treat disabled Webvisor as complete protection from same-origin script access.**

---

## 3. Events

Allowlist: `tool_opened`, `calculation_completed`, `calculation_failed`, `preset_selected`, `export_completed`, `export_failed`, `share_clicked`, `share_completed`, `result_copied`, `comparison_completed`, `app_store_link_clicked`, `share_referral_visit`.

Parameters are closed enums (`tool_id`, `locale`, `preset_id`, `export_format`, `share_kind`, `channel`, `ok`, …). Schedule JSON, labels, dates, share text, export bodies, storage, and arbitrary URLs are rejected.

Share cancel does not emit `share_completed`. Successful PDF/ICS/CSV/print emit `export_completed`. Personal copy emits `result_copied`. App-store events exist as an API only — no promotion UI. Referral visits emit only for an allowlist that is currently **empty**, so unknown `ref` values are dropped.

Duplicates inside 1.5s with the same dedupe key are dropped (rerender / hydration / automatic recalculation).

While the master switch is false, validated events are **not sent**. Tests use a mock transport. No synthetic schedule data is sent to counter 48325316.

---

## 4. Activation

**Off.** Sensitive routes do not load `mc.yandex.ru`. Dual-root and hard navigation stay. Autoplacement stays off Shift Work.

Owner must decide, before any activation:

1. Confirm counter UI automatic goals / form analysis, or approve a separate counter.  
2. Wait for the Yandex support reply before any Shift Work ads.  
3. Consent and a privacy-policy update that matches real behavior.  
4. Explicitly set `SHIFT_WORK_ANALYTICS_ENABLED` in a later accepted phase.

---

## 5. Verification

Unit tests: `tests/unit/shift-work/phase7b-privacy-aware-metrika.test.ts`.

Mocked integration is not live vendor evidence. Existing privacy e2e still expects no Metrika on Shift Work; this phase does not change that runtime.
