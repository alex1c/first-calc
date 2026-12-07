import type { MetadataRoute } from 'next'
import { articles } from '@/data/articles'
import { standards } from '@/data/standards'
import { calculatorRegistry } from '@/lib/registry/loader'
import { getCalculatorBySlug } from '@/lib/calculators/loader'
import { legacyTools } from '@/lib/tools/registry'
import { siteLocales, type Locale, type RoutingLocale } from '@/lib/i18n'
import { isIndexingDisabled, localeUrl } from '@/lib/site-url'
import { hasLocalizedCalculatorContent } from '@/lib/i18n/content-availability'
import { PRIMARY_SITE_CONTENT_LOCALES } from '@/lib/seo/incomplete-locale'
import { CATEGORIZED_PERCENTAGE_SLUG } from '@/lib/seo/percentage-canonical'
import { DECADE_HUBS } from '@/lib/propisyu/decades'
import { resolveShiftWorkPathname } from '@/lib/shift-work/i18n/routes'
import {
	listSitemapEligibleShiftWorkPages,
} from '@/lib/shift-work/seo'
import { listSitemapEligibleMorsePages } from '@/lib/morse-code/seo'
import { resolveArticleDateModified } from '@/lib/shift-work/seo/iso-date'

export type SitemapGroup =
	| 'pages'
	| 'categories'
	| 'calculators'
	| 'articles'
	| 'standards'
	| 'other'
	| 'propisyu-decades'
	| 'shift-work'
	| 'morse-code'

export interface ClassifiedSitemapEntry {
	url: string
	group: SitemapGroup
	locale: RoutingLocale
	/** Trustworthy ISO date for lastmod when available (Shift Work only today). */
	lastModified?: string
}

const publicPages = [
	'/',
	'/calculators',
	'/tools',
] as const

const englishInformationalPages = [
	'/learn',
	'/standards',
	'/standards/national',
	'/about',
	'/contact',
	'/privacy',
	'/terms',
	'/disclaimer',
] as const

const englishNationalStandardPages = [
	'/standards/national/us',
	'/standards/national/us/aci-concrete',
	'/standards/national/us/asce-loads',
	'/standards/national/us/asce7-hazard-categories',
	'/standards/national/us/ibc-load-path-essentials',
	'/standards/national/us/soil-foundations',
	'/standards/national/eu',
	'/standards/national/eu/ec1-load-concepts',
	'/standards/national/eu/ec2-concrete-principles',
	'/standards/national/eu/ec7-soil-foundations',
	'/standards/national/de/din-construction',
	'/standards/national/ru',
	'/standards/national/ru/sp20-load-concepts',
	'/standards/national/ru/sp24-soil-foundations',
	'/standards/national/ru/sp63-concrete-principles',
	'/standards/national/ru/sp-snip-foundations',
] as const

function addEntry(
	entries: ClassifiedSitemapEntry[],
	seen: Set<string>,
	locale: RoutingLocale,
	pathname: string,
	group: SitemapGroup,
	lastModified?: string,
) {
	const url = localeUrl(locale, pathname)
	if (!seen.has(url)) {
		seen.add(url)
		entries.push({ url, group, locale, lastModified })
	}
}

export async function buildSitemapEntries(): Promise<ClassifiedSitemapEntry[]> {
	if (isIndexingDisabled()) return []

	const entries: ClassifiedSitemapEntry[] = []
	const seen = new Set<string>()

	// Site chrome locales only — Shift Work market locales (pt-BR, de) must
	// not auto-enter the general sitemap for `/`, `/calculators`, `/tools`.
	// ES/TR/HI hubs stay reachable but incomplete, so they are omitted here.
	for (const locale of siteLocales) {
		if ((PRIMARY_SITE_CONTENT_LOCALES as readonly Locale[]).includes(locale)) {
			for (const pathname of publicPages) {
				addEntry(entries, seen, locale, pathname, 'pages')
			}
		}
		if (locale === 'en') {
			for (const pathname of englishInformationalPages) {
				addEntry(entries, seen, locale, pathname, 'pages')
			}
			for (const pathname of englishNationalStandardPages) {
				addEntry(entries, seen, locale, pathname, 'standards')
			}
		}
		if (locale === 'ru') {
			for (const pathname of englishNationalStandardPages.filter((item) =>
				item.startsWith('/standards/national/ru'),
			)) {
				addEntry(entries, seen, locale, pathname, 'standards')
			}
		}

		const calculators = (await calculatorRegistry.getAll(locale)).filter(
			(calculator) =>
				calculator.isEnabled !== false && hasLocalizedCalculatorContent(locale, calculator.slug),
		)
		const categories = new Set(calculators.map((calculator) => calculator.category))
		for (const category of categories) {
			addEntry(entries, seen, locale, `/calculators/${category}`, 'categories')
		}
		for (const calculator of calculators) {
			// Prefer the established legacy percentage URL over the duplicate
			// categorized calculator surface.
			if (calculator.slug === CATEGORIZED_PERCENTAGE_SLUG) continue
			// Only emit categorized URLs that the App Router can actually resolve.
			// The numbers-to-words schema filename does not match its public slug,
			// so `/calculators/everyday/numbers-to-words` currently 404s.
			const routed = await getCalculatorBySlug(
				calculator.category,
				calculator.slug,
				locale,
			)
			if (!routed) continue
			addEntry(
				entries,
				seen,
				locale,
				`/calculators/${calculator.category}/${calculator.slug}`,
				'calculators',
			)
		}

		for (const article of articles.filter((item) => item.locale === locale)) {
			addEntry(entries, seen, locale, `/learn/${article.slug}`, 'articles')
		}
		for (const standard of standards.filter((item) => item.locale === locale)) {
			addEntry(
				entries,
				seen,
				locale,
				`/standards/${standard.country}/${standard.slug}`,
				'standards',
			)
		}
	}

	// Legacy pages have substantial locale-specific content only in English/Russian.
	for (const locale of ['en', 'ru'] as const) {
		for (const tool of legacyTools) {
			// Do not enumerate arbitrary numeric/range variants from example tool URLs.
			if (!tool.slug) continue
			addEntry(entries, seen, locale, tool.path, 'other')
		}
	}

	// Historical «База чисел» decade hubs (exactly 100 × 10_000).
	// Canonical indexable family = unprefixed /chislo-propisyu/{start}-{end}.
	// Money allowlist pages stay out of the sitemap (controlled robots only).
	for (const hub of DECADE_HUBS) {
		addEntry(entries, seen, 'en', hub.pathname, 'propisyu-decades')
	}

	// Shift Work: only release-approved + sitemap-eligible pages.
	// Candidates remain excluded by registry helpers.
	// Pathnames honor optional localeRoutes overrides (Phase 6B).
	// lastmod uses registry contentModifiedAt only when trustworthy — no
	// artificial bump on the indexing flip itself.
	for (const page of listSitemapEligibleShiftWorkPages()) {
		const lastModified = resolveArticleDateModified(page.contentModifiedAt)
		for (const locale of page.availableLocales) {
			addEntry(
				entries,
				seen,
				locale,
				resolveShiftWorkPathname(page, locale),
				'shift-work',
				lastModified,
			)
		}
	}

	// Morse: only release-approved pages after the W4.1/W5 public gate.
	// W4 keeps every implemented page out of the sitemap.
	for (const page of listSitemapEligibleMorsePages()) {
		for (const locale of page.availableLocales) {
			addEntry(entries, seen, locale, page.route, 'morse-code')
		}
	}

	return entries
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	return (await buildSitemapEntries()).map(({ url, lastModified }) =>
		lastModified ? { url, lastModified } : { url },
	)
}
