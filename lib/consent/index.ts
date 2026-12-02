export {
	CONSENT_CHANGE_EVENT,
	CONSENT_RECORD_VERSION,
	CONSENT_STORAGE_KEY,
	type ConsentCategory,
	type ConsentChoices,
	type ConsentRecord,
	type ConsentState,
} from '@/lib/consent/types'
export {
	buildConsentRecord,
	needsConsentPrompt,
	parseConsentRecord,
	readConsentState,
	resolveGrantedCategories,
	writeConsentRecord,
} from '@/lib/consent/storage'
