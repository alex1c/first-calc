# Shift Work Tools — Live Status

**Last updated:** 2026-12-01 (Checkpoint #20 — Phase 6E committed; Phase 6F in progress)  
**Update rule:** Agents must refresh this file after each implementation or governance phase before handoff.

---

## Current program state

| Field | Value |
|---|---|
| **Phase** | **GIT CHECKPOINT #20 COMPLETE** — Phase **6F** in progress (international localization quality gate) |
| **Next** | Finish Phase 6F; owner review before any 6F commit. No merge, deploy, or indexing without owner command. |
| **Branch** | `feature/shift-work-tools` |
| **Worktree** | `D:\petProject\first-calc-shift-work` |
| **Checkpoint #19** | `a23e7e4e39cb51aee9351312a1feb3c65f6a672f` |
| **Checkpoint #20** | *(recorded after push)* — Phase 6E German localization |
| **Owner decision** | Option B — pt-BR + de in Phase 6 (D-20261201-26) |
| **Privacy root** | All Shift Work routes under `(privacy)` |
| **Indexability** | All EN + pt-BR + de Shift Work pages **noindex**; sitemap excludes Shift Work |

**Reports:**  
[`PHASE_6E_DE_LOCALIZATION.md`](./PHASE_6E_DE_LOCALIZATION.md)  
[`PHASE_6D_PT_BR_LOCALIZATION.md`](./PHASE_6D_PT_BR_LOCALIZATION.md)  
[`PHASE_6C_EN_AU_LOCALIZATION.md`](./PHASE_6C_EN_AU_LOCALIZATION.md)  
[`PHASE_6B_LOCALIZATION_ARCHITECTURE.md`](./PHASE_6B_LOCALIZATION_ARCHITECTURE.md)  
[`PHASE_6A_LOCALIZATION_PLAN.md`](./PHASE_6A_LOCALIZATION_PLAN.md)

### Verification (Phase 6E — accepted at Checkpoint #20)

| Check | Result |
|---|---|
| Unit | **457** passed |
| Lint / i18n:validate / build / tsc | pass (build then tsc sequential) |
| Playwright 6E / 6D / 6C | **7** / **7** / **4** passed |

---

## Phase 6E delivered (Checkpoint #20)

- **18** de pages with justified localized slugs under `/de/`  
- Complete de UI/SEO dictionaries + navigation/footer chrome  
- Reciprocal EN↔pt-BR↔de hreflang where equivalents exist  
- `Europe/Berlin` public examples; Monday week-start default for new prefs  
- Kontischicht blocked; BR 12×36 / 6×1 / BR 5×2 pack remain blocked for 6F  
- Privacy isolation + noindex preserved  
- EN 24 + pt-BR 17 + de 18 = **59** page×locale combinations  

---

## Agent operating reminder

**Checkpoint #20** records accepted Phase 6E. Proceed to Phase **6F** per owner brief. Preserve privacy isolation and noindex. Do not commit Phase 6F before owner acceptance.
