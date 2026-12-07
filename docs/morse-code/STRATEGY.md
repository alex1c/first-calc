# Morse Code Tools — Strategy (Canonical)

**Status:** W7 Koch and Farnsworth deployed and production-verified — 2026-12-07 — Morse core product complete  
**Parent:** [`docs/PROJECT_STRATEGY.md`](../PROJECT_STRATEGY.md)  
**DevTools:** ForestMusic DevTools v1.6.0 @ `a17760fd4b48d7e22fdc09b2893ba71dccd3e46a`  
**Decisions:** [`DECISIONS.md`](./DECISIONS.md)  
**Live status:** [`STATUS.md`](./STATUS.md)

---

## Product positioning

**Morse Code Tools — translate, learn, and play International and Russian Morse in the browser.**

The web product reuses the verified mobile domain engine. SEO/AEO/GEO reveal verified tables and tools; they do not replace the product.

---

## Mission

Ship a privacy-first Morse translator, alphabet, and audio generator on first-calc.com, then trainer/practice, without sending user text to servers, analytics payloads, or URLs.

---

## Permanent principles (Morse application)

| Principle | Morse implication |
|---|---|
| **Product First** | Domain engine before public pages. Tools above the fold. |
| **Privacy First** | User text is client-side only. No network, analytics payload, URL parameter, or server processing of message content. |
| **Verified Calculations** | Catalog and timing come from the pinned mobile engine + ITU-R M.1677-1 / Russian reference notes. Do not invent codes. |
| **International First** | Public release requires W4.1: 10 languages × 4 page types, genuinely localized. |
| **SEO / AEO / GEO** | Unique localized titles, canonical, hreflang only for real pages, SSR, sitemap/IndexNow after the release gate. |
| **Share First** | Share the tool URL (source URL), never encode user message text in query/hash. |
| **Safe Monetization** | Analytics and monetization are platform defaults. Reuse existing Option B Metrika and consent-gated advertising. Exceptions require concrete justification. Webvisor and click maps stay off. User-entered text is never analytics data. |
| **App Ecosystem** | Promote verified store listings only after URLs are confirmed. |
| **Quality Gates** | W4.1 is a mandatory public release gate. Do not publish unvalidated locale pages. |

---

## What this strategy does not authorize

- Publishing English fallback copy as if it were localized.
- Claiming standards-compliant effective WPM outside the ARRL PARIS W7 implementation.
- Reopening simplified gap-multiplier claims for Farnsworth trainers.
- Modifying the mobile repository as part of this web program.
- Merge or production deploy from W1.
