# Phase 7A.1 — Monetization and Origin Isolation Decision

**Status:** Historical option analysis — **permanent tool-ad exclusion superseded by D-20261202-02** (2026-12-02)  
**Date:** 2026-12-01 (analysis); revised note 2026-12-02  
**Baseline / Checkpoint #21:** `b4b90a8fd8b416deea31affd71ad1846a46a907f`  

> **2026-12-02 owner direction.** Revenue stays strategic. Interactive tools are **not** permanently excluded from advertising. Safe Yandex Autoplacement on those tools is a **working hypothesis** pending the owner’s Yandex support request (disableGrab, Autoplacement, input fields, localStorage) — **not a verified fact**. Do not activate Shift Work ads until that reply and privacy requirements are confirmed. Controlled ad blocks remain the fallback. Cross-origin migration (**option C**) is **not** started. A custom first-party analytics backend is **not** the default; prefer privacy-restricted Metrika plus allowlisted goals. The Stage 1 “A + D only / no vendor ads on tools” text below is retained as the prior recommendation.

**Authority:** Owner Phase 7A.1 brief; accepted Phase 7A findings; STRATEGY revenue requirement; privacy contracts  

**Updates:** revises 7A recommendation that permanently excluded interactive-tool monetization; revenue remains a strategic requirement. **Planning only** — no activation, code, accounts, or commit.

Companions: [`PHASE_7A_MONETIZATION_ARCHITECTURE.md`](./PHASE_7A_MONETIZATION_ARCHITECTURE.md), [`PHASE_7A_PRIVACY_THREAT_MODEL.md`](./PHASE_7A_PRIVACY_THREAT_MODEL.md), [`PHASE_7A_ANALYTICS_EVENT_CONTRACT.md`](./PHASE_7A_ANALYTICS_EVENT_CONTRACT.md).

---

## 0. Non-assumptions (hard)

1. Consent / CMP alone ≠ technical isolation of schedule data.  
2. Dual-root + hard navigation alone ≠ protection of **same-origin** `localStorage` from vendor JS on **other** tracked pages.  
3. CSP alone ≠ storage isolation (CSP does not create a new storage origin).  
4. Encryption with keys readable by page JS ≠ confidentiality from same-origin scripts.  
5. An advertising iframe on a privacy page does **not** isolate storage if the **top-level document** (or any same-origin tracked page later) still runs vendor JS that can read `localStorage`.  
6. Provider approval, payout eligibility, and fill rates are **not invented**.

---

## 1. Option evaluation

### A — Dual-root; ads only on `(tracked)` pages

| Dimension | Assessment |
|---|---|
| **Security boundary** | Document isolation: privacy docs have no Metrika/Ads (**confirmed**). |
| **Same-origin localStorage** | **Residual exposure:** workspace keys on `first-calc.com` remain readable by any script later running on the same origin (e.g. tracked Metrika after hard-nav to `/calculators`). |
| **DOM / runtime** | Schedule DOM not present on tracked pages after hard navigation; privacy docs vendor-free. |
| **YAN compatibility** | **High** — current Autoplacement/`context.js` already on tracked layout; aligns with “put loader in page head / unit in visible container, not hidden iframe” ([YAN banner embedding](https://yandex.com/support/partner/en/web/units/types/banner)). |
| **Provider restrictions** | Existing live integration; no new approval assumed for *keeping* it. |
| **Consent** | Still needed for EU/UK/CH if those users hit tracked pages with cookies/ads — separate from Shift Work tools. |
| **SEO / SSR** | Neutral; Shift Work SSR unchanged. |
| **CWV** | Ads weight stays off privacy tools; tracked pages keep current script cost. |
| **Mobile UX** | No ad chrome on calendars. |
| **Persistence / migration** | None. |
| **Deploy complexity** | Lowest. |
| **Monetization coverage** | **Tracked site only** (calculators, marketing). Interactive Shift Work pages: **$0 from third-party ads**. |

**Verdict:** Viable **Stage 0 / baseline** revenue path. Does **not** by itself monetize interactive tools.

---

### B — Cross-origin isolated advertising iframes (ads iframe ≠ app origin)

| Dimension | Assessment |
|---|---|
| **Security boundary** | Iframe content origin can be isolated from parent **DOM**; parent still owns schedule DOM/storage if tool stays on parent. |
| **Same-origin localStorage** | **Not solved** if tool+storage remain on `first-calc.com` and any same-origin page runs vendor JS. Ads-in-iframe does not remove Metrika on tracked pages. |
| **DOM / runtime** | Parent schedule DOM still exposed to parent-origin scripts; iframe ads cannot read cross-origin parent DOM (good for ad sandbox) but also means **YAN tag-in-iframe is the wrong direction**. |
| **YAN compatibility** | **Poor / non-compliant for intended use:** official guidance — do **not** place the ad tag in a hidden DOM node or **iframe**; loader once in page; unit in visible container ([banner help](https://yandex.com/support/partner/en/web/units/types/banner)). Participation rules prohibit wrapping YAN unit calls via other JS/callback/postMessage schemes ([YAN rules §3.1.6](https://yandex.ru/legal/partner/en/)). Cross-domain iframes are discussed for **viewability measurement**, not as a supported host for embedding the unit tag as an isolation trick ([IAB/viewability note](https://yandex.com/support/direct/en/technologies-and-services/iab-compliance)). |
| **Provider restrictions** | High risk of invalid traffic / policy violation if tags are iframe-wrapped contrary to docs. **No approval invented.** |
| **Consent** | Still applies to whatever origin serves ads. |
| **SEO / SSR** | Minor if iframe is decorative; risk of CLS. |
| **CWV** | Extra iframe + ad scripts; mobile CLS risk. |
| **Mobile UX** | Iframes + sticky ads often hurt calendar usability. |
| **Persistence** | None for storage problem. |
| **Deploy complexity** | Medium, with policy risk. |
| **Monetization coverage** | Uncertain; may be **blocked or limited** by YAN placement rules. |

**Verdict:** **REJECT as primary architecture** for YAN. Does not fix same-origin storage; conflicts with current official YAN embedding guidance.

---

### C — Cross-origin isolation of **sensitive app state/storage**; keep public SEO URLs

**Idea (engineering):** Keep all **59** public URLs and SSR editorial/SEO on `https://first-calc.com/…`. Move **interactive state** (workspace localStorage / sensitive runtime) to a **different origin** (e.g. `https://sw-app.first-calc.com` or a sandboxed iframe origin) so tracked-page vendor JS on the apex origin **cannot** read schedule storage. Optional later: serve ads only on apex tracked/editorial documents, never inside the storage origin.

| Dimension | Assessment |
|---|---|
| **Security boundary** | Real browser origin boundary for storage + tool JS. Apex vendor JS ≠ access to app-origin `localStorage`. |
| **Same-origin localStorage** | **Addressed** for schedule workspace **if** migration completes and apex stops holding plaintext workspace. |
| **DOM / runtime** | Sensitive DOM should live on app origin (full document or controlled iframe). Apex may keep SSR definitions/examples only. |
| **YAN compatibility** | Ads remain on apex **tracked/editorial** pages with normal (non-iframe-wrapped) tags — compatible. Putting YAN inside the app origin reintroduces vendor JS next to schedules — **avoid**. |
| **Provider restrictions** | No special iframe-ad pattern required. |
| **Consent** | Apex ads/analytics still need regional consent where applicable; app origin should stay vendor-light. |
| **SEO / SSR** | **Preserved** if apex continues to SSR unique content, canonicals, hreflang; interactive island may be client-loaded from app origin without changing public URLs. |
| **CWV** | Extra origin connection; careful caching; avoid double-heavy frameworks. |
| **Mobile UX** | Full-page app-origin navigation is simplest UX; iframe-embedding the app under apex is harder (focus, height, scroll). Prefer **soft milestone:** app-origin tools with apex SSR shells **or** hard-nav to app origin only if UX accepts it — owner choice. |
| **Persistence / migration** | **Highest cost:** one-time migrate workspace keys apex → app origin; dual-read period; backup JSON format can stay stable (export/import portable). |
| **Deploy complexity** | New host/CDN host, cookies/`SameSite`, CORS carefully denied for storage, CSP per origin. |
| **Monetization coverage** | Enables safer **future** adjacency of ads on apex pages that users also use for SEO landing → tool, without storing schedules on the ad origin. Still does **not** magically make in-calendar third-party ads “safe.” |

**Verdict:** **Future hardening milestone (Stage 2+)**, not the first implementation. Best answer to residual T3 storage risk if revenue strategy requires more apex scripts near the product journey.

---

### D — First-party promotional placements and direct sponsorship (no third-party ad JS)

| Dimension | Assessment |
|---|---|
| **Security boundary** | No new third-party runtime on privacy tools. |
| **Same-origin localStorage** | Unchanged residual (same as A) unless combined with C. |
| **DOM / runtime** | First-party HTML/CSS/links only; no Webvisor/ad networks. |
| **YAN compatibility** | N/A (not YAN). Can **coexist** with A on tracked pages. |
| **Provider restrictions** | Sponsorship contracts are commercial/legal — not ad-network tags. |
| **Consent** | Minimal for promo links; still disclose affiliates if any. |
| **SEO / SSR** | Friendly if not cloaking; useful internal/app CTAs. |
| **CWV** | Best of the set (no ad auctions). |
| **Mobile UX** | Controllable; must not crowd calendar chrome (Phase 5B UX constraints). |
| **Persistence** | None. |
| **Deploy complexity** | Low — components + i18n. |
| **Monetization coverage** | Direct deals, affiliate (careful), app installs, newsletter — **uncapped by ad density rules** but sales-dependent. |

**Verdict:** **Include in Stage 1** on privacy **and** tracked surfaces. Aligns with privacy-first contracts and revenue requirement without unsafe vendor JS on tools.

---

### Combinations

| Combo | Role |
|---|---|
| **A + D** | **Recommended Stage 1** — maximize safe revenue now. |
| **A + D + C (later)** | Stage 2 storage isolation if apex script surface grows. |
| **B + anything** | Do not rely on B for YAN. |
| **Ads inside interactive privacy DOM** | **Not established as safe** with current origin model; defer until C (or stronger) + explicit owner risk acceptance. |

---

## 2. Decision matrix (concise)

| Option | Fixes storage T3? | Safe tool-page YAN? | Incremental? | Revenue now | Recommendation |
|---|---|---|---|---|---|
| **A** | No | N/A (no tool ads) | Yes | Tracked RPM | **Keep** |
| **B** | No | **No** (YAN iframe guidance) | Risky | Uncertain | **Reject** |
| **C** | **Yes** (if done) | Still avoid ads *inside* app origin | No (larger) | Indirect | **Milestone** |
| **D** | No | N/A | Yes | Direct/promo | **Keep / expand** |
| **A+D** | No | — | Yes | Tracked + promo | **Stage 1 default** |
| **A+D→C** | Yes later | — | Staged | Growing | **Stage 2 path** |

---

## 3. Recommended simplest viable architecture

### Preserve

All **59** URLs · SSR SEO · calculation engine · local-first UX · workspace/backup compatibility · no mandatory auth · privacy-first contracts.

### Stage 1 — Implement next (after 7A/7A.1 acceptance → 7B/7C/7D briefs)

1. **Keep A:** Yandex Advertising Network / Autoplacement on **`(tracked)` only**; no Metrika/Webvisor/YAN on `(privacy)` interactive tools.  
2. **Add D:** First-party promo slots on Shift Work hubs/editorial (and optionally tool footers): sponsorship, related First Calc products, **verified** app CTAs only.  
3. **7B first-party analytics** allowlist (refined retention below) — reusable for future calculators.  
4. **Do not** permanently promise “tools never monetize”; monetize tools via **D now**, and via safer adjacency after **C** if needed — not via unsafe in-calendar third-party tags today.

### Stage 2 — Milestone (owner-gated)

Cross-origin **app/storage isolation (C)** when either:

- residual same-origin storage risk becomes unacceptable given tracked script growth, or  
- business wants denser apex monetization beside the Shift Work journey.

Deliverables: migration plan, dual-read workspace, CWV budget, no YAN inside app origin.

### Stage 3 — Optional network expansion

Google AdSense (or similar) on **tracked/editorial** with Google-certified CMP / TCF where required — **not** assumed approved; not on app-origin schedule UI.

### Explicitly not Stage 1

- YAN (or AdSense) **inside** interactive calendar chrome on the privacy document.  
- Option **B** iframe-hosted YAN tags as “isolation.”  
- Weakening dual-root / hard-nav.

**If safe vendor advertising on interactive pages cannot be established** (current finding: **cannot** with YAN-in-iframe or same-origin vendor JS beside schedules): use **staged** monetization above — revenue continues via **A+D**, with **C** as the enabling milestone for any future closer coupling — **not** a permanent ban on all tool-adjacent revenue.

---

## 4. First-party analytics contract refinement

Proposed retention (owner evaluation defaults):

| Store | Retention |
|---|---|
| Raw allowlisted events | **30 days** |
| Anonymous aggregate statistics | **24 months** |

### Principles

- No unnecessary identifiers, fingerprinting, or persistent first-party tracking cookies for Shift Work product analytics.  
- Prefer **anonymous aggregates** (counts by `event`, `locale`, `tool_id`, day) over unique-user metrics.  
- **Unique-user / retention** metrics require an explicit later decision (identifier strategy, legal basis) — **out of Stage 1**.

### IP / logs / abuse (7B design)

| Concern | Recommendation |
|---|---|
| Client IP | Do **not** store raw IP on event rows; if reverse proxy logs exist, keep standard short ops retention separate from analytics warehouse |
| Validation | Server drops unknown event names/params; size limits; schema version |
| Rate limiting | Per-IP and per-session bucket limits on collector route |
| Abuse | Reject oversized bodies; no schedule payloads by schema |
| Deletion | Raw TTL 30 days automated; aggregates are non-identifying rollups |

Emitter stays minimal and **reusable** for future calculators (same allowlist module + tool_id enum expansion).

Full event table remains in `PHASE_7A_ANALYTICS_EVENT_CONTRACT.md` (updated).

---

## 5. App ecosystem

| Store | Status in this workspace / public verification |
|---|---|
| **Google Play** | **No verified First Calc listing URL in repo.** Promotion **disabled** until a public listing exists and owner verifies it. |
| **RuStore** | **No verified First Calc listing URL confirmed** in-repo or via accessible public search in this session. Do **not** invent URLs. Enable only after owner supplies a live listing. |
| **App Store (Apple)** | Not in current 7D scope unless owner provides verified URL. |

Outbound measurement: `app_store_link_clicked` only after links are real.

---

## 6. Recommended implementation sequence

| Order | Work | Notes |
|---|---|---|
| 1 | Owner decision on Stage 1 (**A+D**) and Stage 2 (**C**) posture | This document |
| 2 | **7B** first-party analytics (30d / 24mo) | No vendor on privacy |
| 3 | **7C** consent for tracked YAN/Metrika + placement policy | Still no tool-page YAN |
| 4 | **7D** first-party promo + app CTAs when URLs verified | Google Play gated off |
| 5 | **7E** privacy/security gate (+ one Codex after impl.) | |
| 6 | Stage 2 **C** spike only if owner prioritizes storage isolation | Separate brief |

---

## 7. Owner decisions required

1. Accept **Stage 1 = A + D** (tracked third-party ads + first-party promo on Shift Work).  
2. Accept **Reject B** (YAN-in-cross-origin-iframe isolation).  
3. Accept **C as future milestone**, not Stage 1.  
4. Confirm: **no third-party ad JS on interactive privacy tools** until C (or stronger) + explicit acceptance.  
5. Accept analytics retention **30d raw / 24mo aggregates**; unique-user metrics deferred.  
6. Supply or confirm any live **RuStore** URL; keep **Google Play** off until verified.  
7. Authorize next brief (**7B** vs combined 7B+7D promo).

---

## 8. STATUS line

**Superseded for program status by D-20261202-02.** Historical status was: PHASE 7A.1 COMPLETE — READY FOR OWNER DECISION. Current status: **STRATEGIC UPDATE COMPLETE — READY FOR OWNER REVIEW**.
