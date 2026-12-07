# Shift Work Tools — Live Status

**Last updated:** 2026-12-07 (Post-W5 SEO remediation deployed and production-verified)  
**Update rule:** Agents must refresh this file after each implementation or governance phase before handoff.

---

## Current program state

| Field | Value |
|---|---|
| **Phase** | **PHASE 9A COMPLETE — SITEWIDE MINIMAL ANALYTICS PRODUCTION VERIFIED** |
| **Next** | Owner-gated Phase 9 items only (markets / vacation / pay / crawlers / ads). No new analytics projects without a new brief. |
| **Production SHA (live)** | `3f67285800f47d223d6c5703145fc905a53d4337` |
| **Option B activation SHA** | `ac6e04b38ee64131bddb3a700c8da9842bed90e7` (deploy `47338172194`) |
| **Closeout deploy run** | `47346863528` |
| **Option B runtime** | **ON** (`NEXT_PUBLIC_SITEWIDE_MINIMAL_ANALYTICS=1` baked at image build) |
| **Counter** | `48325316` — sitewide minimal profile |
| **Indexable scope** | EN 24 + pt-BR 17 + de 18 = **59** (candidates excluded) |
| **Sitemap / IndexNow** | Unchanged by 9A.2 |
| **Scenario B ads** | Advertising **off** on Shift Work (`SHIFT_WORK_ADVERTISING_ENABLED=false`) |
| **Training crawlers** | Unchanged |

**Evidence / reports:**  
- [`PHASE_9A1_SITEWIDE_MINIMAL_ANALYTICS.md`](./PHASE_9A1_SITEWIDE_MINIMAL_ANALYTICS.md)  
- [`PHASE_9A2_SITEWIDE_MINIMAL_ANALYTICS_ACTIVATION.md`](./PHASE_9A2_SITEWIDE_MINIMAL_ANALYTICS_ACTIVATION.md)

### Post-W5 SEO remediation (production verified)

- Deployed SHA: `204bbb53d6857fc6a7026255cd2b41dba190951d`
- CI: `47850977186` success
- Deploy: `47853409890` success
- Previous production HEAD: `7e231a07d85aaafb624f2a242a3b892d794f8073`
- Rollback image: `sha256:722aeaf6a5ba352455c5a88740212e391c6b1ba56df57b7b8c3552bee4776303` as `first-calc:rollback`
- Shift Work schema names/descriptions/`inLanguage` localized; methodology sources published
- All 59 Shift Work sitemap variants remain 200 and indexable
- Shift Work advertising remains off

---

## Agent operating reminder

Do not claim Restricted mode establishes legal compliance. Do not enable Shift Work advertising without owner GO. Do not start additional analytics phases without a new owner brief.
