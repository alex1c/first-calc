# Shift Work Tools — Live Status

**Last updated:** 2026-12-01 (Git Checkpoint #10 — Nurse tools accepted)  
**Update rule:** Agents must refresh this file after each implementation or governance phase before handoff.

---

## Current program state

| Field | Value |
|---|---|
| **Phase** | **Checkpoint #10 COMPLETE** — Phase 4C / 4C.1 owner-accepted |
| **Next** | **Phase 4D** (FIFO tools) — **ready, not started**; requires owner brief |
| **Branch** | `feature/shift-work-tools` |
| **Worktree** | `D:\petProject\first-calc-shift-work` |
| **Checkpoint #9** | `40dca67f8ccb2c3bdf685ef78a260bbc2969b108` |
| **Checkpoint #10** | `0ddbd1b1cd601402a5569fa023de8721084e5f88` |
| **Privacy root** | All Shift Work routes under `(privacy)` |
| **Indexability** | All **21** pages noindex; sitemap excludes Shift Work until release-approved |

**Specs:**  
[`PHASE_4A_PROFESSIONAL_REQUIREMENTS.md`](./PHASE_4A_PROFESSIONAL_REQUIREMENTS.md)  
[`PHASE_4B_FIREFIGHTER_IMPLEMENTATION.md`](./PHASE_4B_FIREFIGHTER_IMPLEMENTATION.md)  
[`PHASE_4B1_ROTATION_UX.md`](./PHASE_4B1_ROTATION_UX.md)  
[`PHASE_4C_NURSE_IMPLEMENTATION.md`](./PHASE_4C_NURSE_IMPLEMENTATION.md)  
[`PHASE_4C1_NURSE_UX.md`](./PHASE_4C1_NURSE_UX.md)

---

## Implemented Shift Work pages (EN) — 21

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

FIFO profession routes — **not implemented**.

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

---

## Quality gates (Checkpoint #10 evidence)

| Gate | Result |
|---|---|
| Full repo unit tests | **335 passed** |
| Shift Work unit tests | **214 passed** |
| `tsc --noEmit` | Pass |
| ESLint | Pass (pre-existing unrelated warnings) |
| i18n validate | Pass with pre-existing locale warnings |
| Production build | Pass (nurse routes present) |
| `e2e/shift-work-4c.spec.ts` + `4b` | **13 passed** |
| 21 pages privacy / noindex / sitemap-excluded | Confirmed |

---

## Open content / methodology questions

1. Exact first indexed release subset timing (still noindex).  
2. Whether additional FAQ schema should be added later (currently plain HTML Q&A).  
3. 2028 year page timing.  
4. Remaining 4A owner decisions for FIFO (O-3–O-4). Nurse O-5 closed as template drafts (accepted).

---

## Agent operating reminder

Read STRATEGY, ROADMAP, STATUS, DECISIONS, SEO_AEO_GEO, RESEARCH, Phase 0C contracts, and Phase 4A–4C.1 docs before further implementation.

**Checkpoint #10 is complete.** Do **not** start Phase 4D without an explicit owner Phase 4D brief. Indexing remains unchanged. Phase 4E independent profession quality gate remains required before profession release. Pre-release ARIA grid / arrow-key a11y and ISO datetime validation debt remain open (BACKLOG). Shared D/E/N visual reuse, mobile UX backlog, and Phase 5 discard-prevention requirements remain open.
