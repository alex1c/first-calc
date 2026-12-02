# Phase 5A — Schedule Persistence, Backup and Restore

**Status:** PHASE 5A COMPLETE — ACCEPTED (Git Checkpoint #13)  
**Date:** 2026-12-01  
**Branch:** `feature/shift-work-tools`  
**Worktree:** `D:\petProject\first-calc-shift-work`  
**Baseline HEAD (start):** `8d2ddd09528a0c251738857b43664198375a7646`  
**Authority:** Owner Phase 5A brief; Architecture §9; Product Spec FR-PERSIST; Checkpoint #13 acceptance

Checkpoint #13 commits and pushes this phase. No merge, deploy, indexing, or Phase 5B implementation in that checkpoint.

---

## Implemented functionality

1. **Async Schedule Repository** (`ShiftWorkStorage`) with a **localStorage adapter** and an in-memory shim for tests.
2. **Versioned storage envelope** (`storageVersion: 1`, monotonic `revision`, `updatedAt`, nested `PersistedWorkspace`).
3. **Persisted state:** schedule config + anchor, preset or custom cycle draft (names/times/durations/breaks), timezone, cycle offset, assignment overrides, nurse/FIFO template ids, UI preferences (view/year/month).
4. **Safe lifecycle** integrated in `ShiftCalendarApp` (Generic, Firefighter, Nurse, FIFO all share one workspace key).
5. **JSON backup / restore** with a separate public interchange format, validate → preview → confirm replace (no merge).
6. **UX:** saved-locally status, storage failure / corrupt / quota / conflict messages, download backup, restore backup, reset with confirmation, local-only note.
7. **Privacy / SEO unchanged:** client-only data; Share still public tool URL only; all 23 Shift Work pages remain noindex and sitemap-excluded; no cookies, backend, auth, or cloud sync.

---

## Storage schema and lifecycle

### Keys

| Key | Purpose |
|---|---|
| `first-calc.shift-work.v1.workspace` | Versioned workspace envelope |
| `first-calc.shift-work.v1.prefs` | Reserved (Architecture); preferences currently live inside the workspace payload |

### Envelope

```json
{
  "storageVersion": 1,
  "revision": 1,
  "updatedAt": "ISO-8601",
  "workspace": { "schemaVersion": 1, "scheduleId": "…", "config": {}, "customDraft": null, "overrides": {}, "preferences": {}, "nurseTemplateId": null, "fifoTemplateId": null }
}
```

### Backup interchange (distinct)

```json
{
  "formatId": "first-calc.shift-work.backup",
  "formatVersion": 1,
  "exportedAt": "ISO-8601",
  "schedule": { /* PersistedWorkspace */ },
  "overrides": { /* mirrored */ }
}
```

Limits enforced on import: **1.5 MiB**, string length **2000**, nesting depth **8**, domain cycle/duration/override caps, effective schedule build via existing UI→domain helpers.

### Lifecycle rules

| Rule | Implementation |
|---|---|
| SSR / hydration | No `localStorage` on server; hydrate in `useEffect` after mount |
| No default overwrite before load | Auto-save gated on `hydrationComplete` |
| Untouched landing defaults | Fingerprint compare — no save until user changes or explicit restore |
| Late async load | Generation token + dirty flag via `shouldApplyLoadResult` |
| Shared cross-page ownership | Single workspace key for all four calendar tools |
| Corrupt / unsupported | `rawPreserved: true`; saves refused; UI explains |
| Invalid schedule edits | Auto-save skipped when `schedule.ok` is false |
| Reset / restore | Explicit confirmation; cancel or failed save leaves current state |
| Cross-tab | `storage` event + revision check; **fail-closed banner** |

### Conflict strategy (Architecture §9.3.1)

**Fail-closed with user-visible banner** (`CONFLICT_STRATEGY = 'fail_closed_banner'`).

- Stale `expectedRevision` → `revision_conflict` (no silent clobber).
- Dirty tab receiving a remote `storage` event → conflict banner (Load saved / Keep editing).
- **Do not claim atomic compare-and-swap** from `localStorage`. Two-tab concurrent write is covered by unit + browser tests as best-effort revision checking only.

---

## Data-loss prevention evidence

| Scenario | Evidence |
|---|---|
| Save / reload round-trip | Unit + `e2e/shift-work-5a.spec.ts` |
| Custom cycle + overrides | Unit persistence test |
| All four tool families | E2E shared-workspace loop |
| Late load / dirty ignore | Unit `shouldApplyLoadResult` |
| Corrupt / unsupported preserved | Unit + e2e corrupt init script |
| Quota / unavailable | Unit adapter tests |
| Two-tab revision conflict | Unit simultaneous writers + e2e dual page |
| Backup export / import | Unit + e2e download/restore |
| Invalid / oversized import | Unit + e2e |
| Restore preview confirm / cancel | E2E |
| Reset confirmation | E2E |
| Unchanged Apply preserves overrides | `e2e/shift-work-4e3.spec.ts` + 5A regression |

---

## Tests and gates

| Gate | Result |
|---|---|
| Unit (`vitest --run`) | **379 passed** (incl. **21** new persistence tests) |
| TypeScript (`tsc --noEmit`) | Pass (run before build) |
| Lint | Pass (pre-existing unrelated warnings only) |
| i18n validate | Pass with pre-existing non–Shift Work warnings |
| Production build | Pass |
| Playwright 5A + 4E.3/4E.5 | **22 passed** |

---

## Screenshots (`qa-artifacts/phase-5a/`)

| File | Content |
|---|---|
| `5a-desktop-persistence.png` | Desktop persistence bar + saved status |
| `5a-mobile-persistence.png` | Mobile persistence bar |
| `5a-desktop-restore-preview.png` | Desktop restore preview / confirm |
| `5a-mobile-restore-preview.png` | Mobile restore preview |
| `first-calc-shift-work-backup.json` | Sample downloaded backup from e2e |

---

## Modules

- `lib/shift-work/persistence/*` — repository, validation, backup, session helpers  
- `components/shift-work/persistence-controls.tsx` — UX  
- `components/shift-work/shift-calendar-app.tsx` — lifecycle integration  
- `locales/en/shift-work/ui.json` → `persistence.*`  
- `tests/unit/shift-work/persistence.test.ts`  
- `e2e/shift-work-5a.spec.ts`

---

## Remaining limitations / blockers

1. **No CAS:** localStorage revision checks are best-effort; documented fail-closed UX only.  
2. **Prefs key** reserved but preferences currently embedded in the workspace envelope (acceptable for MVP; can split later without formatId change).  
3. **Phase 5B / 5C not started** (PDF/ICS/CSV/share; Days Off Together).  
4. Clearing browser site data still erases local schedules (by design); backups remain the recovery path.  
5. Profession landing defaults still seed only when storage is **missing**; an existing shared workspace intentionally wins over another tool’s landing preset (Product Spec precedence).  
6. PDF / ICS / CSV remain unavailable until Phase 5B.

---

## Explicit non-goals (honored through Checkpoint #13)

- No Phase 5B / 5C implementation  
- No cookies, backend, authentication, or cloud sync  
- No Codex audit  
- No merge, deploy, or indexing activation  

**STATUS: PHASE 5A COMPLETE — ACCEPTED (CHECKPOINT #13)**
