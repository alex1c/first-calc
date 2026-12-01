# Phase 5B — pdf-lib / fontkit feasibility spike

**Date:** 2026-12-01  
**Decision:** **GO** — proceed with client `pdf-lib` + `@pdf-lib/fontkit` + self-hosted Noto Sans.

## Checklist (Architecture §10.1)

| Criterion | Result |
|---|---|
| Month + year export | Supported via export model + paginated year grids |
| A4 + US Letter | `PaperSize` `a4` / `letter` page boxes |
| Readable monochrome text | Black/gray vector text; no color dependency |
| DE + pt-BR characters | Embedded Noto Sans; Unicode smoke line in PDF |
| Print readability | Dedicated `@media print` layout + Print button |
| Font license | Noto Sans Regular — SIL OFL 1.1 (`public/fonts/NotoSans-OFL.txt`) |
| Dependency licenses | `pdf-lib` MIT; `@pdf-lib/fontkit` MIT |
| Lazy load | Dynamic `import('pdf-lib')` / `import('@pdf-lib/fontkit')` at export time |
| No remote fonts | Font fetched from `/fonts/NotoSans-Regular.ttf` (self-hosted) |
| No server personal data | Generation is client-only |
| Clickable absolute source URL | URI Link annotations registered; counted in tests |
| PDF/UA claim | **Not claimed** |

## Bundle notes

- Dependencies added only after this spike GO.
- Font subsetting enabled (`embedFont(..., { subset: true })`) to limit PDF size.
- Generation stays in-browser; personal schedules are not uploaded.

## Alternatives if spike had failed

Documented for completeness only: browser `print()` → “Save as PDF” alone (rejected by Architecture as insufficient for mandatory direct PDF download).
