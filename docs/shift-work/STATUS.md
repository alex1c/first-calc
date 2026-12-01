# Shift Work Tools — Live Status

**Last updated:** 2026-12-01 (Checkpoint #21 — Phase 6 complete; Phase 7A next)  
**Update rule:** Agents must refresh this file after each implementation or governance phase before handoff.

---

## Current program state

| Field | Value |
|---|---|
| **Phase** | **GIT CHECKPOINT #21 COMPLETE** — Phase **6 COMPLETE**; Phase **7A** analytics/monetization architecture next |
| **Next** | Phase 7A architecture and planning (no activation). No merge, deploy, or indexing without owner command. |
| **Branch** | `feature/shift-work-tools` |
| **Worktree** | `D:\petProject\first-calc-shift-work` |
| **Checkpoint #20** | `6a4523014f912dd4fb8ef790da624c519e0bfba7` |
| **Checkpoint #21** | *(recorded after push — local must equal origin)* |
| **Owner decision** | Option B — pt-BR + de in Phase 6 (D-20261201-26) |
| **Privacy root** | All Shift Work routes under `(privacy)` |
| **Indexability** | All EN + pt-BR + de Shift Work pages **noindex**; sitemap excludes Shift Work |

**Phase 6 closed inventory**

| Locale | Implemented pages |
|---|---|
| EN | **24** |
| pt-BR | **17** |
| de | **18** |
| **Page×locale combinations** | **59** |

**National pattern recommendations (preserved)**

| Pattern | Recommendation |
|---|---|
| BR 12×36 | **DEFER** — Phase 9 priority candidate |
| BR 6×1 | **DEFER** — Phase 9 priority candidate |
| BR 5×2 national pack | **REJECT** duplicate pack; retain localized international `5-on-2-off` / “escala 5x2” |
| DE Kontischicht | **DEFER** |

**Reports:**  
[`PHASE_6F_LOCALIZATION_QUALITY_GATE.md`](./PHASE_6F_LOCALIZATION_QUALITY_GATE.md)  
[`PHASE_6F_NATIONAL_PATTERN_PROPOSALS.md`](./PHASE_6F_NATIONAL_PATTERN_PROPOSALS.md)

### Verification note (Phase 6F / 6F.1)

Full unit suite was **not** entirely green: NY year performance smoke failed once under full-suite load (~2816 ms vs 2500 ms gate) and **passed in isolation** (~780 ms). Documented as machine-load sensitivity; threshold **not** weakened. Phase 6F unit gate **13** passed; Playwright 6F **8** passed; lint / i18n / build / tsc passed (pre-existing unrelated warnings).

---

## Agent operating reminder

**Checkpoint #21** closes Phase 6. Proceed to Phase **7A** architecture/planning only. Preserve privacy isolation and noindex. Do not activate analytics/ads, merge, deploy, or index without owner command.
