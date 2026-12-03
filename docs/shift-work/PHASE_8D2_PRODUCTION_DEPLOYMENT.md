# Phase 8D.2 — Controlled Production Deployment

**Date:** 2026-12-03 (final approved attempt)  
**Approved candidate SHA:** `5053c782d55fc1c20d01f294af28bbe02d80d21b`  
**Approved CI:** https://github.com/alex1c/first-calc/actions/runs/46928757784 (`success`)

---

## Current verdict

# BLOCKED — production unchanged (build failed before container replace)

| Attempt | Run | Result | Cause |
|---|---|---|---|
| 1 | [46924022295](https://github.com/alex1c/first-calc/actions/runs/46924022295) | failure | SSH `Permission denied (publickey)` |
| 2 | [46925940152](https://github.com/alex1c/first-calc/actions/runs/46925940152) | failure | `git clone` into non-empty dir without `.git` |
| 3 (approved SHA) | [47065380544](https://github.com/alex1c/first-calc/actions/runs/47065380544) | failure | Docker `npm run build`: **parallel pages** `app/[locale]/(legacy)/…` **and** `app/(tracked)/[locale]/(legacy)/…` |

SSH, git workspace init, and localhost bind hotfix are in place. Attempt 3 passed verify-deploy + SSH + detached checkout, then failed inside **image build**.

`deploy-production.sh` fails at `compose build --no-cache` **before** `compose down` / replace → prior production container remains serving traffic.

---

## Exact root cause (attempt 3)

Clean git tree for `5053c78…` contains **`app/(tracked)/…` only** — path `app/[locale]` **does not exist** in that commit.

Server work tree still has **leftover untracked** (or otherwise non-cleaned) `app/[locale]/(legacy)/…` from the pre-git production layout. Deploy intentionally does **not** `git clean`. Docker `COPY . .` therefore includes both trees → Next.js:

```text
You cannot have two parallel pages that resolve to the same path.
Please check /(tracked)/[locale]/(legacy)/… and /[locale]/(legacy)/…
```

This is a **server work-tree contamination** issue, not an application defect in the approved SHA (CI build of the clean tree succeeded).

---

## Production baseline after attempt 3

| URL | Status |
|---|---|
| `https://first-calc.com/` | 200 |
| calculator sample | 200 |
| `/shift-work` | **404** (candidate not live) |
| `/robots.txt`, `/sitemap.xml` | 200 |

Smoke matrix for 59 Shift Work combinations / Scenario B on the candidate: **not executed** (release not running on production).

---

## Exact owner action to unblock (no blind agent retry)

On the server under `/var/www/first-calc` (backups already exist):

1. Confirm conflict sources, e.g. untracked/duplicated `app/[locale]` (and any other paths that collide with `app/(tracked)/[locale]`).  
2. **Quarantine** those conflicting trees into the existing backup area — do not delete blindly; do not remove `first-calc:pre-shift-work-backup` / source archives.  
3. Ensure `git status` no longer shows conflicting untracked route trees that Docker would copy.  
4. Re-dispatch **the same** approved SHA only:  
   `5053c782d55fc1c20d01f294af28bbe02d80d21b`

Optional hardening (separate owner-approved code change later): deploy via `git archive` / rsync of tracked files into a clean build context so untracked leftovers cannot enter `docker build`. Not applied in this STOP.

---

## STOP

No further deploy retries until conflicting untracked route trees are quarantined.  
No indexing. No vendor activation.
