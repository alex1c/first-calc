/**
 * Public surface for reusable app promotion (Phase 7D).
 */

export {
	MORSE_TRAINER_APP,
	MORSE_TRAINER_APP_ID,
	SHIFT_CALENDAR_APP,
	SHIFT_CALENDAR_APP_ID,
	getCatalogApp,
	listCatalogApps,
	requireCatalogApp,
} from '@/lib/apps/registry'
export {
	isGooglePlayPromotionPrepared,
	resolveAppPromotion,
} from '@/lib/apps/resolve-promotion'
export {
	getStoreActivationRequirements,
	type StoreActivationRequirement,
} from '@/lib/apps/activation'
export {
	resolveAppPromoCopy,
	storeLabelFor,
	type AppPromoCopy,
} from '@/lib/apps/promo-copy'
export type {
	AppCategoryId,
	AppPromoPlacement,
	AppStoreId,
	CatalogApp,
	ResolvedAppPromotion,
	VisibleStoreLink,
} from '@/lib/apps/types'
