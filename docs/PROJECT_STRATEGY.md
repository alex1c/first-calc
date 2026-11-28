# First Calc — Project Strategy (Canonical)

**Status:** Phase 3D.1 governance  
**Authority:** Owner-approved strategic principles  
**Scope:** Site-wide orientation for First Calc, with Shift Work as the active product program

---

## Purpose

This document is the **top-level strategic north star** for First Calc agents and humans. Product-specific detail for Shift Work Tools lives under `docs/shift-work/`.

Do **not** invent market volumes, competitive rankings, or revenue claims here. Quantitative research belongs in deposited research packages referenced from `docs/shift-work/RESEARCH.md`.

---

## Permanent strategic principles

| Principle | Meaning |
|---|---|
| **Product First** | Ship a useful, reliable tool before marketing surface area. Calendar correctness and usability beat thin landing pages. |
| **SEO First** | Every indexable route needs distinct intent, unique copy, correct metadata, and internal links — never mass-generated thin pages. |
| **AI Search readiness (AEO / GEO)** | Structure content for answer engines and generative engines: clear H1s, verifiable claims, original reproducible data, stable URLs, crawlable HTML. |
| **International First** | Design for locales and national-only pages from the start; English-first launch does not mean English-only architecture. |
| **Privacy First** | Personal schedules must not leak to analytics, ads, Webvisor, or public URLs. Dual-document isolation for Shift Work is mandatory until Phase 7 review. |
| **Share First** | Sharing grows the product; share the **tool URL** or approved result formats — never encode private schedules in URLs. |
| **Original Data** | Prefer engine-generated, reproducible calendars/stats over scraped competitor copy. |
| **Verified Calculations** | Domain engine and releasable presets are source of truth; do not invent named rotations (Panama/Pitman/etc.) without verification. |
| **App Ecosystem** | Web first; optional auth / Android sync later — never block core calendar on accounts. |
| **Sustainable Growth** | Prefer compounding SEO, share, and localization over paid acquisition spikes that fight privacy. |
| **Safe Monetization** | Ads and analytics on sensitive routes require Phase 7 review; never cover the calendar or capture PII. |
| **Quality Gates** | STOP gates (G0–G5, G-privacy, Codex checkpoints) block progression; do not skip for convenience. |

---

## Source-of-truth hierarchy

1. **Owner explicit commands** in the current session (phase briefs, STOP/GO).  
2. **`docs/shift-work/DECISIONS.md`** — approved decisions and deviations (strategic changes require a recorded decision).  
3. **Phase 0C / Architecture contracts** (`SHIFT_WORK_PHASE0C_*.md`, especially Architecture, Product Spec, SEO Map) — **normative** for privacy, calculation, safety, and technical contracts.  
4. **`docs/shift-work/STRATEGY.md` + this file** — permanent principles and accepted product positioning.  
5. **`docs/shift-work/STATUS.md` + `docs/shift-work/ROADMAP.md`** — current phase and ordered progress.  
   - STATUS/ROADMAP **must not silently override** Architecture, privacy, calculation, or safety contracts.  
6. **`docs/shift-work/RESEARCH.md` + deposited research** — findings, hypotheses, and proposed opportunities (not automatic implementation scope).  
7. **`AGENTS.md` + Cursor rules** — how agents must operate.  
8. Historical audits/reports — evidence only; remain available and traceable; do not override newer decisions.

**Distinguish:** research findings ≠ hypotheses ≠ proposed opportunities ≠ approved implementation scope.

Unresolved product questions remain **open** until explicitly resolved in DECISIONS.

Conflicts → stop and request owner approval. Do not “pick a favorite” silently.

---

## Active program

| Program | Location | Current gate |
|---|---|---|
| Shift Work Tools | `docs/shift-work/*`, `SHIFT_WORK_PHASE0C_*.md` | Post–Checkpoint #3; Phase 3E prep |
| Site calculators / i18n / SEO | `docs/ARCHITECTURE.md`, `docs/SEO.md`, `docs/I18N.md`, `docs/ROADMAP.md` | Ongoing site maintenance |

---

## Agent roles

- **Cursor:** primary implementation agent.  
- **Codex:** selective independent quality gates and complex technical reviews (see implementation plan Codex checkpoints).  
- Neither may reorder approved phases, reopen closed domain contracts without a reproducible defect, or commit/push/merge/deploy without owner command.
