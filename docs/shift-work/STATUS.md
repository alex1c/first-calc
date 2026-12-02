# Shift Work Tools — Live Status

**Last updated:** 2026-12-02 (strategic freemium update — ready for owner review; not committed)  
**Update rule:** Agents must refresh this file after each implementation or governance phase before handoff.

---

## Current program state

| Field | Value |
|---|---|
| **Phase** | **GIT CHECKPOINT #22** — freemium strategy and Phase 7 architecture accepted; Phase 7B next |
| **Next** | Phase 7B privacy-aware Metrika (disabled by default). Shift Work ads stay **off** until the Yandex support reply verifies capabilities. |
| **Branch** | `feature/shift-work-tools` |
| **Worktree** | `D:\petProject\first-calc-shift-work` |
| **HEAD** | `b4b90a8fd8b416deea31affd71ad1846a46a907f` (Checkpoint #21; local = origin). Strategy and Phase 7 docs are **uncommitted**. |
| **Direction** | Product First → Market First → SaaS Later (`docs/FREEMIUM_STRATEGY.md`, D-20261202-01) |
| **Phase 7 ads** | Interactive tools are **not** permanently excluded. Safe Autoplacement is a **hypothesis** pending Yandex (D-20261202-02). No cross-origin migration. |
| **Privacy root** | All Shift Work routes under `(privacy)` until a verified ad configuration is approved |
| **Indexability** | All EN + pt-BR + de Shift Work pages **noindex**; sitemap excludes Shift Work |

**Phase 6 closed inventory:** EN **24** + pt-BR **17** + de **18** = **59** combinations.

**National recommendations preserved:** BR 12×36 **DEFER** (Phase 9); BR 6×1 **DEFER** (Phase 9); BR 5×2 national pack **REJECT**; DE Kontischicht **DEFER**.

**Phase 6 verification note:** full unit suite was **not** entirely green (NY perf smoke failed under full-suite load, passed in isolation); threshold not weakened.

**Planning docs (uncommitted):**  
[`../FREEMIUM_STRATEGY.md`](../FREEMIUM_STRATEGY.md)  
[`PHASE_7A1_MONETIZATION_DECISION.md`](./PHASE_7A1_MONETIZATION_DECISION.md)  
[`PHASE_7A_MONETIZATION_ARCHITECTURE.md`](./PHASE_7A_MONETIZATION_ARCHITECTURE.md)  
[`PHASE_7A_PRIVACY_THREAT_MODEL.md`](./PHASE_7A_PRIVACY_THREAT_MODEL.md)  
[`PHASE_7A_ANALYTICS_EVENT_CONTRACT.md`](./PHASE_7A_ANALYTICS_EVENT_CONTRACT.md)

---

## Agent operating reminder

No production code, auth, billing, cloud storage, ad activation, commit, or push in this update. SaaS is post-release. Preserve free functionality and noindex.
