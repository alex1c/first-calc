/**
 * Emit Phase 8 release inventory from the SEO registry (no index flips).
 */
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)

// Use compiled-free path via tsx-less JSON-like introspection through vitest-free
// dynamic import of the project's TS via next's transpile is heavy; prefer
// spawning vitest print. Fallback: read matrix modules through tsx register.
async function main () {
	const { register } = await import('node:module')
	const { pathToFileURL } = await import('node:url')
	register('tsx/esm', pathToFileURL('./'))

	const seo = await import('../lib/shift-work/seo/index.ts')
	const pt = await import('../lib/shift-work/i18n/pt-br-page-matrix.ts')
	const de = await import('../lib/shift-work/i18n/de-page-matrix.ts')
	const routes = await import('../lib/shift-work/i18n/routes.ts')

	const en = seo.listShiftWorkPagesByReleaseStatus('implemented')
	const ptIds = pt.PT_BR_PHASE_6D_PAGE_IDS || pt.default?.PT_BR_PHASE_6D_PAGE_IDS
	const deIds = de.DE_PHASE_6E_PAGE_IDS || de.default?.DE_PHASE_6E_PAGE_IDS

	console.log(JSON.stringify({
		enCount: en.length,
		ptCount: ptIds?.length,
		deCount: deIds?.length,
		total: en.length + (ptIds?.length || 0) + (deIds?.length || 0),
		en: en.map((p) => ({
			id: p.id,
			route: p.route,
			path: routes.resolveShiftWorkLocalePath(p, 'en'),
			kind: p.kind,
			indexable: seo.isShiftWorkIndexable(p),
			sitemap: seo.isShiftWorkSitemapEligible(p),
			releaseStatus: p.releaseStatus,
			availableLocales: p.availableLocales,
		})),
		pt: (ptIds || []).map((id) => {
			const p = seo.requireShiftWorkSeoPage(id)
			return {
				id,
				path: routes.resolveShiftWorkLocalePath(p, 'pt-BR'),
			}
		}),
		de: (deIds || []).map((id) => {
			const p = seo.requireShiftWorkSeoPage(id)
			return {
				id,
				path: routes.resolveShiftWorkLocalePath(p, 'de'),
			}
		}),
		candidates: seo.listShiftWorkPagesByReleaseStatus('candidate').map((p) => ({
			id: p.id,
			route: p.route,
		})),
	}, null, 2))
}

main().catch((error) => {
	console.error(error)
	process.exit(1)
})
