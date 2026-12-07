# Morse Koch and Farnsworth provenance (Phase W7)

**Primary pin (W1/W6 domain):** `alex1c/morseCodeRuStore` @ `c589522441a8b29bf3732a54c750f34899458d3a`  
**Koch + ARRL PARIS Farnsworth modules:** same repository @ `af979f6696ee0bd167408638e3440f86cf8cc1db`  
(`feature/google-play-adaptation`, descendant of the immutable pin; mobile repo not modified)

## Why two SHAs

The W1 pin shipped International timing with a **simplified** Farnsworth gap multiplier (`characterWpm / effectiveWpm`) and did **not** yet include Koch screens. A later verified mobile revision on the same lineage added:

- Koch character orders, 90% promotion, and per-alphabet progress
- ARRL PARIS effective-WPM redistribution (31 character units / 19 spacing units)

W7 reuses those verified components and cites both SHAs. The simplified multiplier remains available as a legacy helper and is **not** used for Farnsworth trainer claims.

## Reused modules

| First Calc path | Source path | Source SHA | Role |
|---|---|---|---|
| `lib/morse-code/koch/` | `src/domain/koch/` | `af979f66…` | Order, pool, promotion |
| `lib/morse-code/domain/timing.ts` PARIS helpers | `src/domain/morse/timing.ts` | `af979f66…` | Correct Farnsworth timing |
| Receive session / scoring | `src/features/receive/` | `c5895224…` (W6 port) | Recognition exercises |
| Web Audio / UI / SEO | First Calc | n/a | Browser surface |

## First Calc deltas

- Progress uses browser `localStorage` (`first-calc:morse-code:progress:v1`).
- New routes stay `implemented` / noindex until a later release approval.
- Adaptive learning, accounts, cloud sync, and subscriptions stay out of scope.
- Receive question generation keeps shared `DIGIT` / `PUNCTUATION` ids when a
  custom Koch pool includes them (mobile still filters those families out).
- Russian Koch order appends `ru-ya` (Я), which the mobile order omitted.
