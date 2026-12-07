/**
 * Morse metadata entry point.
 *
 * W2 shipped a local noindex helper. W4 delegates to the SEO registry so
 * titles, canonicals, and hreflang stay consistent. Pages remain noindex
 * until the W4.1/W5 public release gate.
 */

export { generateMorsePageMetadata } from '@/lib/morse-code/seo/generate-page-metadata'
