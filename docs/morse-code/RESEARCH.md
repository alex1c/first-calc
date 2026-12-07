# Morse Code Tools — Research

**Status:** W0/W1 — no deposited keyword-volume package  
**Rule:** Do not invent search volumes, KD, or traffic claims.

---

## Sources used in W1

| Source | Use |
|---|---|
| ITU-R M.1677-1 | International Latin letters, digits, punctuation subset |
| Mobile `docs/morse-reference.md` @ `c589522…` | Russian 33-letter table; Ё / Ъ / Ь decisions; timing notes |
| Mobile domain tests @ same SHA | Round-trip, catalog, timing regressions |

---

## Distinctions

- **Finding:** Cross-alphabet pattern collisions exist (e.g. `.-` → А/A; `-..-` → Ь/X). Decode needs an explicit primary alphabet.
- **Finding:** PARIS unit timing is implemented. W7 Farnsworth trainers use ARRL PARIS effective-WPM redistribution; the simplified gap multiplier remains legacy-only.
- **Hypothesis:** Translator + alphabet + audio is the first organic cluster (unquantified).
- **Not in scope:** Invented competitor rankings or keyword quotas.

W8 may expand the SEO cluster only after demand evidence is deposited.
