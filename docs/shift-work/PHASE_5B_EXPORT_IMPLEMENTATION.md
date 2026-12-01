# Phase 5B — Export, Print and Result Sharing

**Status:** PHASE 5B COMPLETE (Checkpoint #14) · PHASE 5C READY, NOT STARTED  
**Date:** 2026-12-01  
**Branch:** `feature/shift-work-tools`  
**Worktree:** `D:\petProject\first-calc-shift-work`  
**Baseline HEAD:** `32c2b9fae35047e212fb1c29576baed2b6d422fe`  
**Authority:** Owner Phase 5B brief + export polish / Checkpoint #14; Architecture §10; Product Spec FR-EXPORT / FR-SHARE; Checkpoint #13 UX constraints

Checkpoint #14 commits Phase 5B. No merge / deploy / indexing / Phase 5C implementation without owner command.

---

## Implemented features

1. **Direct client PDF** (month + year, A4 + US Letter): full-page monthly grid, prefer **1-page** annual overview (max 2), human-readable month names, website-aligned W/F/C colors, stats (nominal vs elapsed/DST), legend, First Calc branding, **clickable** public source URL annotations. No production Unicode probe text.
2. **Browser print** via dedicated `@media print` surface + Print control.
3. **ICS** RFC 5545 export: UTC `Z`, exclusive `DTEND`, CRLF, UTF-8 octet folding, TEXT escaping, stable assignment UIDs, public canonical `URL` per event, work intervals only, download ≠ subscribe copy.
4. **CSV** approved columns, UTF-8 BOM, RFC4180 escaping, formula-injection neutralization (incl. leading whitespace/controls).
5. **Result sharing** with personal-summary preview + confirm; Web Share when available; explicit copy; cancel does not copy/share.
6. **Public tool Share** remains public-URL-only (existing control), distinct from personal result sharing.
7. **UX:** expandable Export panel; collapsible saved-schedule/backup panel with **always-visible** save status / errors / conflicts; calendar tool-first on mobile; Generic / Firefighter / Nurse / FIFO.
8. **Privacy:** all generation local; no personal params in source URLs; no new routes; 23 pages remain noindex / sitemap-excluded.

Spike evidence: [`PHASE_5B_PDF_SPIKE.md`](./PHASE_5B_PDF_SPIKE.md) — **GO**.

---

## PDF dependency and font decisions

| Item | Choice |
|---|---|
| Library | `pdf-lib@1.17.1` (MIT) |
| Font kit | `@pdf-lib/fontkit@1.1.1` (MIT) |
| Font | Self-hosted **Noto Sans Regular** (`public/fonts/NotoSans-Regular.ttf`) |
| Font license | SIL OFL 1.1 (`public/fonts/NotoSans-OFL.txt`) |
| Loading | Dynamic `import()` at export time; font via same-origin `fetch('/fonts/…')` (Vitest stubs fetch from disk) |
| Subsetting | `embedFont(..., { subset: true })` |
| Remote fonts | **Forbidden / not used** |
| PDF/UA | **Not claimed** |

---

## Export format contracts

| Format | Contract highlights |
|---|---|
| PDF | Month/year; A4/Letter; effective schedule + overrides; clickable `https://first-calc.com…` tool URL |
| ICS | UID = `scheduleId` + `assignmentId` `@first-calc.com`; public `URL` = tool canonical; no off-day events; range ≤ 366 days |
| CSV | Columns per Architecture §10.3; BOM included; injection neutralized |
| Share text | Pattern, period, TZ, occupied/free, nominal/elapsed hours + public source URL |

---

## Modules

- `lib/shift-work/export/*` — model, range, ICS, CSV, PDF  
- `lib/share/*` — site-wide share helpers (no domain math)  
- `components/shift-work/export-controls.tsx`  
- Calendar integration in `shift-calendar-app.tsx`  
- `e2e/shift-work-5b.spec.ts`, `tests/unit/shift-work/export.test.ts`

---

## Tests and gates

Verification recorded 2026-12-01 (post-rebuild standalone):

| Gate | Result |
|---|---|
| Unit tests | **388 passed** (58 files), including `tests/unit/shift-work/export.test.ts` (7) |
| TypeScript (`tsc --noEmit`) | Pass |
| Lint | Pass (pre-existing unescaped-entity warnings only) |
| i18n validate | Pass (75 pre-existing non-Shift-Work warnings) |
| Production build | Pass |
| Playwright `e2e/shift-work-5b.spec.ts` | **6 passed** |
| Playwright `e2e/shift-work-5a.spec.ts` (regression) | **8 passed** |

Representative artifacts under `qa-artifacts/phase-5b/`:

- `sample-month.pdf`, `sample-year.pdf`  
- `sample-month.ics`, `sample-month.csv`  
- `e2e-month.pdf`, `e2e-month.ics`, `e2e-month.csv`  
- `5b-desktop-export.png`, `5b-mobile-export.png`  
- `link-probe.pdf` (spike)

---

## Remaining limitations / blockers

1. Annual overview prefers one page; two balanced pages only when cell height would be unreadably small.  
2. Print CSS shows a summary surface; pixel-perfect calendar print chrome is intentionally minimal.  
3. Web Share cancellation relies on `AbortError`; unsupported browsers fall back to copy only after confirm.  
4. Phase 5C Days Off Together is ready, not started.  
5. PDF/UA accessibility not claimed.

**STATUS: PHASE 5B COMPLETE · PHASE 5C READY, NOT STARTED · CHECKPOINT #14**
