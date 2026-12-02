'use client'

/**
 * Compact, accessible first-party app promotion card (Phase 7D).
 *
 * Ordinary outbound links only — no store SDKs, popups, or overlays.
 * Clicks emit allowlisted app_store_link_clicked events; Metrika stays off
 * while SHIFT_WORK_ANALYTICS_ENABLED is false.
 */

import { emitProductEvent } from '@/lib/analytics/product-events'
import {
	resolveAppPromoCopy,
	storeLabelFor,
} from '@/lib/apps/promo-copy'
import { resolveAppPromotion } from '@/lib/apps/resolve-promotion'
import type { AppPromoPlacement, AppStoreId } from '@/lib/apps/types'
import type { Dictionary } from '@/lib/i18n'

export interface AppPromoCardProps {
	appId: string
	locale: string
	placement: AppPromoPlacement
	/** Optional preloaded apps / UI dictionary. */
	dict?: Dictionary
	className?: string
}

function emitStoreClick (
	appId: string,
	locale: string,
	placement: AppPromoPlacement,
	store: AppStoreId,
): void {
	emitProductEvent({
		name: 'app_store_link_clicked',
		params: {
			store,
			locale,
			placement,
		},
		dedupeKey: `app-store:${appId}:${store}:${placement}:${locale}`,
	})
}

export function AppPromoCard ({
	appId,
	locale,
	placement,
	dict,
	className = '',
}: AppPromoCardProps) {
	const resolved = resolveAppPromotion(appId, locale, placement)
	if (!resolved) {
		return null
	}

	const copy = resolveAppPromoCopy(locale, dict, appId)

	return (
		<aside
			data-testid="app-promo-card"
			data-app-id={resolved.appId}
			data-placement={placement}
			aria-label={copy.title}
			className={
				`rounded-lg border border-slate-200 bg-slate-50/80 p-4 ` +
				`shadow-sm ${className}`.trim()
			}
		>
			<div className="space-y-2">
				<p className="text-sm font-semibold text-slate-900">{copy.title}</p>
				<p className="text-sm text-slate-700">{copy.description}</p>
				<p className="text-xs text-slate-500">{copy.availabilityNote}</p>
				<ul className="flex flex-wrap gap-2 pt-1">
					{resolved.stores.map((store) => (
						<li key={store.store}>
							<a
								href={store.url}
								target="_blank"
								rel="noopener noreferrer"
								referrerPolicy="no-referrer"
								data-store={store.store}
								data-testid={`app-promo-link-${store.store}`}
								onClick={() =>
									emitStoreClick(appId, locale, placement, store.store)
								}
								className={
									'inline-flex items-center justify-center rounded-md ' +
									'border border-slate-300 bg-white px-3 py-2 text-sm ' +
									'font-semibold text-sky-900 hover:bg-slate-100 ' +
									'focus-visible:outline focus-visible:outline-2 ' +
									'focus-visible:outline-offset-2 focus-visible:outline-sky-700'
								}
							>
								{storeLabelFor(copy, store.store)}
								<span className="sr-only"> (opens in a new tab)</span>
							</a>
						</li>
					))}
				</ul>
			</div>
		</aside>
	)
}
