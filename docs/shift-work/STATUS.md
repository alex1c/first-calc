# Shift Work Tools — Live Status

**Last updated:** 2026-12-01 (Git Checkpoint #11 — FIFO tools accepted)  
**Update rule:** Agents must refresh this file after each implementation or governance phase before handoff.

---

## Current program state

| Field | Value |
|---|---|
| **Phase** | **Checkpoint #11 COMPLETE** — Phase 4D owner-accepted |
| **Next** | **Phase 4E** — ready, **not started**; requires owner brief. Mandatory remediations (disabled Advanced start/duration for custom drafts; FIFO Home overnight carry-in regression) **before** independent Codex audit |
| **Branch** | `feature/shift-work-tools` |
| **Worktree** | `D:\petProject\first-calc-shift-work` |
| **Checkpoint #9** | `40dca67f8ccb2c3bdf685ef78a260bbc2969b108` |
| **Checkpoint #10** | `0ddbd1b1cd601402a5569fa023de8721084e5f88` |
| **4D baseline HEAD** | `039cb786560f559cea433856188437ab74b9e8e5` |
| **Checkpoint #11** | *(recorded after push — feature commit SHA)* |
| **Privacy root** | All Shift Work routes under `(privacy)` |
| **Indexability** | All **23** pages noindex; sitemap excludes Shift Work until release-approved |

**Specs:**  
[`PHASE_4A_PROFESSIONAL_REQUIREMENTS.md`](./PHASE_4A_PROFESSIONAL_REQUIREMENTS.md)  
[`PHASE_4B_FIREFIGHTER_IMPLEMENTATION.md`](./PHASE_4B_FIREFIGHTER_IMPLEMENTATION.md)  
[`PHASE_4B1_ROTATION_UX.md`](./PHASE_4B1_ROTATION_UX.md)  
[`PHASE_4C_NURSE_IMPLEMENTATION.md`](./PHASE_4C_NURSE_IMPLEMENTATION.md)  
[`PHASE_4C1_NURSE_UX.md`](./PHASE_4C1_NURSE_UX.md)  
[`PHASE_4D_FIFO_IMPLEMENTATION.md`](./PHASE_4D_FIFO_IMPLEMENTATION.md)

---

## Implemented Shift Work pages (EN) — 23

### Core / patterns (17)

- `/shift-work`
- `/shift-work/calendar`
- `/shift-work/calendar-2027`
- `/shift-work/schedules`
- `/shift-work/schedules/2-on-2-off`
- `/shift-work/schedules/3-on-3-off`
- `/shift-work/schedules/4-on-4-off`
- `/shift-work/schedules/5-on-2-off`
- `/shift-work/schedules/7-on-7-off`
- `/shift-work/schedules/14-on-14-off`
- `/shift-work/schedules/21-on-21-off`
- `/shift-work/schedules/28-on-28-off`
- `/shift-work/schedules/24-48`
- `/shift-work/schedules/48-96`
- `/shift-work/schedules/24-72`
- `/shift-work/methodology`
- `/shift-work/compare-schedules`

### Profession — Firefighter (2) — Phase 4B / 4B.1 accepted

- `/shift-work/firefighter`
- `/shift-work/firefighter/calendar`

### Profession — Nurse (2) — Phase 4C / 4C.1 accepted

- `/shift-work/nurse`
- `/shift-work/nurse/calendar`

### Profession — FIFO (2) — Phase 4D accepted (Checkpoint #11)

- `/shift-work/fifo`
- `/shift-work/fifo/calendar`

---

## Completed milestones

| Milestone | Evidence |
|---|---|
| Checkpoint #8 / Phase 3 complete | `a1f7c2ac…` |
| Workspace hygiene tip | `c5285db…` |
| Phase 4A requirements | `PHASE_4A_PROFESSIONAL_REQUIREMENTS.md` — **owner accepted** |
| Phase 4B firefighter tools | `PHASE_4B_FIREFIGHTER_IMPLEMENTATION.md` — **owner accepted** |
| Phase 4B.1 rotation + UX | `PHASE_4B1_ROTATION_UX.md` — **owner accepted** |
| Checkpoint #9 | `40dca67f8ccb2c3bdf685ef78a260bbc2969b108` — Firefighter professional tools |
| Phase 4C nurse tools | `PHASE_4C_NURSE_IMPLEMENTATION.md` — **owner accepted** |
| Phase 4C.1 UX polish | `PHASE_4C1_NURSE_UX.md` — **owner accepted** |
| Checkpoint #10 | `0ddbd1b1cd601402a5569fa023de8721084e5f88` — Nurse professional tools |
| Phase 4D FIFO tools | `PHASE_4D_FIFO_IMPLEMENTATION.md` — **owner accepted** |
| Checkpoint #11 | FIFO professional tools commit/push — **COMPLETE** when local HEAD = remote HEAD |

---

## Quality gates (Checkpoint #11 / Phase 4D evidence)

| Gate | Result |
|---|---|
| Full repo unit tests | **353 passed** |
| Shift Work unit tests | **232 passed** |
| `tsc --noEmit` | Pass |
| ESLint | Pass (pre-existing unrelated warnings) |
| i18n validate | Pass with pre-existing locale warnings |
| Production build | Pass (FIFO routes present) |
| `e2e/shift-work-4d.spec.ts` + `4c` + `4b` (chromium) | **21 passed** |
| `e2e/shift-work-3e3.spec.ts` + `3f1` (chromium) | **52 passed** |
| 23 pages privacy / noindex / sitemap-excluded | Confirmed |

---

## Phase 4E readiness (not started)

**Mandatory remediations before independent Codex audit:**

1. Correct misleading disabled Advanced start/duration values for active custom drafts (shared across professional tools).  
2. Add a dedicated overnight carry-in regression test for the first FIFO Home roster date.

**Additional UX backlog (4E / later):** compact mobile annual calendar; S/H in year view; separate Site/Home roster-day statistics; remove internal developer terminology from public content; reduce redundant warnings.

Preserve pre-release ARIA grid / arrow-key a11y, ISO datetime validation, privacy, calculation contracts, and discard-prevention requirements.

---

## Open content / methodology questions

1. Exact first indexed release subset timing (still noindex).  
2. Whether additional FAQ schema should be added later (currently plain HTML Q&A).  
3. 2028 year page timing.  

---

## Agent operating reminder

Read STRATEGY, ROADMAP, STATUS, DECISIONS, SEO_AEO_GEO, RESEARCH, Phase 0C contracts, and Phase 4A–4D docs before further implementation.

**Checkpoint #11 is complete when local HEAD equals remote HEAD.** Do **not** start Phase 4E without an explicit owner Phase 4E brief. Indexing remains unchanged.
