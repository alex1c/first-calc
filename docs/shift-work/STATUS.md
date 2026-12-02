# Shift Work Tools — Live Status

**Last updated:** 2026-12-02 (Checkpoint #25 — Phase 7C.1 accepted and committed; Phase 7E audit readiness next)  
**Update rule:** Agents must refresh this file after each implementation or governance phase before handoff.

---

## Current program state

| Field | Value |
|---|---|
| **Phase** | **GIT CHECKPOINT #25 COMPLETE** — Phase 7C.1 accepted; Phase 7E audit readiness next |
| **Next** | Phase 7E consolidated audit package (no new functionality; no activation) |
| **Branch** | `feature/shift-work-tools` |
| **Worktree** | `D:\petProject\first-calc-shift-work` |
| **Checkpoint #25** | Recorded after push — local HEAD must equal `origin/feature/shift-work-tools` |
| **Direction** | Product First → Market First → SaaS Later (D-20261202-01) |
| **App promotion** | Infrastructure preserved. RuStore verified but disabled on EN / pt-BR / de. Google Play disabled (404) |
| **PWA / TWA** | Phase 9 research direction (D-20261202-07). Not implemented |
| **Shift Work analytics** | **Disabled** (`SHIFT_WORK_ANALYTICS_ENABLED = false`) |
| **Shift Work advertising** | **Disabled** (`SHIFT_WORK_ADVERTISING_ENABLED = false`) |
| **Privacy root** | `(privacy)`; no Metrika / ads scripts |
| **Indexability** | noindex; sitemap excludes Shift Work; 59 combinations unchanged |

**Preserved limitations:** Yandex support pending; Autoplacement-on-tools = hypothesis; account-level Metrika goals/forms unresolved; same-origin localStorage residual risk; automated vendor tests use mocks / absence checks; no CMP.

**Report:** [`PHASE_7C1_ADVERTISING_READINESS.md`](./PHASE_7C1_ADVERTISING_READINESS.md)

---

## Agent operating reminder

Do not enable Shift Work Metrika or advertising without owner GO. No CMP, SaaS, PWA/TWA, merge, deploy, or indexing without owner command.
