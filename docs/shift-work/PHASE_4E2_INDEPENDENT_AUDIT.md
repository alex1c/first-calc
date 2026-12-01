# Phase 4E.2 — Independent Codex Audit (record)

**Date:** 2026-12-01  
**Working directory audited:** isolated TEMP clone (evidence preserved under `qa-artifacts/phase-4e2-independent-audit/`)  
**Committed HEAD baseline:** `e1f0ab2cb2e3925f476b412b1c507000fbdad38d`  
**Independent audit baseline:** `3235a477878f6e35971f0b34ef37846f90969619`  
**Audited source fingerprint:** `40c3385708a6d3597bb2fb22501aa11f60ddfe322f9d2ab2658dc544187417b2`  
**Phase 4E.1 local changes:** present in the audited working tree (uncommitted on feature branch)

---

## Verdict

**NO-GO for Phase 5.**

Independent Codex audit did **not** approve Phase 4 completion and did **not** authorize Phase 5. Remediation is required in Phase 4E.3 before a targeted recheck.

This document records the audit outcome only. It does **not** self-approve the audit or close Phase 4.

---

## Evidence preserved

Copied from  
`C:\Users\alex1\AppData\Local\Temp\first-calc-4e2-smZOMe\2026-12-01-evidence`  
into  
`qa-artifacts/phase-4e2-independent-audit/`  
before TEMP cleanup (JSON results, browser logs, screenshots, including `nurse-override-lost.png`, `fifo-override-lost.png`, `keyboard-pagedown.png`, `firefighter-override-matrix.png`, `discard-dialog-focus.png`, `privacy-share.json`, `source-state.json`).

---

## Findings summary

| ID | Severity | Title | Reproduction (audit) |
|---|---|---|---|
| F1 | **P1** | Editor Apply silently discards overrides | Nurse/FIFO: cancel Jan 1 assignment → Edit schedule → Apply unchanged → override restored; hours 180→192 (nurse), 192→204 (FIFO); no confirmation |
| F2 | **P2** | PageDown double navigation / lost focus | Focus 2027-01-07 → PageDown once → lands on March; focus on `BODY`; zero `tabindex=0` day cells |
| F3 | **P2** | Confirmation dialog focus lifecycle | `alertdialog` + `aria-modal=true` without moving/containing focus; Tab escapes dialog |
| F4 | **P2** | Firefighter crew matrix ambiguity | Cancel Crew A on 2027-12-03 → calendar fully-free while matrix still shows Start |
| F5 | **P3** | ISO timezone offset validation | `isTrustworthyIso8601Date` accepted impossible offsets such as `+99:99` / `+00:60` |

---

## What the audit also confirmed (non-exhaustive)

- Privacy isolation and public-only Share on Shift Work routes (no Metrika/Ads on privacy surface; markers not transmitted).  
- Tracked routes still load analytics when leaving privacy isolation (expected).  
- Responsive widths 320/390/768/1440 without horizontal overflow on sampled calendars.  
- Calculation spot-checks for profession templates largely matched independent expectations (FIFO overnight Home boundary needed stronger exact assertions — strengthened in 4E.3).

---

## Required follow-up

Phase **4E.3** must remediate F1–F5 with fail-before/pass-after evidence and recommend a **targeted Codex recheck**. Do not mark Phase 4 complete. Do not start Phase 5.
