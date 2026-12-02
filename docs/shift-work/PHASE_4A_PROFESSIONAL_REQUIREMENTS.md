# Phase 4A — Professional Shift Work Tools: Requirements and Source Verification

**Status:** COMPLETE — ready for owner review (no application implementation)  
**Date:** 2026-11-30  
**Branch / HEAD:** `feature/shift-work-tools` @ `c5285db8eba3a4ed6c67466ea47bf9067b65949f`  
**Authority:** Owner Phase 4A brief  

**Normative inputs:** Phase 0C contracts; `STRATEGY` / `ROADMAP` / `DECISIONS` / `SEO_AEO_GEO` / `RESEARCH`; Phase 3E.1 nested URL architecture; Phase 3F audit + 3F.1 remediation + 3F.2 GO.

**Compatibility:** Proposed subphases **4A → 4B Firefighter → 4C Nurse → 4D FIFO → 4E quality gate** subdivide approved **Phase 4 — Profession tools** without reordering Phase 0–9. Australia FIFO remains an approved Phase 4 EN vertical. Complex named presets (Panama / Pitman / DuPont / Continental) remain **blocked** until independent verification + owner approval (D-20261127-06).

---

## 1. Existing capability inventory

### Already supported (domain + UI)

| Capability | Where | Notes |
|---|---|---|
| Civil-date cycle arithmetic, offsets | Domain | Anchor + `cycleOffset` |
| Multi-day / overnight occupancy | Domain + calendar | Assignment start ≠ days with work |
| Nominal vs elapsed duration; DST | Domain intervals | Gaps reject `INVALID_INTERVAL` (P1 closed) |
| Reporting statistics | Domain + StatsPanel | Starts, occupied, free, hours |
| Custom cycles + overrides | UI 2B | Day/evening/night **kinds** on custom defs |
| Releasable presets | Catalog | On/off: 2–5, 7/7, 14/14, 21/21, 28/28; duty: 24/48, 48/96, 24/72 |
| Crew offset labels A/B/C | Preset metadata | On emergency duty presets; UI uses numeric offset primarily |
| Shared calendar + pattern landings | Components + SEO registry | Nested `/shift-work/schedules/…` |
| `pageType: 'profession'` | SEO types | Reserved; **no profession pages implemented** |
| Privacy root + noindex | All Shift Work routes | Unchanged in Phase 4A |
| Methodology + compare-schedules | Implemented | Generic verified patterns |

### Config / component reuse (little or no new engine)

- Profession hubs and landings with SSR copy, disclaimers, tables, internal links.
- Calendar defaults: preset, timezone example, year view, crew offset presets.
- Legend / key facts for platoon, swing/R&R, day/evening/night language.
- Cross-links from existing pattern pages to profession hubs (and back).

### Likely additional domain / UI (Phase 4B–D, minimal)

| Gap | Rationale | Phase |
|---|---|---|
| First-class **crew / platoon picker** (A/B/C → `cycleOffset`) | Firefighter UX; labels exist in catalog but calendar UX is offset-centric | 4B |
| Profession **template packs** (nurse 8h/12h day·evening·night; FIFO day/night within swing) | Mostly custom-cycle + presets; may need named verified templates | 4C / 4D |
| FIFO **swing / R&R labeling** and optional 12h duty-on-site overlay | 7/7…28/28 are civil on/off today, not “12h every on-day” | 4D (verify model) |
| Optional **8/6** (and similar) FIFO presets | Common in AU industry copy; **not** in releasable catalog | 4D only if verified + approved |
| Profession SEO registry entries + routes under `/shift-work/{firefighter\|nurse\|fifo}` | 3E.1 architecture already anticipates buckets | 4B–D |

### Explicitly later phases (do not pull into Phase 4)

| Feature | Phase |
|---|---|
| Persistence / JSON backup | 5A |
| PDF / print / ICS / CSV / share text | 5B |
| Personal Days Off Together | 5C |
| Localization BR/DE etc. | 9 |
| Pay / legal compliance / medical advice / staffing SaaS | **Excluded** or out of scope |
| Travel-day paid/unpaid modeling | Future candidate (see deferred) |
| Indexing flip | Owner gate (not Phase 4A–E by default) |

### Requires independent verification before ship

- Any **new** named preset (Kelly variants, Panama/Pitman/DuPont, Continental, employer-named rosters).
- Any claim that a pattern is a **national / award / department standard**.
- FIFO models that encode **travel days** or award hour caps as product truth (Fair Work Award governs employers; tool must not pretend to compute compliance).

---

## 2. Professional user requirements

### Shared (all three tools)

1. Plan personal life around a **verified example** rotation (not an official employer roster).  
2. See **work vs fully free** civil dates, including multi-day / overnight occupancy.  
3. Adjust **first day of cycle** and **crew/offset** without losing privacy (session-only; Share = tool URL).  
4. Understand **nominal vs continuous elapsed** rest/work across DST.  
5. Read clear **applicability limitations** and source attribution on SSR pages.  
6. Navigate nested IA: profession hub ↔ related pattern pages ↔ methodology ↔ calendar.

### Firefighter

1. Select common **24/48, 48/96, 24/72** examples with platoon A/B/C.  
2. Visualize multi-day duty occupancy and rest spacing.  
3. Compare crews on the same pattern (offset), without claiming department identity.  
4. Avoid implying one pattern is “the” US/UK firefighter schedule.

### Nurse

1. Configure **8h and 12h** day / evening / night styles (fixed or rotating via custom or templates).  
2. Plan overnight handoffs and free days; summarize hours in range.  
3. Distinguish **personal planning** from ward/employer e-rostering and Working Time rules.  
4. No payroll, staffing optimization, or clinical advice.

### FIFO

1. Plan **7/7, 14/14, 21/21, 28/28** (and optionally other verified swings) as site-on / home-off blocks.  
2. Annual / long-cycle overview of home vs site periods.  
3. Optional day/night within swing **as planning assumption**, labeled as such.  
4. Distinguish generic FIFO planning from employer roster, award, and travel-day rules.

---

## 3. Verified source and pattern matrix

**Verification status key:** `supported-engine` = engine can model the civil/duty cycle; `org-example` = cited employer/org describes a local practice; `industry-guide` = credible industry explanation, not a universal standard; `blocked` = must not ship as named releasable preset; `unavailable-national-standard` = no single national pattern found / must not invent one.

| Pattern / feature | Context | Exact definition used for First Calc | Source (title + org + URL) | Limits | Engine | Status |
|---|---|---|---|---|---|---|
| **48/96** platoon | US local FD | Two consecutive 24h shifts then ~96h off; often 3 platoons A/B/C; change times vary (e.g. 07:00) | Unified Fire Authority — Work Schedule — https://unifiedfireut.gov/work-schedule/ ; Santa Barbara FD Ops — https://santabarbaraca.gov/government/departments/fire-department/operations-training ; Rogers FD SOP 126 — https://www.rogersar.gov/DocumentCenter/View/46862/SOP-126---Platoon-System---2-2026 ; Burlington FD SOG 00.21 — https://www.burlingtonvt.gov/DocumentCenter/View/11938/SOG-0021-48-96-Work-Schedule | Department-specific; start time & leave rules vary | `48-on-96-off` | `supported-engine` + `org-example` |
| **24/48** platoon | US local FD / training lit. | One 24h on, then 48h off; three platoons cover continuous duty | New Orleans FD JoinNOFD — https://joinnofd.nola.gov/on-the-job/ ; USFA EFOP paper (historical/scheduling elements) — https://apps.usfa.fema.gov/pdf/efop/efo29475.pdf | Not a US national mandate | `24-on-48-off` | `supported-engine` + `org-example` |
| **24/72** | Common notation | 24h on / 72h off (four-day cycle in catalog) | Notation documented in USFA EFOP scheduling discussion — https://apps.usfa.fema.gov/pdf/efop/efo29475.pdf ; First Calc verified preset assumptions | Org-specific; fewer municipal citations in this check than 48/96 | `24-on-72-off` | `supported-engine` (org examples thinner) |
| **Kelly / 3s&4s etc.** | US FD variants | Repeating pattern schedules distinct from simple 24/48 | Discussed as variant in USFA EFOP — https://apps.usfa.fema.gov/pdf/efop/efo48449.pdf | Definitions vary; **not** releasable | Empty/blocked catalog | `blocked` |
| **Panama / Pitman / DuPont** | Named industrial | — | Decision D-20261127-06; catalog `COMPLEX_BLOCKED` | Unverified / deferred | Blocked | `blocked` |
| **Nurse 12h long day/night guidance** | NHS Wales (employer policy) | Recommendations: max consecutive long days/nights, rest between night→day, break lengths — **not** a single national nurse calendar | Hywel Dda UHB rostering appendix — https://hduhb.nhs.wales/…/guideline-to-support-effective-rostering-of-nurses-and-midwives-pdf-226kb/ ; Cardiff & Vale rostering procedure — https://cavuhb.nhs.wales/…/rostering-procedure-uhb339-pdf/ | UK health-board policy; not universal; **do not encode as legal compliance** | Custom 8/12h + kinds | `org-example` for **limits language**; patterns as **templates** |
| **Nurse roster research** | Peer-reviewed | Rostering processes & fatigue risk framing | PMC11057102 — https://pmc.ncbi.nlm.nih.gov/articles/PMC11057102/ | Research, not a product preset | N/A | Background only |
| **FIFO definition / practice** | AU government inquiry | FIFO = rostered on-site then home R&R; employer transport/accommodation often provided | Queensland Parliament FIFO inquiry report — https://documents.parliament.qld.gov.au/committees/IPNRC/2015/FIFO/02-rpt-009-09Oct2015.pdf | Describes practices; many roster ratios exist | On/off presets | Context |
| **FIFO cycle work (award)** | AU Fair Work | Work cycles of working + non-working days; ordinary hours averaged over cycle; **employer obligations** | Mining Industry Award 2020 MA000011 §13 — https://awards.fairwork.gov.au/MA000011.html | Tool must **not** claim award compliance calculations | Civil on/off | Boundary source |
| **FIFO roster ratios** | AU industry / employers | 8/6, 2/1 (14/7), 14/14 (2/2), 1/1, etc.; numbers may mean days or weeks | FIFOWorks guide — https://fifoworks.com.au/guides/fifo-rosters-explained ; Fortescue careers FAQ — https://careers.fortescue.com/en/why-work-at-fortescue/fifo-at-fortescue ; MinRes job example 14:14 (7d/7n) — https://careers.mrl.com.au/en/job/528460/mechanical-fitters-22-roster-bald-hill | Employer-specific; travel-day treatment varies | 7/7…28/28 releasable; **8/6 not in catalog** | `industry-guide` + `org-example` |
| **Travel days** | AU industry | May be paid/unpaid; may count as work or not | FIFOWorks “questions to ask” — same URL | **Deferred** product feature | Not modeled | Future |

**No search volumes or ranking claims** (SEO_AEO_GEO non-negotiable).

---

## 4. Proposed page inventory

Nested under approved 3E.1 profession buckets. All remain **privacy root + noindex** until a later indexing gate.

| ID (proposed) | Route | Type | Primary task | Distinct from |
|---|---|---|---|---|
| SW-FF-HUB | `/shift-work/firefighter` | profession hub | Choose firefighter planning path; understand platoon caveats | Generic `/schedules` index |
| SW-FF-TOOL | `/shift-work/firefighter/calendar` | profession tool | Interactive calendar defaulting to verified 24/48 or 48/96 + crew picker | `/calendar` (generic); `/schedules/48-96` (pattern explainer) |
| SW-FF-CREW | `/shift-work/firefighter/crew-offsets` | guide/tool hybrid (optional) | Explain A/B/C offsets with engine examples | Pattern pages |
| SW-NU-HUB | `/shift-work/nurse` | profession hub | Nurse planning entry; 8h/12h orientations | Generic schedules |
| SW-NU-TOOL | `/shift-work/nurse/calendar` | profession tool | Calendar + day/evening/night templates | Generic calendar |
| SW-FIFO-HUB | `/shift-work/fifo` | profession hub | AU-oriented FIFO planning entry | `/schedules/14-on-14-off` alone |
| SW-FIFO-TOOL | `/shift-work/fifo/calendar` | profession tool | Long-cycle FIFO calendar (default 14/14 or 7/7) | Generic on/off landings |

**Optional (only if unique SSR content justifies):** profession-scoped deep pages that **reuse** presets but do not clone thin keyword variants (e.g. `/shift-work/firefighter/48-96` only if it adds platoon SOP-style explanation beyond `/schedules/48-96`).

**Not proposed:** Panama/Pitman/DuPont/Kelly landings; pay calculators; employer roster import; travel-day calculator (Phase 4).

---

## 5. Unique value of each tool

| Tool | Unique professional value |
|---|---|
| **Firefighter** | Platoon-first UX; multi-day duty literacy; department-variability disclaimers tied to cited local SOPs; crew offset comparison — not a second 48/96 SEO clone |
| **Nurse** | Shift-kind templates (day/evening/night, 8/12h); overnight planning; explicit non-roster / non-clinical / non-payroll framing using health-board **limit language** as caution, not as encoded law |
| **FIFO** | Swing vs R&R vocabulary; year-scale home/site planning; AU context + Fair Work **boundary** (not compliance engine); day/night-within-swing assumptions labeled |

---

## 6. Required domain and UI changes (for later implementation phases)

### 4B Firefighter

1. Registry + SSR hubs/tools under `/shift-work/firefighter`.  
2. Crew A/B/C control mapped to existing `crewOffsetByLabel` / `cycleOffset`.  
3. Profession chrome: platoon glossary, links to `/schedules/24-48|48-96|24-72` + methodology.  
4. Regression: existing public examples for 24/48, 48/96, 24/72 unchanged; DST P1 behavior preserved.

### 4C Nurse

1. Hub + calendar tool; template pack for common 8h/12h kinds (prefer **custom cycle** + verified template drafts).  
2. Copy: planning aid vs employer roster; no Working Time “compliance checker.”  
3. Reuse StatsPanel hours; no new pay fields.

### 4D FIFO

1. Hub + calendar defaults to 14/14 or 7/7; year view emphasized.  
2. Decide model for “12h every on-day”: (a) document as assumption using existing on/off civil occupancy, or (b) add verified work definitions — **owner decision**.  
3. Optional new presets (e.g. 8/6) only after catalog verification + tests.  
4. Travel days: UI disclaimer only unless separately approved.

### 4E Quality gate

- Route inventory, SSR, privacy, noindex, overflow, projection error handling, profession disclaimer presence, cannibalization link checks, unit/e2e for new templates.

---

## 7. SEO / AEO / GEO specification

### Principles

- Product before pages; nested IA; English-first; no thin keyword variants; no invented volumes.  
- Profession pages must state **reproducible engine examples** + **source limits**.  
- Cannibalization: keep `/schedules/{pattern}` as pattern-definition pages; profession tools own **platoon/swing/nurse-kind** tasks; reciprocal internal links mandatory.

### Per proposed surface (summary)

| Page | Intent | H1 direction | Metadata direction | SSR must include | Examples | Links |
|---|---|---|---|---|---|---|
| Firefighter hub | “Firefighter shift calendar / platoon planning” | Firefighter shift calendar (planning examples) | Distinct from 48/96 pattern meta | Platoon disclaimer; links to 24/48, 48/96, 24/72 | Table of A/B/C offsets | Methodology, calendar tool |
| Firefighter tool | Interactive platoon calendar | Same family; tool H1 unique | Tool description | How-to + limitations | Fixed public example TZ | Pattern pages |
| Nurse hub | Nurse shift planning (8h/12h) | Nurse shift calendar (planning aid) | Not “NHS roster software” | Employer-roster disclaimer | Template list | Methodology |
| Nurse tool | Configure kinds / rotate | Unique tool H1 | Planning-only | Night→day rest **guidance as caution** | Template demo | Hub |
| FIFO hub | FIFO roster calendar AU EN | FIFO roster calendar (planning examples) | Not award calculator | Award/employer limits | Roster ratio glossary | 7/7…28/28 patterns |
| FIFO tool | Long-cycle home/site | Unique tool H1 | Swing/R&R language | Travel-day unknown | Year example | Hub, methodology |

**Localization:** EN first; AU FIFO is EN vertical (not separate locale). Future AU-specific copy can remain EN canonical with country-aware wording (per RESEARCH), not a new language.

**AEO/GEO:** Prefer quotable, engine-backed sentences (“In First Calc’s verified 48/96 example…”) over competitor paraphrase.

---

## 8. Recommended implementation sequence

| Subphase | Deliverable | Depends on |
|---|---|---|
| **4A** | This specification (done) | Phase 3 complete |
| **4B** | Firefighter hub + tool + crew UX + tests | 4A owner acceptance |
| **4C** | Nurse hub + tool + templates + tests | 4B stable shared profession chrome preferred |
| **4D** | FIFO hub + tool + optional new presets + tests | Owner decisions on 12h-on-site model & 8/6 |
| **4E** | Profession quality gate (SSR/privacy/regression) | 4B–D |

**Do not start 4B in this phase.**

---

## 9. Acceptance criteria and regression requirements (for 4B–E)

1. All new routes registered; privacy surface; **noindex**; sitemap exclusion until release-approved.  
2. No change to verified calculation results for existing public examples without cited reason + tests.  
3. Projection failure handling (3F.1) remains correct.  
4. Profession pages show applicability limitations + sources.  
5. No Panama/Pitman/DuPont/Kelly releasable presets.  
6. No payroll, medical, staffing-management, or award-compliance claims.  
7. Unit tests for any new presets/templates; e2e for hub/tool SSR and calendar defaults.  
8. Internal links: profession ↔ pattern ↔ methodology without orphan hubs.  
9. Pre-release a11y debt (ARIA grid / arrows) remains tracked — not claimed done by Phase 4.  
10. ISO datetime validation defect remains tracked (3F.2).

---

## 10. Deferred features

- Travel-day include/exclude and pay status.  
- Kelly / Panama / Pitman / DuPont / Continental named releasables.  
- Employer roster import / ICS sync (Phase 5B+).  
- Partner/family overlay (Phase 5C Days Off Together).  
- Pay, FLSA/award calculators, medical fatigue scoring.  
- Non-EN profession locales.  
- Indexing of profession pages.

---

## 11. Risks and open owner decisions

| ID | Decision | Recommendation |
|---|---|---|
| O-1 | Profession tool URL: `/shift-work/firefighter/calendar` vs embedding only on hub? | Separate tool route for clear intent + shareable tool URL |
| O-2 | Thin `/firefighter/48-96` pages? | **Defer** unless unique platoon content exceeds `/schedules/48-96` |
| O-3 | FIFO “12h every on-day” model | Prefer labeled assumption on civil on/off first; add duty defs only if tests/sources justify |
| O-4 | Add **8/6** preset in 4D? | Only after verification pack + tests; not required for MVP FIFO hub |
| O-5 | Nurse templates: ship as presets vs custom drafts only? | Custom/template drafts first; promote to verified presets if stable |
| O-6 | Start times (07:00 FD vs 08:00 catalog) | Keep catalog defaults; document that departments vary (UFA 07:00 cited) |
| Risk | Cannibalization with existing pattern SEO | Mitigate via IA + reciprocal links + distinct H1/tasks |
| Risk | Users treat tools as official rosters | Strong SSR disclaimers; no “certified department calendar” language |
| Risk | Scope creep into Phase 5 exports | Keep export out of 4B–D |

---

## Concise implementation recommendation (owner)

1. **Approve 4A** as the Phase 4 contract.  
2. **Implement 4B first** — highest reuse (presets + crew metadata already exist) and strongest differentiation via platoon UX.  
3. **Then 4C** — mostly templates + copy; avoid compliance features.  
4. **Then 4D** — reuse long on/off presets; decide O-3/O-4 before coding new FIFO math.  
5. **Finish with 4E** quality gate.  
6. Keep **generic pattern pages**; add profession hubs/tools rather than renaming Phase 3 URLs.  
7. Keep Panama/Pitman/DuPont/Kelly **blocked**.

---

## Document control

| Field | Value |
|---|---|
| Phase | 4A requirements only |
| Implementation | **Not started** |
| Commit/push | **Not performed** (owner command required for later checkpoints) |
