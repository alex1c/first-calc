# Shift Work Tools — Live Status

**Last updated:** 2026-12-04 (Phase 9A.1 Option B implemented — production analytics activation still OFF)  
**Update rule:** Agents must refresh this file after each implementation or governance phase before handoff.

---

## Current program state

| Field | Value |
|---|---|
| **Phase** | **PHASE 9A.1 COMPLETE (implementation) — READY FOR OWNER PRODUCTION ACTIVATION DECISION** |
| **Next** | Owner legal review + Metrika dashboard checklist + optional `NEXT_PUBLIC_SITEWIDE_MINIMAL_ANALYTICS=1` deploy |
| **Production SHA (live)** | `9edd2eaf888764ccbb1cf8b12840c7ba1d763141` (pre–9A.1) until 9A.1 is deployed |
| **Option B runtime** | **OFF** (prior opt-in fallback; SW Metrika off) |
| **Indexable scope** | EN 24 + pt-BR 17 + de 18 = **59** (candidates excluded) |
| **Sitemap / IndexNow** | 59 SW URLs; IndexNow 202 recorded |
| **Scenario B ads** | Advertising **off** on Shift Work (`SHIFT_WORK_ADVERTISING_ENABLED=false`) |
| **Training crawlers** | Unchanged |

**Evidence / spec:** [`PHASE_9A1_SITEWIDE_MINIMAL_ANALYTICS.md`](./PHASE_9A1_SITEWIDE_MINIMAL_ANALYTICS.md)

---

## Agent operating reminder

Do not enable Option B in production without an explicit owner release gate. Do not claim pages are indexed from IndexNow alone. Do not enable Shift Work advertising.
