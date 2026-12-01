# Phase 4E.3 — Independent Audit Remediation

**Date:** 2026-12-01  
**Working directory:** `D:\petProject\first-calc-shift-work`  
**Branch:** `feature/shift-work-tools`  
**Committed HEAD (baseline):** `e1f0ab2cb2e3925f476b412b1c507000fbdad38d`  
**Independent audit:** [`PHASE_4E2_INDEPENDENT_AUDIT.md`](./PHASE_4E2_INDEPENDENT_AUDIT.md) — **NO-GO for Phase 5**  
**Audited fingerprint:** `40c3385708a6d3597bb2fb22501aa11f60ddfe322f9d2ab2658dc544187417b2`  
**Status recommendation:** **PHASE 4E.3 COMPLETE — READY FOR CODEX TARGETED RECHECK**

Phase 4E.1 uncommitted work was preserved and extended. No commit/push/merge/deploy/indexing. Phase 4 is **not** complete.

---

## Finding → fix matrix

| Finding | Sev | Fix | Affected files | Fail-before | Pass-after / tests |
|---|---|---|---|---|---|
| F1 Editor Apply discards overrides | P1 | Semantic draft equality → non-destructive no-op; validate before mutate; destructive Apply with overrides requires shared confirm; cancel preserves state | `components/shift-work/shift-calendar-app.tsx`, `components/shift-work/custom-cycle-editor.tsx` | Audit `browser-results.json` replacement: nurse 180→192 / fifo 192→204, `confirmation: 0`, overrides cleared (`nurse-override-lost.png`) | `e2e/shift-work-4e3.spec.ts` unchanged Apply nurse/FIFO; changed Apply cancel/confirm; invalid Apply; untouched Apply |
| F2 PageDown double-nav / lost focus | P2 | `stopPropagation` on grid keys; one PageUp/PageDown → one month; clamp civil focus date; restore single `tabindex=0` | `components/shift-work/shift-calendar-app.tsx` | Audit keyboard: after PageDown from 2027-01-07 → March, focus `BODY`, `tabStops: 0` | `e2e/shift-work-4e3.spec.ts` PageDown/PageUp + Jan 31 clamp |
| F3 Dialog focus lifecycle | P2 | Move focus to Cancel; Tab trap; Escape cancels; scrim; restore invoker focus | `components/shift-work/shift-calendar-app.tsx` | Audit `extra-browser.json` dialog: Tab leaves dialog (`inside: false`) | `e2e/shift-work-4e3.spec.ts` dialog focus + Escape |
| F4 Crew matrix ambiguity | P2 | Label matrix as **standard base crew rotation reference**; disclose overrides/custom times excluded | `firefighter-crew-rotation-panel.tsx`, `locales/en/shift-work/ui.json` | Audit matrix vs calendar mismatch on 2027-12-03 | `e2e/shift-work-4e3.spec.ts` reference note + Start still in matrix |
| F5 ISO offset validation | P3 | Range-check ±HH:MM offset components | `lib/shift-work/seo/iso-date.ts`, `tests/unit/shift-work/phase-3f1-structured-data.test.ts` | Accepted `+99:99` / `+00:60` | Unit rejects impossible offsets; valid Z/`+03:00`/`-14:00` preserved |

---

## Shared data-loss prevention contract (Phase 5 foreshadow)

1. **Semantic schedule equality** (cycle slot content via `areCycleDraftsEquivalent`) decides whether Apply is a no-op — not object identity.  
2. **Unchanged Apply** must not clear overrides, template badges, or results.  
3. **Changed Apply** that would discard overrides requires the shared discard confirmation; Cancel restores nothing (state never left).  
4. **Validate** candidates with `buildScheduleFromCustomDraft` **before** mutating active schedule/overrides.  
5. Failed validation never clears overrides.  
6. Template/preset/editor replacement paths share the same confirm + cancel semantics.  
7. Phase 5 persistence must reuse this contract when replacing stored schedules.

---

## Strengthened FIFO overnight regression

Scenario: FIFO 7/7, anchor `2027-01-01`, UTC, `20:00` × 12h, no breaks/overrides.

| Metric | Expected |
|---|---|
| `2027-01-08` | Home roster, carry-in, occupied, no assignment start, not fully free |
| Assignment starts (Jan) | **17** |
| Occupied civil dates | **19** |
| Fully free civil dates | **12** |
| Nominal gross hours | **204** |
| Clipped elapsed hours | **196** (`clippedElapsedWorkMinutes`) |

Test: `tests/unit/shift-work/fifo-templates.test.ts`.

---

## Quality gates (executed)

| Gate | Result |
|---|---|
| Full repo unit tests | **358 passed** |
| Shift Work unit tests | **237 passed** |
| `tsc --noEmit` | Pass |
| `npm run lint` (`next lint`) | Pass with **pre-existing** unrelated `react/no-unescaped-entities` warnings only |
| `npm run i18n:validate` | Pass with **pre-existing** locale warnings (75) |
| Production build | Pass |
| Phase 3F.1 DST INVALID_INTERVAL + recovery unit suite | Included in Shift Work unit run |
| Playwright chromium (4E.3 + 4E.1 + 4D + 4C + 4B + 3E.3 + 3F.1) | **88 passed** (`qa-artifacts-e2e-log-4e3-full.txt`) |
| Playwright 4E.3 targeted only | **10 passed** |

Privacy / Share / noindex / sitemap-exclusion: reconfirmed on profession calendars in 4E.3 e2e (public Share URL; no Metrika/Ads requests; synthetic marker not transmitted).

---

## Remaining limitations (deferred — not P0/P1)

- Dense 320px two-column year calendar (readability/touch) — deferred.  
- Formal WCAG-oriented accessibility assessment — deferred; 4E.3 improves modal + Page keys but does **not** claim full WCAG compliance.  
- Phase 5 persistence / PDF / ICS / CSV / auth — not started.  
- Indexing activation / IndexNow — blocked until release gate.  
- Phase 4 completion — **not** self-approved; requires Codex targeted recheck then owner gate.

---

## Readiness

All five independent-audit findings addressed with regression coverage.  

**STATUS: PHASE 4E.3 COMPLETE — READY FOR CODEX TARGETED RECHECK**
