# Shift Work Tools — Backlog

**Status:** Checkpoint #10 — Nurse accepted; Phase 4D ready not started  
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

Recorded from Phase 3F independent audit / 3F.1 remediation / 3F.2 recheck. **Not claimed complete.**

1. **ARIA grid structure** for the interactive month calendar (roles, ownership, accessible matrix semantics beyond isolated `gridcell` buttons).  
2. **Arrow-key navigation** within the calendar grid (mandatory pre-release).  
3. Formal WCAG-oriented pass remains deferred; cell aria-label / legend assertions improved in 3F.1 do **not** constitute full WCAG compliance.

These items gate release quality and must appear in the release quality checklist before Phase 8B.

---

## Open structured-data quality debt (3F.2)

1. **ISO datetime validation defect** — remaining defect in ISO 8601 date-time validation used for optional Article `dateModified` / `contentModifiedAt` (`lib/shift-work/seo/iso-date.ts` and callers). Date-only paths and omission of untrustworthy revision tokens remain; extend/fix datetime validation before relying on date-time freshness fields. Do not invent build-time dates.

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
| Profession tools / FIFO | 4 | **In progress** — Firefighter + Nurse + FIFO accepted (Checkpoints #9–#11); **4E ready not started** — mandatory remediations then independent Codex audit before profession release |
| 4E remediation: Advanced start/duration under custom drafts | 4E | Fix misleading disabled start/duration values when a custom/profession draft is active; inspect shared behavior across Firefighter / Nurse / FIFO tools — **required before Codex audit** |
| 4E remediation: FIFO Home overnight carry-in test | 4E | Dedicated regression: overnight carry-in onto the first Home roster date is occupied/carry-in, not fully free — **required before Codex audit** |
| Compact mobile annual calendar | 4E / UX | Improve year-view readability on small screens without sacrificing clarity |
| S/H indicators in year view | 4E / UX | Surface Site/Home roster marks in year overview (month view already has S/H) |
| Separate Site/Home roster-day statistics | 4E / UX | Report roster-position counts distinctly from work-occupancy / fully-free metrics |
| Remove internal developer terminology from public content | 4E / UX | Public copy must not expose engine/dev jargon |
| Reduce redundant warnings | 4E / UX | Consolidate repeated caution/disclaimer language where safe |
| Apply GPTBot / Google-Extended opt-out | Post-release | Proposed; site-wide robots change needs explicit apply |
| First 18 SEO cluster candidates | Phase 3 | Registered; subset shipped in 3E.2A |
| `/shift-work/research` section | Later Phase 3+ | Original-research candidate |
| Profession tools + Australia FIFO | Phase 4 | Verified presets |
| Persistence + JSON backup | Phase 5A | Retention; **must preserve 4C.1 discard-confirm semantics** before replacing session schedules |
| Session discard confirmation for schedule replace | 4C.1 / 5A | Shared data-loss prevention — confirm when overrides or customized drafts would be lost |
| PDF, print, ICS, CSV, share text | Phase 5B | Retention / share |
| Days Off Together (personal) | Phase 5C | Differentiator; ≠ compare-schedules |
| EN completeness + national-only hreflang | Phase 6 | |
| Safe analytics + monetization review | Phase 7 | **Mandatory** |
| Crawler / AI Search readiness audit | Phase 7/8 | |
| Final QA + release | Phase 8A/8B | |
| Brazil (pt-BR) and Germany (de) | Phase 9 | Priority localization candidates |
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
| IndexNow submissions | Only after approved publish |
| llms.txt | Experimental only; not an SEO factor per research |
| Standalone Am I Working page | Distinct intent; else in-tool |
| Branded PNG / shareable configs | Post-MVP |
| Indexed personal schedule URLs | Rejected for MVP |

---

## Open decisions (see DECISIONS.md)

- 2027 → 2028 year-page lifecycle  
- Indexability flip timing / first indexed subset  
- FAQPage JSON-LD for pattern Q&A  
