# Morse Code Tools — Live Status

**Last updated:** 2026-12-06 (W3 audio generator, UX, and Share complete)  
**Update rule:** Refresh this file after each implementation or governance phase before handoff.

---

## Current program state

| Field | Value |
|---|---|
| **Phase** | **PHASE W3 COMPLETE — READY FOR W4** |
| **Next** | W4 SEO/AEO/GEO, registry, localized content. No public indexing in W3. |
| **Branch** | `feature/morse-code-tools` |
| **Base** | `origin/main` `624b94a0af30b9aa8401fff648090a491cccc20a` |
| **W3 baseline** | `92b598ed912978439b4045ae7bbd1c8f898455c5` |
| **Mobile source SHA** | `c589522441a8b29bf3732a54c750f34899458d3a` (`release/rustore-1.1.0`) |
| **DevTools** | v1.6.0 @ `a17760fd4b48d7e22fdc09b2893ba71dccd3e46a` |
| **Public routes** | EN/RU hub, translator, alphabet, audio generator implemented |
| **Indexing** | Morse pages `noindex,nofollow`; not in sitemap |
| **User-text privacy** | Conversion, playback, WAV export, and Share keep user text in client memory |
| **Ads / Metrika on Morse** | Not mounted; vendor-free `(morse)` root |

---

## W3 delivered

- Reusable Web Audio adapter scheduled on the audio clock with gain ramps
- EN `/morse-code/audio-generator` and RU `/ru/morse-code/audio-generator`
- Text or Morse input, LATIN/RU, 5–50 WPM, 300–1000 Hz, volume, play, stop
- Estimated duration and client-side WAV download
- Shared playback controls on translator and alphabet
- Share uses native share where available and copy-link fallback
- Shared URL is the canonical tool path; message text is never added
- Duration and WAV allocation bounds; 4000-character input cap preserved
- Farnsworth / effective WPM controls remain deferred to W7

---

## Agent operating reminder

Do not merge or deploy W3. Do not publish locale pages before W4.1. Do not modify `morseCodeRuStore`. Do not enable third-party scripts on Morse pages until privacy requirements are verified. Do not claim standards-compliant effective WPM.
