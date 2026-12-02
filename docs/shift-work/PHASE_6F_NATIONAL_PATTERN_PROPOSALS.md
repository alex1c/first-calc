# Phase 6F — National Pattern Validation Proposals

**Status:** Decision package for owner review — **no presets unblocked**  
**Updated:** 2026-12-01 (Phase 6F.1 clarification)  
**Authority:** Phase 6F / 6F.1 briefs; D-20261201-26; Deep Research 2026-11-28; Phase 6D/6E reports  
**Checkpoint #20:** `6a4523014f912dd4fb8ef790da624c519e0bfba7`

This document distinguishes **verified facts**, **research hypotheses**, and **implementation proposals**. Arithmetic validity ≠ legal compliance. No search volumes are invented. **No INCLUDE / unblock in Phase 6F.1.**

---

## Decision summary (owner gate)

| Pattern | Recommendation | Why |
|---|---|---|
| Brazilian **12×36** | **DEFER** | Market intent exists in research, but **no frozen verified cycle contract**; overnight/rest-semantics ambiguity; competitors mix CLT claims we must not invent |
| Brazilian **6×1** | **DEFER** | Named in research only; **duty length and rest semantics unspecified**; cannot ship a named page from vernacular alone |
| Brazilian **5×2** (national pack) | **REJECT** separate pack | International `5-on-2-off` already shipped with **pt-BR “escala 5x2”** terminology; duplicate national preset would invent legal framing |
| German **Kontischicht** variants | **DEFER** | Organization-specific continuous systems; blocked `continental` placeholder; no single national cycle |

**No INCLUDE without:** cited primary sources, exact cycle semantics, engine fixtures, owner approval, and explicit non-compliance disclaimer copy.

---

## 1. Brazilian 12×36 — why DEFER (6F.1 detail)

### Exact blocking issue

First Calc has **no releasable named preset** whose public contract is “12×36.” The vernacular phrase does not uniquely map to one arithmetic model:

1. Is “36” **elapsed rest** after a 12h duty, **nominal civil spacing** until the next start, or marketing shorthand?  
2. Does a midnight-crossing 12h duty occupy **one or two** civil dates while the next start is ~36h later?  
3. Competitors frame CLT / hour-bank language that First Calc **must not invent**.

Until one frozen public example exists (anchor, `America/Sao_Paulo`, start time, cycle positions, year fixtures), publishing `/escalas/12x36` would either misstate rest semantics or imply legal adequacy.

### Missing evidence

| Needed | Present today? |
|---|---|
| Primary employer/union/regulatory source defining the cycle | **No** (research cites competitive/secondary mentions) |
| Frozen cycle length + shift definitions | **No** |
| Overnight / DST fixtures for Sao Paulo | **No** named 12×36 suite |
| Disclaimer copy approved (not CLT advice) | **No** page |
| Owner INCLUDE + releaseEligibility flip | **No** |

### Engine support

**Fact:** the domain engine already supports 12h work definitions, overnight occupancy, custom cycles, and DST elapsed vs nominal duration.  
**Hypothesis:** a correct 12×36 can likely be modeled as preset configuration **without** core domain formula changes — **once** semantics are chosen.

### Implementation shape (if INCLUDE later)

| Layer | Likely work |
|---|---|
| Domain engine | **Configuration only** (preset + definitions) unless chosen semantics need a new spacing primitive |
| Validation / fixtures | Required (overnight, DST, free civil dates vs “36h off” language) |
| Localized content | New pt-BR (+ optional EN) pattern page, matrix, SEO/UI strings, disclaimers |

### Required tests (minimum)

1. Cycle position → civil occupancy for the frozen example year.  
2. Overnight carry-in on the civil date after a late start.  
3. America/Sao_Paulo DST spring-forward / fall-back elapsed minutes.  
4. Public example stats match engine output (no hand-written tables).  
5. releaseEligibility / catalog guards (no accidental unblock of other national names).

### Estimated complexity

**Medium** after semantics are frozen (preset + page + fixtures + disclaimers). **High / blocked** until semantics and primary sources exist — that discovery work is the real gate, not coding time.

### Safe before first release?

**No** — not without a dedicated validation INCLUDE. Shipping now risks wrong rest language and implied CLT compliance.

### Recommendation: **DEFER**

---

## 2. Brazilian 6×1 — why DEFER (6F.1 detail)

### Exact blocking issue

“6×1” is a **name without a verified contract** in this repo:

- Unknown whether duties are 8h, 12h, or mixed.  
- Unknown whether the free day is a fixed weekday or a free cycle position.  
- Unknown overnight rules and plantão naming vs day-shift naming.

Publishing a named 6×1 page would freeze an arbitrary hypothesis as product truth.

### Missing evidence

| Needed | Present today? |
|---|---|
| Primary definition of duty length + cycle | **No** |
| Distinction from international weekly patterns | **No** verified distinction |
| Fixtures / public example | **No** |
| Owner INCLUDE | **No** |

### Engine support

**Fact:** a 7-position on/off cycle is already expressible (same shape family as `5-on-2-off`).  
**Fact:** no domain rewrite is inherently required for a simple six-work + one-off daily-position model **once** definitions are fixed.

### Implementation shape (if INCLUDE later)

| Layer | Likely work |
|---|---|
| Domain | **Preset configuration only** for a simple daily-position 6+1 |
| Content | New page + matrix + SEO/UI + disclaimers |
| Risk | Medium–high if real-world 6×1 uses plantão lengths that need overnight multi-date occupancy docs |

### Required tests

1. Seven-position modulo fixtures.  
2. Chosen duty length overnight behavior.  
3. Example year free-day counts vs marketed “one day off per cycle.”  
4. Catalog / eligibility guards.

### Estimated complexity

**Low–medium** coding once duty length and cycle are frozen; **blocked** until then.

### Safe before first release?

**No** — vernacular-only release would invent a national standard.

### Recommendation: **DEFER**

---

## 3. Brazilian 5×2 — international page adequacy (6F.1)

### Shipped today

- Preset `5-on-2-off` is **releasable** with verified cycle assumptions.  
- pt-BR page uses market language **“escala 5x2”** (H1, SEO title/breadcrumb, UI short name).  
- Copy already warns the cycle is **not necessarily Monday–Friday** on the civil calendar.

### Does this address Brazilian terminology / search intent without a duplicate national preset?

**Yes, for planning arithmetic and vernacular “5x2” labeling.** The existing localized page covers the common Brazilian **name** for this cycle shape without claiming a statutory BR pack.

What it must **not** do (and currently should not claim): CLT compliance, fixed Mon–Fri office week equivalence, or a second “national” preset id with different unverified arithmetic.

### Recommendation: **REJECT** separate national pack

Optional later polish (owner-approved copy only): stronger pt-BR disclaimer that this is an international verified cycle example, not a labor-law schedule — **still not a second preset**.

---

## 4. German Kontischicht variants — DEFER preserved

- Continuous / multi-crew industrial rotations are **organization-specific**.  
- Catalog `continental` remains `releaseEligibility: 'blocked'`.  
- No single “the German Kontischicht” cycle is proposed.  
- Engine can model multi-day / crew offsets (firefighter path), but named continuous systems stay blocked until independent validation (same policy as Panama/Pitman/DuPont).

### Recommendation: **DEFER** (unchanged; no unblock in 6F.1)

---

## Owner decisions required

1. Accept **DEFER** for 12×36 and 6×1 (not safe pre-release without validation spike).  
2. Accept **REJECT** for a separate BR 5×2 national pack; keep international `5-on-2-off` + pt-BR “5x2” labeling.  
3. Accept **DEFER** for Kontischicht / continental.  
4. Any future INCLUDE requires a dedicated validation phase with cited sources **before** catalog/releaseEligibility changes.

**Until then:** presets remain blocked; no publication; no labor-law claims.
