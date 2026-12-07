# First Calc — Project Strategy (Canonical)

**Status:** Updated 2026-12-07 — Morse Phase W7 Koch and Farnsworth deployed and production-verified; Morse core product complete  
**Authority:** Owner-approved strategic principles  
**Scope:** Site-wide orientation for First Calc, with Shift Work as the active product program  
**Freemium:** [`FREEMIUM_STRATEGY.md`](./FREEMIUM_STRATEGY.md)

---

## Purpose

This document is the **top-level strategic north star** for First Calc agents and humans. Product-specific detail for Shift Work Tools lives under `docs/shift-work/`.

Do **not** invent market volumes, competitive rankings, or revenue claims here. Quantitative research belongs in deposited research packages referenced from `docs/shift-work/RESEARCH.md`.

---

## Permanent strategic principles

| Principle | Meaning |
|---|---|
| **Product First → Market First → SaaS Later** | Ship a high-quality free product and learn from international organic demand before accounts, billing, or cloud sync. See [`FREEMIUM_STRATEGY.md`](./FREEMIUM_STRATEGY.md). |
| **SEO First** | Every indexable route needs distinct intent, unique copy, correct metadata, and internal links — never mass-generated thin pages. |
| **AI Search readiness (AEO / GEO)** | Structure content for answer engines and generative engines: clear H1s, verifiable claims, original reproducible data, stable URLs, crawlable HTML. |
| **International First** | Design for locales and national-only pages from the start; English-first launch does not mean English-only architecture. |
| **Privacy First** | Personal schedules and user-entered calculation content must not be collected for advertising or as analytics event parameters. Dual-document isolation stays until a verified, owner-approved ad configuration. Webvisor/clickmap stay off in the sitewide minimal Metrika profile (Phase 9A Option B, production-active as of 9A.2). Advertising remains independently consent-gated. |
| **Share First** | Sharing grows the product; share the **tool URL** or approved result formats — never encode private schedules in URLs. |
| **Original Data** | Prefer engine-generated, reproducible calendars/stats over scraped competitor copy. |
| **Verified Calculations** | Domain engine and releasable presets are source of truth; do not invent named rotations (Panama/Pitman/etc.) without verification. |
| **App Ecosystem** | Promote verified mobile listings from the free web product. Unified accounts and sync are post-release, not a launch dependency. **PWA / TWA** (“First Calc Mobile Web”) is an owner-approved **post-release Phase 9 research** direction — not a release blocker and not an implementation authorization (D-20261202-07). Specialized React Native apps remain independent products. |
| **Sustainable Growth** | Prefer compounding SEO, share, and localization over paid acquisition spikes that fight privacy. |
| **Safe Monetization** | Advertising is the near-term revenue path (free, ad-supported). Interactive tools are **not** permanently excluded, but ads stay off until provider capabilities (including Yandex Autoplacement / input handling) are verified. Paid ad-free access is a later freemium direction — no prices or tiers yet. Analytics and monetization are platform defaults. Product-specific exceptions require concrete justification. Morse Code Tools reuse the existing Option B Metrika profile and consent-gated advertising (Morse D-20261207-18). Shift Work advertising remains a documented exception (`SHIFT_WORK_ADVERTISING_ENABLED=false`). |
| **Quality Gates** | STOP gates (G0–G5, G-privacy, Codex checkpoints) block progression; do not skip for convenience. |

---

## Source-of-truth hierarchy

1. **Owner explicit commands** in the current session (phase briefs, STOP/GO).  
2. **`docs/shift-work/DECISIONS.md`** — approved decisions and deviations (strategic changes require a recorded decision).  
3. **Phase 0C / Architecture contracts** (`SHIFT_WORK_PHASE0C_*.md`, especially Architecture, Product Spec, SEO Map) — **normative** for privacy, calculation, safety, and technical contracts.  
4. **`docs/FREEMIUM_STRATEGY.md` + `docs/shift-work/STRATEGY.md` + this file** — permanent principles, freemium direction, and product positioning.  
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
| Shift Work Tools | `docs/shift-work/*`, `SHIFT_WORK_PHASE0C_*.md` | Phase 6 complete (Checkpoint #21); Phase 7 planning (freemium / ads) — see STATUS |
| Morse Code Tools | `docs/morse-code/*` | PHASE W7 DEPLOYED — PRODUCTION VERIFIED — MORSE CORE PRODUCT COMPLETE — READY FOR W8 |
| Site calculators / i18n / SEO | `docs/ARCHITECTURE.md`, `docs/SEO.md`, `docs/I18N.md`, `docs/ROADMAP.md` | Ongoing site maintenance |

---

## Agent roles

- **Cursor:** primary implementation agent.  
- **Codex:** selective independent quality gates and complex technical reviews (see implementation plan Codex checkpoints).  
- Neither may reorder approved phases, reopen closed domain contracts without a reproducible defect, or commit/push/merge/deploy without owner command.
