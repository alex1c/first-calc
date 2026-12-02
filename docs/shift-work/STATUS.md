# Shift Work Tools — Live Status

**Last updated:** 2026-12-02 (Git Checkpoint #28 — final release candidate)  
**Update rule:** Agents must refresh this file after each implementation or governance phase before handoff.

---

## Current program state

| Field | Value |
|---|---|
| **Phase** | **GIT CHECKPOINT #28 COMPLETE — FINAL RC READY FOR CONTROLLED RELEASE** |
| **Next** | Owner: merge → main → wait CI → controlled SHA deploy → Scenario B go-live / indexing (each separate) |
| **Branch** | `feature/shift-work-tools` |
| **Worktree** | `D:\petProject\first-calc-shift-work` |
| **Checkpoint #26 tip** | `9e1410d1db3b64d21aac53ce67a9e3b95c70e7f9` |
| **Checkpoint #27 (prior RC)** | `bece09f7acfa2f61d05ac888af13b2bfd6fe7bac` |
| **Tip before 8C.1** | `8924d454da5c69c57c8685a1ff16198bdf410021` |
| **Checkpoint #28 (final immutable RC)** | `ce74a4f564678b45d84e34fa8700da994f136773` |
| **Direction** | Product First → Market First → SaaS Later (D-20261202-01) |
| **Consent** | Global prior opt-in (D-20261202-11); 7E.3 gate passed |
| **Privacy disclosures** | EN + de + pt-BR behavioural mirrors; other site locales EN fallback |
| **Shift Work analytics** | **Disabled** |
| **Shift Work advertising** | **Disabled** |
| **Tracked vendors** | Consent-gated |
| **Indexability** | noindex; sitemap excludes Shift Work; **59** combinations `implemented` only |
| **PWA / TWA** | Phase 9 research only (D-20261202-07) |
| **Deploy** | Manual SHA-pinned `workflow_dispatch` only; merge does not deploy |

**Independent Phase 8C audit (historical):** [`PHASE_8C_INDEPENDENT_AUDIT.md`](./PHASE_8C_INDEPENDENT_AUDIT.md) — **NO-GO for production deployment** preserved.  
**Remediation:** [`PHASE_8C1_RELEASE_REMEDIATION.md`](./PHASE_8C1_RELEASE_REMEDIATION.md) — accepted; controlled SHA deploy, rollback, DE/pt-BR Home crumbs.  
**Reports:** [`PHASE_8_RELEASE_READINESS.md`](./PHASE_8_RELEASE_READINESS.md) · [`PHASE_8_RELEASE_CHECKLIST.md`](./PHASE_8_RELEASE_CHECKLIST.md) · [`PHASE_7E3_CONSENT_QUALITY_GATE.md`](./PHASE_7E3_CONSENT_QUALITY_GATE.md)

**Scenario B product:** no identified blocking product defects. Production update requires explicit full-SHA deploy after merge CI green.

---

## Agent operating reminder

Do not enable Shift Work Metrika or advertising. No SaaS, PWA/TWA, merge, deploy, or indexing without owner command. Consent does not eliminate same-origin localStorage exposure after optional tracked vendors are granted.
