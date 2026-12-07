# Morse trainer and practice provenance (Phase W6)

**Source repository:** `alex1c/morseCodeRuStore` (not modified by this port)  
**Immutable source SHA:** `c589522441a8b29bf3732a54c750f34899458d3a`  
**Same pin as W1 domain engine**

## Reused modules

| First Calc path | Source path | Role |
|---|---|---|
| `lib/morse-code/learning/` | `src/domain/learning/` | Courses, lesson sessions, scoring |
| `lib/morse-code/practice/` | `src/domain/practice-content/` | Groups, digits, words, phrases, alignment |
| `lib/morse-code/receive/` | `src/features/receive/` | Question generation, session state, results |

## First Calc deltas

- Import paths point at the W1 domain engine already in this repository.
- Adaptive/Koch modules are not ported. Weak/adaptive pool presets fall back to known symbols.
- Progress uses browser `localStorage` instead of mobile native storage.
- Web UI, Web Audio playback, Share, analytics, and SEO are First Calc code.

## Privacy

User answers and learning progress stay in the browser. They are not sent to analytics payloads, URLs, or server handlers.
