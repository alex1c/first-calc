/**
 * Localized RuStore promotion for Morse Code Tools (Phase W5B).
 *
 * Renders ordinary outbound links from the app registry only.
 * Unpublished Google Play listings never appear. No store SDKs,
 * analytics vendors, or advertising tags are mounted on this surface.
 */

import { resolveAppPromotion } from '@/lib/apps/resolve-promotion'
import { MORSE_TRAINER_APP_ID } from '@/lib/apps/registry'
import { createT } from '@/lib/i18n'
import type { Dictionary } from '@/lib/i18n'
import type { MorseUiLocale } from '@/lib/morse-code/paths'
import type { AppPromoPlacement } from '@/lib/apps/types'

export interface MorseAppPromoProps {
	locale: MorseUiLocale
	placement: AppPromoPlacement
	dict: Dictionary
}

export function MorseAppPromo ({
	locale,
	placement,
	dict,
}: MorseAppPromoProps) {
	const resolved = resolveAppPromotion(
		MORSE_TRAINER_APP_ID,
		locale,
		placement,
	)
	if (!resolved) {
		return null
	}

	const t = createT(dict)
	const title = t('morse-code.ui.promo.title')
	const description = t('morse-code.ui.promo.description')
	const availabilityNote = t('morse-code.ui.promo.availabilityNote')
	const openRustore = t('morse-code.ui.promo.openRustore')
	const opensInNewTab = t('morse-code.ui.promo.opensInNewTab')

	return (
		<aside
			data-testid="morse-app-promo"
			data-app-id={resolved.appId}
			data-placement={placement}
			aria-label={title}
			className="mt-6 rounded-lg border border-slate-200 bg-white p-4"
		>
			<p className="text-sm font-semibold text-slate-900">{title}</p>
			<p className="mt-2 text-sm text-slate-700">{description}</p>
			<p className="mt-1 text-xs text-slate-500">{availabilityNote}</p>
			<ul className="mt-3 flex flex-wrap gap-2">
				{resolved.stores.map((store) => (
					<li key={store.store}>
						<a
							href={store.url}
							target="_blank"
							rel="noopener noreferrer"
							referrerPolicy="no-referrer"
							data-store={store.store}
							data-testid={`morse-app-promo-link-${store.store}`}
							className={
								'inline-flex items-center justify-center rounded-md ' +
								'border border-slate-300 bg-slate-50 px-3 py-2 text-sm ' +
								'font-semibold text-sky-900 hover:bg-slate-100 ' +
								'focus-visible:outline focus-visible:outline-2 ' +
								'focus-visible:outline-offset-2 focus-visible:outline-sky-700'
							}
						>
							{store.store === 'rustore' ? openRustore : store.store}
							<span className="sr-only"> ({opensInNewTab})</span>
						</a>
					</li>
				))}
			</ul>
		</aside>
	)
}
