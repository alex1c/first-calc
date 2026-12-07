# Shift Work Tools — Backlog

**Status:** Phase 8 complete; Phase 9A Option B production-verified (sitewide minimal Metrika ON; SW ads still OFF); training-crawler policy + SW advertising still owner-gated; freemium + national DEFER/REJECT + SaaS/PWA preserved  



**Rule:** Preserve deferred work here. Do not silently drop items when closing a phase.  
**Promote to active work only via ROADMAP + owner approval.**

---

## Classification

| Label | Meaning |
|---|---|
| **Approved deferred** | In program scope; scheduled later |
| **Non-blocking UX** | Accepted debt; not a STOP for prior phase |
| **Candidate** | Opportunity; not committed until INCLUDE/verify |
| **Research proposal** | From Deep Research; not automatic scope |
| **Post-MVP** | Explicitly out of first release |
| **Excluded** | Must not pursue without reversing a decision |

---

## Platform defect backlog (Phase 8C audit — out of Shift Work remediation)

| ID | Severity | Item | Notes |
|---|---|---|---|
| **PLT-PCT-STEP-01** | Non-blocking (platform) | Percentage calculator rejects fractional HTML input | **Do not fix in Shift Work 8C.1.** Route: `/calculators/math/percentage-of-a-number`. Repro: enter `12.5` in the percentage field → browser `ValidityState.stepMismatch` because the control uses `step=1`; API still computes the correct result when values are submitted programmatically. Evidence: `docs/shift-work/evidence/phase-8c/calculator-smoke.json` (`valid:false`, `stepMismatch:true`). Fix later by aligning `step` / inputmode with allowed fractional percentages without changing formula semantics. |

---

## Ops / deployment hardening backlog (Phase 8D.2)

| ID | Severity | Item | Notes |
|---|---|---|---|
| **OPS-BUILD-CONTEXT-01** | Non-blocking (ops) | Clean tracked-only Docker build context | Attempt 3 failed when leftover untracked `app/[locale]` on the server entered `COPY . .` beside `app/(tracked)/[locale]`. Deploy does not `git clean`. Future hardening: build from `git archive` / rsync of tracked files (or equivalent) so untracked leftovers cannot contaminate the image. **Not applied in 8D.2** — recorded only after successful Scenario B deploy. |

---

## Non-blocking UX backlog (post–2B / Checkpoint #3)

1. Further reduce mobile space above the calendar.  
2. Remove developer-oriented wording from the custom editor.  
3. Improve natural English wording in date details and override actions.  
4. Browser timezone as initial default for **new** schedules only (never overwrite existing).  
5. Improve visual differentiation of day, evening, and night shifts on the **generic** calendar (nurse/template mode now shows D/E/N symbols + tints; shared default work/off palette remains for catalog presets).  
6. **Reuse the nurse D/E/N visual system** (letter + tint + legend) as a shared calendar UX component for all kind-aware custom cycles — do not leave the implementation nurse-route-only long term.

---

## Non-blocking shared UX backlog (Checkpoint #9 — post–4B.1 visual review)

Address later via **shared** calendar / chrome components — not firefighter-only redesign.

1. Breadcrumb clipping at **320px** width.  
2. Compact Share placement on tool pages.  
3. Compact crew selection control.  
4. Further reduction of mobile calendar vertical offset.  
5. Compact responsive comparison-table headings.

---

## UX backlog added in 3E.2A.1

1. **Optional compact two-column mobile annual overview** for year calendar cells (readability candidate). Do **not** redesign the year calendar in 3E.2A.1 — record only.  
2. Further tighten pattern-page intros on very small viewports after viewport screenshot review.

---

## P3 items preserved from Phase 3E.3

1. Deeper full keyboard audit of the interactive calendar editor (beyond hub focus-cue check).  
2. Year-calendar compact mobile overview (same theme as 3E.2A.1 item 1).  
3. Stronger than-heuristic “color is not the only work/off indicator” accessibility verification (formal WCAG-oriented pass).

---

## Mandatory pre-release accessibility (quality gate)

Recorded from Phase 3F; **partially closed in Phase 4E.1** (see `PHASE_4E1_INTERNAL_QUALITY_GATE.md`).

1. **ARIA grid structure** — **addressed in 4E.1** (row/columnheader/gridcell matrix).  
2. **Arrow-key / Page navigation** — **addressed in 4E.1**, **hardened in 4E.3**, **F2 month-start residual closed in 4E.5** (civil ±1/±7; Cursor-verified).  
3. Formal WCAG-oriented pass remains **deferred**; interaction smoke does **not** constitute full WCAG compliance.

Remaining a11y items gate final release quality (Phase 8B checklist).

---

## Open structured-data quality debt (3F.2)

1. **ISO datetime validation defect** — **closed in Phase 4E.1** (clock components) and **tightened in Phase 4E.3** (timezone offset components; rejects e.g. `+99:99`, `+00:60`). Continue omitting untrustworthy revision tokens; do not invent build-time dates.

---

## Phase 5 foreshadow — data-loss prevention contract

Recorded from Phase 4E.3; **Phase 5A implemented** the persistence/restore confirm path (see `PHASE_5A_PERSISTENCE_IMPLEMENTATION.md`). Retain as ongoing contract:

1. Semantic schedule equality for no-op Apply / replace decisions.  
2. Explicit confirmation before discarding overrides or customized schedules.  
3. Cancellation preserves complete active schedule, overrides, and results.  
4. Validate candidates before destructive state mutation.  
5. Persistence/restore paths must reuse the same confirm semantics.  

### Phase 5A follow-ups (non-blocking)

1. Optional split of UI preferences into reserved `first-calc.shift-work.v1.prefs` key (preferences currently embedded in workspace).  
2. Stronger multi-tab merge UX beyond fail-closed banner (still no CAS claims).  
3. Persist selected-date / editor-open chrome only if product asks (currently schedule + view prefs).

### Phase 5B UX requirements (Checkpoint #13)

Addressed in Phase 5B / Checkpoint #14 (expandable Export panel + collapsible saved panel + distinct result share). Preserve going forward:

1. Keep mobile calendar controls compact.  
2. Collapsible saved-schedule management panel.  
3. Organize export and Share actions without excessive vertical space.  
4. Preserve clear save, conflict, and error status visibility.  
5. Preserve Phase 5A persistence, privacy, and data-loss prevention contracts.  
6. Keep public-link Share distinct from personal result sharing.

---

## Approved deferred (roadmap-aligned)

| Item | Target | Notes |
|---|---|---|
| SEO Architecture foundation | 3E.1 | **Finalized** — Checkpoint #5 |
| Priority English cluster (8 pages) | 3E.2A | **Done** |
| Content + UX polish | 3E.2A.1 | **Done** — Checkpoint #6 |
| Remaining first-cluster / 3E.2B candidates | 3E.2B | **Done (review)** — patterns + compare-schedules |
| Standalone Am I Working landing | Later | **Deferred** — keep integrated lookup; candidate preserved |
| Internal SEO quality gate | 3E.3 | **Accepted** — Checkpoint #7 |
| Final SEO acceptance | 3F / 3F.2 | **GO** after remediation recheck — still no indexing flip without approval |
| Profession tools / FIFO | 4 | **COMPLETE** (Checkpoint #12) — F1–F5 closed; historical NO-GO preserved |
| Compact mobile annual calendar | 4E / UX | Dense 320px two-column year **deferred** in 4E.1 (readability/touch); existing responsive year layout retained |
| Reduce redundant warnings | 4E / UX | Partial copy cleanup in 4E.1; further disclaimer consolidation deferred |
| Formal WCAG-oriented calendar pass | Pre-release | 4E.1 ARIA grid/arrows + 4E.3 modal/Page keys (scoped); full WCAG claim still deferred |
| Editor Apply / replacement data-loss contract | 5A | **Preserved** in Phase 5A (Apply regressions green) |
| Apply GPTBot / Google-Extended opt-out | Post-release | Proposed; site-wide robots change needs explicit apply |
| First 18 SEO cluster candidates | Phase 3 | Registered; subset shipped in 3E.2A |
| `/shift-work/research` section | Later Phase 3+ | Original-research candidate |
| Profession tools + Australia FIFO | Phase 4 | Verified presets |
| Persistence + JSON backup | Phase 5A | **COMPLETE** (Checkpoint #13) |
| Session discard confirmation for schedule replace | 4C.1 / 5A | Shared data-loss prevention — confirm when overrides or customized drafts would be lost |
| PDF, print, ICS, CSV, share text | Phase 5B | **COMPLETE** (Checkpoint #14) |
| Days Off Together (personal) | Phase 5C | **COMPLETE** (Checkpoint #15); ≠ compare-schedules |
| Phase 5 independent audit | 5D | **COMPLETE — NO-GO** (four findings; see `PHASE_5D_INDEPENDENT_AUDIT.md`) |
| Phase 5 audit remediation | 5E | **COMPLETE** (Checkpoint #16) |
| Phase 5 parent (5A–5E) | 5 | **COMPLETE** (Checkpoint #16) |
| Durable comparison persistence | Post-5C decision | **Open** — session-only today; needs owner schema decision before any second workspace key |
| Pre-5E ICS UID migration | — | **Won’t migrate** — document compatibility only (D-20261201-24) |
| Localization architecture (routing, hreflang, Intl, contracts) | Phase 6B | **COMPLETE** (acceptance) — `PHASE_6B_LOCALIZATION_ARCHITECTURE.md` |
| EN completeness + Australian FIFO adaptation | Phase 6C | **COMPLETE** (Checkpoint #18) |
| Brazil (pt-BR) genuine localization (~15–20 pages) | Phase 6D | **COMPLETE** (Checkpoint #19; 17 pages) |
| Germany (de) genuine localization (~15–20 pages) | Phase 6E | **COMPLETE** (Checkpoint #20; 18 pages) |
| Consolidated localization quality gate | Phase 6F | **COMPLETE** (Checkpoint #21) |
| Intermediate breadcrumb localization + JSON-LD parity | Phase 6F.1 | **COMPLETE** (Checkpoint #21) |
| Phase 6 parent (Option B localization) | 6 | **COMPLETE** — EN 24 + pt-BR 17 + de 18 = 59 |
| Week-start UI control wiring | 6C/6D/6E | **Done** (locale defaults; explicit prefs preserved) |
| Market locales in privacy Shift Work switcher | 6D/6E | **Done** — EN ↔ pt-BR ↔ de |
| BR national presets 12×36 / 6×1 | Phase 9 candidate | **DEFER** — validation requirements preserved; still blocked |
| BR 5×2 national pack (separate from international) | — | **REJECT** — keep localized international `5-on-2-off` |
| DE Kontischicht / complex continuous patterns | Phase 9 candidate | **DEFER** — blocked; no automatic preset approval |
| Safe analytics + monetization architecture | Phase 7A / 7A.1 | **Research complete** — permanent “no ads on tools” recommendation **superseded** by D-20261202-02 |
| Privacy-restricted analytics (prefer Metrika + allowlisted goals) | Phase 7B | **COMPLETE / ACCEPTED** (Checkpoint #23) — disabled; restricted profile prepared; mocks for automated vendor tests; account-level goals/forms unresolved |
| App promotion | Phase 7D | **COMPLETE / ACCEPTED** (Checkpoint #24) — infrastructure preserved; RuStore disabled on EN/pt-BR/de; prepared for future `ru`; Google Play off until verified listing |
| Advertising readiness | Phase 7C.1 | **COMPLETE / ACCEPTED** (Checkpoint #25) — policy flags, consent research, privacy-policy update, activation checklist. Not activated |
| Advertising activation | Phase 7C | Blocked on Yandex support (Autoplacement / disableGrab / inputs / localStorage). Controlled blocks = fallback |
| Privacy/security quality gate | Phase 7E | **7E.3 VERIFIED** — Cursor gate passed; historical Codex/readiness NO-GO preserved separately |
| Localized privacy policy pages (pt-BR / de) | Phase 7E.3 | **Done** behavioural mirrors |
| Localized privacy policy pages (ru / es / tr / hi) | Post-7E | EN fallback intentional; expand only with owner scope |
| Regional / certified CMP (TCF, AdSense) | Deferred | Global prior opt-in shipped (D-20261202-11); regional optimization deferred |
| Interim release with Shift Work ads/analytics off (Scenario B) | Phase 8B / 8D.3 | **Live + indexable** — SW ads still off; SW analytics off until Option B activation; IndexNow **202 Accepted** (≠ indexed) |
| Option B sitewide minimal Metrika activation | Phase 9A.1 | **Code ready** — blocked on legal applicability + dashboard checklist + env flag deploy |
| Controlled immutable production deploy + rollback | Phase 8C.1 / 8D.2 | **Production verified** — merge alone must not deploy; owner SHA dispatch; rollback tag preserved |
| Percentage calculator fractional `step=1` UI defect | Platform | **PLT-PCT-STEP-01** — backlog only; not Shift Work scope |
| Clarify Share vs Share results control naming | Non-blocking UX | Phase 8 e2e targets aria-label; optional UI copy polish |
| Formal WCAG-oriented calendar pass | Pre-release / post-RC | Still deferred; scoped e2e gates are not a WCAG claim |
| First Calc Mobile Web (PWA / TWA) | Phase 9 research | **Approved direction** (D-20261202-07) — feasibility only; no implementation now; must not delay release |
| Safe analytics + monetization review (parent) | Phase 7 | **Mandatory / in progress** |
| Cross-origin storage isolation | — | **Not started** — deferred; not a Phase 7 milestone |
| Accounts, billing, cloud sync, paid ad-free | Post-release | **Deferred** — `docs/FREEMIUM_STRATEGY.md`. No prices yet |
| Repository CSP / security headers plan | Phase 7C–7E | Currently absent in `next.config.js` |
| Privacy policy rewrite (match actual Metrika/Webvisor/ads) | Phase 7E.2 | **EN updated** (consent-gated tracked vendors; Shift Work flags off). Localized pages still backlog |
| Bing Webmaster verification meta | Phase 7 | Not in app layouts today |
| Crawler / AI Search readiness audit | Phase 7/8 | |
| Final QA + release | Phase 8A/8B | **8A Cursor complete**; 8B owner commands remaining |
| Phase 8 e2e gate maintenance | Checkpoint #27 | Hreflang multi-locale, DOT hub, custom Apply mutate, Share disambiguation, consent reload wait, cross-tab withdraw sync — committed in RC freeze |
| Additional Shift Work locales (fr/es/pl/it/…) | Phase 9 | After pt-BR/de |
| Vacation optimization | Phase 9 / Post-MVP | |
| Country-specific pay calculators | Phase 9 / Post-MVP | |
| Optional sitewide auth + Android sync | Later | |
| Early B2B workforce management | — | **Excluded** (D-20261128-07) |

---

## Candidates / research proposals (not promoted)

| Item | Condition |
|---|---|
| Nested `/schedules/…` + `/tools/…` URL tree | **Approved** nested routes (3E.1) |
| Pitman / Panama / DuPont / Continental landings | Verification gate |
| Firefighter / nurse / FIFO nested trees from research | Firefighter hub+tool **done (4B)**; nurse hub+tool **done (4C)**; FIFO hub+tool **done (4D, Checkpoint #11)** |
| Promote FIFO 8/6 or 14/7 to releasable catalog presets | Only after further verification + owner approval (O-4 closed as template-only) |
| FIFO travel-day modeling | Deferred (disclaimer only in 4D) |
| Thin `/nurse/3x12` landing | Deferred (cannibalization; parallel to FF O-2) |
| Promote nurse templates to releasable catalog presets | Only after further verification + owner approval (O-5) |
| Optional `/shift-work/firefighter/crew-offsets` page | Only if unique SSR content exceeds hub |
| Thin `/firefighter/{24-48\|48-96\|24-72}` landings | Deferred (cannibalization risk) |
| Triple full-calendar all-crew simultaneous view | Candidate UX; collapsed month matrix shipped in 4B.1 |
| DST multi-crew continuous tiling outside UTC | Documented limitation; no engine change without owner approval |
| IndexNow submissions | Done for 59 SW release-approved URLs (2026-12-03); re-run only after new approved publish |
| llms.txt | Experimental only; not an SEO factor per research |
| Standalone Am I Working page | Distinct intent; else in-tool |
| Branded PNG / shareable configs | Post-MVP |
| Indexed personal schedule URLs | Rejected for MVP |

---

## Open decisions (see DECISIONS.md)

- 2027 → 2028 year-page lifecycle  
- Indexability flip timing / first indexed subset  
- FAQPage JSON-LD for pattern Q&A  

---

## Deferred SEO opportunities (2026-12-07 verification)

Recorded from [`docs/audits/2026-12-07-SEO-FINDINGS-VERIFICATION.md`](../audits/2026-12-07-SEO-FINDINGS-VERIFICATION.md) and rechecked after Morse W5 in [`docs/audits/2026-12-07-POST-W5-SEO-REVIEW.md`](../audits/2026-12-07-POST-W5-SEO-REVIEW.md). These are **not** approved implementation scope.

Post-W5 remediation is implemented on `feature/post-w5-seo-remediation` and is waiting for owner review. Merge/deploy remain gated.

| Item | Class | Notes |
|---|---|---|
| Site-chrome hreflang must not advertise 404 `/pt-BR` and `/de` homepage/calculator hubs | Resolved on current production | Rechecked 2026-12-07 after W5; market locales remain valid on Shift Work pages only |
| Remove sitemap 404 `/calculators/everyday/numbers-to-words` | Fixed on remediation branch | Live tool stays `/numbers-to-words`; categorized 404 URL is no longer emitted |
| ES/TR/HI legacy fallback landings should be noindex + EN canonical | Fixed on remediation branch | English fallback is not published as a translation |
| Legacy vs categorized percentage URL canonical conflict | Fixed on remediation branch | Preferred indexable URL is the legacy landing; categorized page stays live, noindex, and canonical to the same-locale legacy URL |
| Localize Shift Work WebApplication JSON-LD | Fixed on remediation branch | Uses existing locale SEO dictionaries; no ratings |
| Sitewide Organization/WebSite schema | Fixed on remediation branch | Homepage + About only; no invented claims |
| Methodology published source list | Fixed on remediation branch | IANA, ECMA-402, ISO 8601, RFC 5545 |
| RU categorized percentage indexing | Deferred | Russian hardcoded copy exists, but item-file provenance is missing and the URL duplicates the RU legacy landing |
| Genuine ES/TR/HI calculator localization | Deferred growth | Hubs stay incomplete until item files exist |
| Additional Shift Work locales | Phase 9 | Already listed above; do not publish fallback pages |
| Google Play CTA | Blocked | Unpublished listing; do not invent a Play URL |
| RuStore on international Shift Work pages | Intentional off | Revisit only for an approved Russian Shift Work surface |
| Crawler / AI-search readiness review | Deferred | After P0/P1 technical SEO fixes |
