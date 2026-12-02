# Shift Work Tools — Live Status

**Last updated:** 2026-12-02 (Checkpoint #23 — Phase 7B accepted and committed)  
**Update rule:** Agents must refresh this file after each implementation or governance phase before handoff.

---

## Current program state

| Field | Value |
|---|---|
| **Phase** | **GIT CHECKPOINT #23 COMPLETE** — Phase 7B accepted; Phase 7D next (7C deferred while Yandex support is pending) |
| **Next** | Phase 7D App Ecosystem Integration. Preserve phase numbering: temporary order **7B → 7D → 7C → 7E**. |
| **Branch** | `feature/shift-work-tools` |
| **Worktree** | `D:\petProject\first-calc-shift-work` |
| **Checkpoint #23** | Recorded after push — local HEAD must equal `origin/feature/shift-work-tools` |
| **Direction** | Product First → Market First → SaaS Later (D-20261202-01) |
| **Phase 7 ads** | Interactive-tool monetization remains a strategic objective (D-20261202-02). Not activated. Autoplacement on tools is still an unverified hypothesis. |
| **Shift Work analytics** | Implemented and **disabled** (`SHIFT_WORK_ANALYTICS_ENABLED = false`) |
| **Restricted Metrika** | Profile prepared; **not activated** |
| **Privacy root** | All Shift Work routes under `(privacy)`; no Metrika script mounted |
| **Indexability** | noindex; sitemap excludes Shift Work. 59 page-locale combinations unchanged |

**Preserved Phase 7B limitations:** automated vendor tests use mocks; account-level automatic goals and form collection remain unresolved; same-origin localStorage exposure remains open; Yandex advertising support response pending.

**Report:** [`PHASE_7B_PRIVACY_AWARE_METRIKA.md`](./PHASE_7B_PRIVACY_AWARE_METRIKA.md)

---

## Agent operating reminder

Do not enable Shift Work Metrika or advertising. Restricted Metrika flags are not complete isolation from same-origin JavaScript. No SaaS, cross-origin migration, merge, deploy, or indexing without owner command.
