/**
 * Server-rendered Morse breadcrumbs. Uses hard links so privacy-root
 * chrome stays consistent with document navigation.
 */

import { HardNavLink } from '@/components/hard-nav-link'
import { createT } from '@/lib/i18n'
import type { Dictionary } from '@/lib/i18n'
import {
	morseHomeBreadcrumbHref,
	morseLocalePath,
	type MorsePageId,
	type MorseUiLocale,
} from '@/lib/morse-code/paths'

export function MorseBreadcrumbs ({
	locale,
	page,
	dict,
}: {
	locale: MorseUiLocale
	page: MorsePageId
	dict: Dictionary
}) {
	const t = createT(dict)
	const items: { href: string; label: string }[] = [
		{
			href: morseHomeBreadcrumbHref(locale),
			label: t('morse-code.ui.nav.home'),
		},
		{
			href: morseLocalePath(locale, 'hub'),
			label: t('morse-code.ui.nav.hub'),
		},
	]
	if (page === 'translator') {
		items.push({
			href: morseLocalePath(locale, 'translator'),
			label: t('morse-code.ui.nav.translator'),
		})
	}
	if (page === 'alphabet') {
		items.push({
			href: morseLocalePath(locale, 'alphabet'),
			label: t('morse-code.ui.nav.alphabet'),
		})
	}
	if (page === 'audioGenerator') {
		items.push({
			href: morseLocalePath(locale, 'audioGenerator'),
			label: t('morse-code.ui.nav.audio'),
		})
	}
	if (page === 'trainer') {
		items.push({
			href: morseLocalePath(locale, 'trainer'),
			label: t('morse-code.ui.nav.trainer'),
		})
	}
	if (page === 'practice') {
		items.push({
			href: morseLocalePath(locale, 'practice'),
			label: t('morse-code.ui.nav.practice'),
		})
	}
	if (page === 'kochTrainer') {
		items.push({
			href: morseLocalePath(locale, 'kochTrainer'),
			label: t('morse-code.ui.nav.koch'),
		})
	}
	if (page === 'farnsworthTrainer') {
		items.push({
			href: morseLocalePath(locale, 'farnsworthTrainer'),
			label: t('morse-code.ui.nav.farnsworth'),
		})
	}

	return (
		<nav
			aria-label={t('morse-code.ui.nav.breadcrumb')}
			className="text-sm text-slate-600 mb-4"
		>
			<ol className="flex flex-wrap items-center gap-2">
				{items.map((item, index) => (
					<li key={item.href} className="flex items-center gap-2">
						{index > 0 ? <span aria-hidden="true">/</span> : null}
						{index === items.length - 1 ? (
							<span aria-current="page">{item.label}</span>
						) : (
							<HardNavLink
								href={item.href}
								className="hover:text-slate-900 underline-offset-2 hover:underline"
							>
								{item.label}
							</HardNavLink>
						)}
					</li>
				))}
			</ol>
		</nav>
	)
}
