# Phase 8D.2 — Controlled Production Deployment

**Date:** 2026-12-03  
**Approved candidate SHA:** `5053c782d55fc1c20d01f294af28bbe02d80d21b`  
**Approved CI:** https://github.com/alex1c/first-calc/actions/runs/46928757784 (`success`)  
**Successful deploy run:** https://github.com/alex1c/first-calc/actions/runs/47066787950 (`success`)

---

## Current verdict

# PHASE 8D.2 COMPLETE — PRODUCTION VERIFIED — READY FOR INDEXING APPROVAL

Scenario B posture remains in force: **59** page-locale combinations live under **noindex**, excluded from sitemap, Shift Work analytics/advertising **disabled**. Indexing and vendor activation are **not** approved by this phase.

---

## Attempt history

| Attempt | Run | Result | Cause |
|---|---|---|---|
| 1 | [46924022295](https://github.com/alex1c/first-calc/actions/runs/46924022295) | failure | SSH `Permission denied (publickey)` |
| 2 | [46925940152](https://github.com/alex1c/first-calc/actions/runs/46925940152) | failure | `git clone` into non-empty dir without `.git` |
| 3 | [47065380544](https://github.com/alex1c/first-calc/actions/runs/47065380544) | failure | Docker build: parallel pages `app/[locale]` leftover + `app/(tracked)/[locale]` |
| 4 (final) | [47066787950](https://github.com/alex1c/first-calc/actions/runs/47066787950) | **success** | Owner quarantined untracked route trees; clean work tree; exact SHA deploy |

---

## Deploy verification (attempt 4)

From Actions deploy log for run `47066787950`:

| Check | Result |
|---|---|
| Deploy candidate SHA | `5053c782d55fc1c20d01f294af28bbe02d80d21b` |
| Detached HEAD on server | `5053c78` — matches approved SHA |
| Previous image preserved | `first-calc:rollback` ← `sha256:4b331dbc6b973dc80eb9f96d1db308f3b6872e832a2163c8502f488b46b74426` |
| Owner pre-deploy backup image | `first-calc:pre-shift-work-backup` (preserved before this release) |
| New image manifest | `sha256:e983295caa50daf90a1306ad9d29b2150898f62245153b95c9b682ab8f150da6` |
| Container health | `first-calc` **healthy** / `running` |
| Port binding | `127.0.0.1:3003->3000/tcp` (localhost-only) |
| Image prune | skipped (`SKIP_IMAGE_PRUNE=1`) to retain rollback artifacts |

Owner pre-flight (before attempt 4): `/var/www/first-calc` is a valid git repo; porcelain empty; `git clean -ndx` empty; eight legacy untracked objects moved to external backup.

---

## Production smoke (HTTPS)

Evidence: [`evidence/phase-8d2/production-smoke.json`](./evidence/phase-8d2/production-smoke.json) · path inventory [`evidence/phase-8d2/paths-59.json`](./evidence/phase-8d2/paths-59.json)

| Check | Result |
|---|---|
| Shift Work page-locale combinations | **59/59** HTTP 200 |
| Locale split | EN 24 + pt-BR 17 + de 18 |
| `robots` meta | `noindex, nofollow` on all 59 |
| `first-calc-tracking` | `disabled` on all 59 |
| `data-privacy-surface` | `shift-work` on all 59 |
| Active vendor script src / inline loaders | **none** on Shift Work pages (consent copy may mention Metrika by name) |
| Sitemap Shift Work URLs | **0** |
| `/robots.txt` | `Allow: /`; Disallow `/admin`, `/api/`; Sitemap pointed at production |
| Homepage | HTTP 200 |
| Calculator samples (`/calculators`, percentage, `/ru/calculators`) | HTTP 200 |
| Google / Yandex site verification meta | present on homepage and Shift Work hub |
| `/privacy` | HTTP 200 |

---

## Scenario B posture (confirmed live)

- **noindex** on all implemented Shift Work combinations  
- Shift Work **excluded** from XML sitemap  
- Shift Work analytics **disabled**  
- Shift Work advertising **disabled**  
- No indexing activation  
- No IndexNow  
- No vendor activation  

---

## Future hardening (backlog — not in this release)

Recorded for later owner-approved ops work: deploy via clean tracked-only build context (`git archive` / rsync of tracked files) so leftover untracked server files cannot enter `docker build` again. See [`BACKLOG.md`](./BACKLOG.md) item **OPS-BUILD-CONTEXT-01**.

---

## STOP

Phase 8D.2 deployment and production verification are complete.  
**No indexing.** **No vendor activation.** Await explicit owner indexing approval.
