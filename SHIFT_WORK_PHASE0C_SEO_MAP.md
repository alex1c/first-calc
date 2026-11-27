# SHIFT WORK TOOLS — Phase 0C SEO & Landing Page Map

**Document status:** PHASE 0C.2 — READY FOR FINAL P1-2 CLOSURE  
**Date:** 2026-11-27 (0C.2 targeted contract correction)  
**Limitation:** Phase 0B was qualitative. **No keyword volumes, KD, or traffic figures are stated or invented.** Routes and pages are product/semantic hypotheses pending Search Console validation post-launch.

---

## 1. Routing Conventions (VERIFIED site rules)

- Production origin: `https://first-calc.com`  
- English: **no** `/en` prefix (`localePath`) — **do not introduce `/en` automatically**  
- Other locales: `/<locale>/…`  
- Hreflang only for pages that exist as semantic equivalents  
- Partial locales: `localizedContentMetadata` → noindex + primary canonical when content missing  
- Sitemap/robots from registries; never production `Disallow: /`

**PROPOSED section base:** `/shift-work` (EN) · `/ru/shift-work` etc. only when translated.

**Page registry** is the source of routes, metadata, sitemap inclusion, navigation, and release eligibility.

### x-default / national-only adaptation (0C.1)

**VERIFIED:** `languageAlternates()` sets `x-default` to the English URL for the same pathname (`lib/site-url.ts`). `localizedContentMetadata()` assumes an English fallback canonical when the current locale lacks content.

**Future requirement:** National-only pages (e.g. pt-BR Escala 12x36) may have **no** English equivalent. Helpers must be adapted so that:

- nonexistent English URLs are **not** emitted as `hreflang` or `x-default`;
- `x-default` points only to a real indexable equivalent (often the national page itself or a documented hub), never a 404.

This adaptation is a Phase 6 / national-expansion gate — not an excuse to invent `/en/...` routes.

---

## 2. Semantic Overlap Analysis

| Pair | Risk | Recommendation |
|---|---|---|
| Panama vs Pitman | Often both refer to 2-2-3 / Panama-family rotations | **Conditional consolidation only.** Compare complete cycle, day/night rotation, durations, start times, anchor semantics, and crew phases before declaring equivalence. If equivalent → one canonical page + optional alias. If not → separate pages or defer one. Do **not** ship two thin clones solely because both say “2-2-3”. |
| SW-002 Calculator vs SW-003 Calendar 2027 | Same tool, different intent (evergreen tool vs year planning) | **Keep both** if 2027 has unique year-specific guidance, holidays note (editorial), and default year=2027. Else fold year into calculator with non-indexed year query. |
| Firefighter vs 24/48 vs 48/96 | Profession vs pattern intent | **Keep** with distinct intros, disclaimers, and cross-links; firefighter embeds presets; pattern pages stay pattern-first. |
| Nurse vs Custom / Calculator | Overlap if nurse is only a skin | **Keep nurse** only with nurse-specific templates, examples, and copy; otherwise defer. |
| Days Off Together vs Calculator | Different JTBD | **Keep** (Extended). |

**Planning target 15 ≠ mandatory sitemap count.** Ship only pages with distinct intent + verified presets + unique copy.

---

## 3. Initial English Catalog — Decisions

### 3.1 PROPOSED v1 indexable set

| ID | Decision | Route (EN) | Notes |
|---|---|---|---|
| SW-001 | **INCLUDE** | `/shift-work` | Hub |
| SW-002 | **INCLUDE** | `/shift-work/calendar` | Primary tool |
| SW-003 | **INCLUDE** (conditional) | `/shift-work/calendar-2027` | Requires unique 2027 content |
| SW-004 | **INCLUDE** if preset verified | `/shift-work/4-on-4-off` | |
| SW-005 | **INCLUDE** if preset verified | `/shift-work/2-on-2-off` | |
| SW-006 | **INCLUDE** if verified | `/shift-work/panama` | Candidate primary if equivalence proven |
| SW-007 | **CONDITIONAL** | `/shift-work/pitman` or alias | Separate URL only if not equivalent to SW-006 after full compare; else alias/redirect to SW-006 |
| SW-008 | **INCLUDE** only if DuPont cycle verified | `/shift-work/dupont` | Else DEFER |
| SW-009 | **INCLUDE** if verified | `/shift-work/24-48` | |
| SW-010 | **INCLUDE** if verified | `/shift-work/48-96` | |
| SW-011 | **INCLUDE** if verified | `/shift-work/24-72` | |
| SW-012 | **INCLUDE** | `/shift-work/firefighter` | Profession |
| SW-013 | **INCLUDE** | `/shift-work/nurse` | Profession |
| SW-014 | **INCLUDE** if FIFO presets verified | `/shift-work/fifo-roster` | |
| SW-015 | **INCLUDE** (Extended) | `/shift-work/days-off-together` | Comparison |

**Also PROPOSED utility landing (from research JTBD):**  
| SW-016 | **INCLUDE** as panel or page | `/shift-work/am-i-working` | Lookup-focused; may be in-tool anchor on SW-002 if thin alone |

---

## 4. Page Specifications

For each **INCLUDE** candidate:

### SW-001 Shift Work Tools

| Field | Spec |
|---|---|
| Intent | Discover tools; pick entry point |
| Audience | All shift workers |
| Keyword hypothesis | “shift work calendar”, “shift schedule calculator”, “rotating shift calendar” |
| Calculator | None required; cards to tools |
| Defaults | — |
| Unique value | IA + explanations of what each tool does |
| Content | What rotating shifts are; who tools help; how privacy works; links |
| Related | SW-002, SW-012–015, pattern index |
| Locales | EN first; others when hub translated |
| Indexability | index,follow |
| Acceptance | H1; tool links live; no empty Post-MVP sections; metadata unique |

### SW-002 Shift Schedule Calculator

| Field | Spec |
|---|---|
| Intent | Build/view personal rotating calendar |
| Audience | General |
| Keyword hypothesis | “shift schedule calculator”, “work schedule calendar” |
| Functionality | Full MVP Core calendar |
| Defaults | Simple verified preset (e.g. 2-on-2-off or 4-on-4-off once verified); anchor=today; offset=0 |
| Unique value | Evergreen primary tool |
| Content | How anchor/cycle work; examples; export help |
| Related | Patterns, professions, SW-015, SW-003 |
| Indexability | index |
| Acceptance | Tool above fold; save/export/lookup work |

### SW-003 Shift Work Calendar 2027

| Field | Spec |
|---|---|
| Intent | Plan specifically for 2027 |
| Audience | Annual planners |
| Keyword hypothesis | “shift calendar 2027”, “work schedule 2027” |
| Functionality | Same engine; default year view 2027 |
| Defaults | year=2027; same pattern defaults as SW-002 |
| Unique value | Year-specific guidance (how to print year; planning tips); **not** only swapped H1 |
| Content | ≥ unique sections about planning 2027; lifecycle note |
| Lifecycle | Keep indexable while useful; add 2028 sibling when appropriate; **do not auto-301** 2027 away without review |
| Indexability | index if unique; else noindex or do not ship |
| Acceptance | Year view defaults to 2027; unique copy review passed |

### SW-004 / SW-005 Pattern pages (4-on-4-off, 2-on-2-off)

| Field | Spec |
|---|---|
| Intent | Understand + simulate that pattern |
| Defaults | Pattern locked/suggested; user can still customize via Apply rules |
| Unique value | Pros/cons, typical hours, who uses it, worked example for one month |
| Indexability | Only if preset verified + unique article body |
| Acceptance | Distinct from hub/calculator; preset tests green |

### SW-006 / SW-007 Panama and Pitman

| Field | Spec |
|---|---|
| Intent | Named rotating schedules in the 2-2-3 family (if applicable) |
| Defaults | Only after preset `verificationStatus=verified` and explicit cycle fixture |
| Equivalence test | Full compare (cycle, rotation, durations, starts, anchor, crew phases) — Architecture §8 |
| If equivalent | One canonical indexable URL; other name as on-page section and/or redirect |
| If not equivalent | Two pages with distinct cycles/copy, or defer the weaker candidate |
| Indexability | No thin duplicates |

### SW-008 DuPont

Ship only with verified multi-week definition + tests; else **DEFER**.

### SW-009 / SW-010 / SW-011 Emergency patterns

| Field | Spec |
|---|---|
| Intent | Multi-day duty cycles |
| Defaults | `nominalDurationMinutes` 24×60 / 48×60 as appropriate; explicit crew→offset map UI |
| Unique value | Occupancy explanation; firefighter cross-link; department disclaimer |
| Acceptance | Occupied-day tests; ICS multi-day correct |

### SW-012 Firefighter

| Field | Spec |
|---|---|
| Intent | Profession entry; choose common duty cycles |
| Defaults | 24/48 + crew A |
| Unique value | Platoon/crew education; annual print emphasis; disclaimers |
| Related | SW-009–011 |
| Acceptance | Does not claim department accuracy without anchor |

### SW-013 Nurse

| Field | Spec |
|---|---|
| Intent | Healthcare shift planning |
| Defaults | 12h day/night example cycle + custom CTA |
| Unique value | 8/10/12 templates; fatigue/hours framing (non-medical advice disclaimer) |
| Acceptance | Not a thin skin of SW-002 |

### SW-014 FIFO Roster

| Field | Spec |
|---|---|
| Intent | On-site / at-home rotations |
| Defaults | Verified FIFO preset (e.g. 14/14) |
| Unique value | Roster terminology; next rotation; on-site vs home markers |
| Acceptance | Travel days not silently treated as work hours |

### SW-015 Days Off Together

| Field | Spec |
|---|---|
| Intent | Couples/families find shared free days |
| Functionality | MVP Extended comparison |
| Defaults | Two demo schedules (documented) + empty Apply |
| Unique value | Comparison outputs + visual calendar |
| Indexability | index with unique comparison content |
| Acceptance | Phase 5C green; overnight-aware free days |

### SW-016 Am I Working That Day?

| Field | Spec |
|---|---|
| Intent | Single-date question |
| Functionality | Lookup primary; mini calendar secondary |
| Risk | Thin if only a widget |
| Decision | Prefer strong in-tool module on SW-002 + hub link; standalone page only with substantial Q&A content |

---

## 5. Page Registry Fields (implementation)

Each page record must include:

`id`, `route`, `titleKey`, `descriptionKey`, `indexable`, `releaseEligibility`, `availableLocales`, `defaultPatternId`, `defaultView`, `relatedIds`, `presetIds[]`, `hreflangPolicy` (`reciprocal` | `national-only` | `en-only`), `ogImage?`

Sitemap emits only pages with `indexable && releaseEligibility === 'releasable' && locale ∈ availableLocales`.

Never emit hreflang/x-default targets that are not real URLs for that page set.

---

## 6. Content & On-Page Template

1. Clear H1  
2. Short task intro  
3. Interactive tool (no long scroll required)  
4. Results / calendar  
5. Export controls + **share actions** (source URL = this page’s absolute public URL; preview before sharing personal summaries)  
6. Explanatory content  
7. Examples  
8. Related tools  

Shared content must attribute First Calc and link back to the **active public tool URL** for that page (EN unprefixed / locale-prefixed as appropriate). Do not put personal schedule state in shared URLs (MVP).

No fabricated FAQ rich-result guarantees.  
No indexable `?start=` / personal state URLs.  
No infinite year/month path generation in sitemap.

---

## 7. Internal Linking

- Hub → all shipped tools  
- Pattern ↔ profession bidirectional where relevant  
- Calculator ↔ year page  
- Comparison ↔ calculator  
- Footer/header: single Shift Work entry  

Avoid orphan pages.

---

## 8. Localization Roadmap (not v1 publication)

### Priority after EN

1. Brazilian Portuguese — national subset (Escala 12x36, etc.)  
2. German — Schichtkalender subset  
3. FR / ES / PL / IT — as evidence warrants  

**Do not** require full translation of every EN page.  
**Do not** emit hreflang to missing URLs.  
**Do not** remove existing `hi` or unrelated locale support.  
**Do not** auto-create en-US / en-GB / en-AU routes without architecture+SEO justification.

### Future candidate clusters (~73 including EN)

Preserved as roadmap lists in Product Spec / Phase 9 — **not approved for publication** in Phase 0C. Includes EN extensions (3/3, 7/7, Kelly, Continental, pay tools, …) and national clusters (pt-BR, de, fr, es, pl, it) from the Phase 0C brief.

---

## 9. Metadata Rules

| Element | Rule |
|---|---|
| Title / description | Unique per page; localized when locale ships |
| Canonical | Self for indexable |
| hreflang / x-default | Only real equivalents; x-default → EN URL |
| robots | noindex for untranslated locale shells |
| Open Graph | Match title/description; absolute EN-aware URLs |
| Structured data | Optional WebApplication/SoftwareApplication — only if accurate; no fake ratings |

---

## 10. Keyword Validation Limitations

- Phase 0B: qualitative competitor scan only.  
- Hypotheses in this doc are **not** verified demand.  
- Post-launch (Phase 9): Search Console queries decide expansion/consolidation.  
- Owner may cut pages before Phase 3 if copy/preset validation fails.
