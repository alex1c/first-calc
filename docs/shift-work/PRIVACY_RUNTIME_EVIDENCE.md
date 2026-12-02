# Shift Work — runtime privacy evidence (Phase 2A)

Date: 2026-11-27  
Branch: `feature/shift-work-tools`  
Server: production standalone (`npm run start:standalone:test`) on `http://localhost:3000`

Concise evidence retained for version control. Generated screenshots and temporary QA folders are not committed.

## Method

1. Playwright Chromium request interception (`e2e/shift-work.spec.ts`).
2. Cursor IDE browser CDP `Runtime.evaluate` on live documents.
3. Synthetic markers (test-only injection): `PRIVACY_MARKER_SHIFT_LABEL_ALPHA`, `PRIVACY_MARKER_NOTE_BETA`, `PRIVACY_MARKER_TZ_PROBE`.

## Results

### Direct calendar load (`/shift-work/calendar`)

- `html[data-privacy-surface="shift-work"]` present
- `meta[name="first-calc-tracking"]=disabled`
- `window.ym` absent
- No Metrika / Ads / Webvisor script `src` tags or network resources

### Navigation from tracked home into calendar

- Home loads Metrika + Ads as intended
- Hard document navigation into `/shift-work/calendar` yields a fresh privacy document (`hasYm=false`, tracking resources empty)
- Injected synthetic markers did not appear in third-party URLs, title leak checks, or referrers

### Navigation back to tracked pages

- Privacy attribute absent on `/calculators`
- Existing analytics e2e continues to pass on tracked App Router pages

### Configuration / Share

- Preset, month/year, Today: no Metrika/Ads requests on the privacy document
- Public Share / tool link copies the tool URL only (no schedule configuration)

## Gate decision

Privacy isolation passed. `SHIFT_WORK_REAL_DATA_ENABLED = true` after this evidence.  
Synthetic markers remain test-only and must never be rendered by product UI.
