# Phase 7A — Analytics Event Contract

**Status:** COMPLETE — contract for Phase 7B implementation (not activated)  
**Date:** 2026-12-01  
**Checkpoint #21:** `b4b90a8fd8b416deea31affd71ad1846a46a907f`  
**Authority:** Phase 7A brief; Phase 5B Share semantics; Phase 2A privacy isolation; D-20261128-05  

No raw schedule values, personal identifiers, custom labels, exact assignment dates, or export contents. No session replay on sensitive tools.

---

## 1. Architecture preference (revised 2026-12-02)

| Layer | Role |
|---|---|
| **A. Existing Yandex Metrika** | **Preferred** for the initial release, with privacy restrictions: no Webvisor on sensitive tools; no schedule or user-entered calculation content in hits or goals |
| **B. Allowlisted product goals** | Preferred add-on (`reachGoal` or equivalent) using the event names below — only if the vendor call cannot attach input values, DOM text, or localStorage |
| **C. Custom first-party collector** | **Not the default.** Build only if Metrika cannot meet the privacy bar. Retention 30 days raw / 24 months anonymous aggregates remains the evaluation default **if** a collector is justified |

**Confirmed today:** Metrika page hits and Webvisor are on **`(tracked)` only**. Shift Work has no custom events yet.  
**Not assumed:** that vendor analytics can safely see schedule content. If it cannot be restricted, do not send those pages to Metrika.

Preserve dual-root until a verified advertising configuration is approved. No session replay on sensitive tools. No personal schedule data in events.

---

## 2. Approved Share semantics (preserve)

From Phase 5B / product FR-SHARE:

| Action | Meaning | Analytics implication |
|---|---|---|
| **Public tool Share** | Copies/shares the **public tool URL only** | May emit `share_clicked` / `share_completed` with `share_kind=public_tool` |
| **Personal result share** | User confirms; may include personal summary text via Web Share / copy | May emit success/cancel enums only — **never** summary text, hours detail lists, or dates |
| Cancel / dismiss | No clipboard write | `share_completed` must **not** fire |

Do not redefine Share to include configuration payloads.

---

## 3. Event allowlist

All events are **enums + safe dims**. Unknown params must be dropped by the client emitter.

| Event name | When | Allowed parameters | Prohibited |
|---|---|---|---|
| `tool_opened` | Interactive tool island ready | `tool_id` (registry page id or stable slug enum), `locale` | schedule JSON, labels |
| `calculation_completed` | Engine projection succeeds for current view (`schedule.ok`); never on failed builds | `tool_id`, `result_kind` (`month`\|`year`\|`date_lookup`\|`compare`\|`days_off`), `ok=true` | inputs, dates, hours values |
| `calculation_failed` | Validation/engine failure shown | `tool_id`, `error_class` (enum: `validation`\|`overflow`\|`unsupported`\|`unknown`) | raw messages with user text |
| `preset_selected` | User picks catalog preset / template | `preset_id` (catalog id; engine aliases normalized e.g. `24-on-48-off`→`24-48`), `tool_id` | custom cycle bodies |
| `export_completed` | PDF/ICS/CSV finished with verified completion | `tool_id`, `export_format` (`pdf`\|`ics`\|`csv`\|`print`), `ok` | file bytes, filenames with PII |
| `export_handoff` | Browser print (or similar) handoff where completion cannot be verified | `tool_id`, `export_format` (`print`) | treat cancelled print as completed |
| `export_failed` | Export error | `tool_id`, `export_format`, `error_class` | stack traces with schedule |
| `share_clicked` | User opens share UI | `tool_id`, `share_kind` (`public_tool`\|`personal_result`) | — |
| `share_completed` | Confirmed share/copy success | `tool_id`, `share_kind`, `channel` (`web_share`\|`clipboard`\|`unknown`) | shared text |
| `result_copied` | Explicit copy of personal result after confirm | `tool_id` | clipboard contents |
| `comparison_completed` | Days Off Together compute succeeds | `tool_id` (fixed), `ok=true` | either schedule |
| `app_store_link_clicked` | Outbound store CTA | `store` (`google_play`\|`rustore`\|`other`), `locale`, `placement` | — |
| `share_referral_visit` | Landing with allowlisted referral param | `ref` (enum allowlist only), `locale`, `landing_tool_id?` | free-text ref |

**Pageviews:** continue Metrika `hit` on **tracked** routes only. Privacy tools may optionally emit first-party `tool_opened` without vendor pageview APIs.

---

## 4. Parameter rules

### Allowed dimensions (global)

- `locale`: `en` \| `pt-BR` \| `de` \| site locales on tracked pages  
- `tool_id` / `preset_id`: stable registry / catalog identifiers  
- Boolean `ok`  
- Small enums listed above  
- `app_version` / `schema_version` for first-party collector (optional)

### Prohibited everywhere

- Custom shift names, notes, employer strings  
- ISO civil dates, timestamps, timezones as free strings (use no date params)  
- Nominal/elapsed minute values, free-day counts, crew offsets  
- Full or partial workspace JSON / backup  
- Export/PDF/ICS/CSV bodies  
- Clipboard / Web Share text  
- Emails, phone numbers, account ids (none exist today — keep it that way)  
- Raw URLs containing query config  
- Session replay payloads  

### Aggregation & retention (7A.1 evaluation defaults)

| Store | Retention | Notes |
|---|---|---|
| First-party raw allowlisted events | **30 days** | Then delete; no schedule payloads by schema |
| Anonymous aggregate statistics | **24 months** | Counts by event, locale, tool_id, day — not unique users |
| Unique-user / retention cohorts | **Deferred** | Requires explicit identifier decision + legal basis — not Stage 1 |
| Vendor Metrika | Vendor default | Tracked pages only; document in privacy policy |

**Avoid:** unnecessary identifiers, browser fingerprinting, and persistent first-party tracking cookies for product analytics.

**Collector ops (7B):** validate/drop unknown keys; body size limits; rate limit; do not persist raw client IPs on event rows; reverse-proxy logs stay on short ops retention separate from analytics; automated raw TTL deletion.

Exact retention remains an **owner/legal** confirmation before 7B ships. See `PHASE_7A1_MONETIZATION_DECISION.md` §4.

---

## 5. Emission rules by surface

| Surface | Metrika / Webvisor | First-party allowlist events | Ads tags |
|---|---|---|---|
| `(privacy)` Shift Work tools | **Forbidden** | Allowed if implemented without vendor JS | **Forbidden** (7A recommendation) |
| `(privacy)` editorial Shift Work pages | **Forbidden** | Optional `tool_opened`-like page marks via first-party only | Deferred — owner decision |
| `(tracked)` calculators / marketing | Existing Metrika OK pending consent review | Optional | Existing Yandex Autoplacement; future CMP-gated |

---

## 6. Implementation constraints for 7B (not started)

1. Single typed emitter module; strip unknown keys.  
2. Unit tests: prohibited fixtures must not appear in outbound payloads.  
3. E2E: privacy routes still show zero `mc.yandex.ru` / ads / webvisor.  
4. No new dependencies in 7A; 7B dependency choices require owner approval.  
5. Do not register new external analytics accounts in 7A.

---

## 7. Open questions

1. First-party collector hosting (same origin route vs deferred)?  
2. Whether tracked-page Metrika needs CMP before EU/UK scaling.  
3. Exact retention periods and privacy-policy wording update timing.
