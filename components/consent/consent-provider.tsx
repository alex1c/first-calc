'use client'

/**
 * Site-wide first-party Consent Manager state (Phase 7E.2).
 *
 * Tracks optional analytics/advertising grants, cross-tab sync, and
 * preference dialog visibility. Does not load vendors itself.
 */

import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
	type ReactNode,
} from 'react'
import {
	CONSENT_CHANGE_EVENT,
	CONSENT_STORAGE_KEY,
	needsConsentPrompt,
	readConsentState,
	resolveGrantedCategories,
	writeConsentRecord,
	type ConsentChoices,
	type ConsentRecord,
	type ConsentState,
} from '@/lib/consent'

export interface ConsentContextValue {
	state: ConsentState
	choices: ConsentChoices
	showBanner: boolean
	preferencesOpen: boolean
	openPreferences: () => void
	closePreferences: () => void
	acceptAll: () => void
	rejectAll: () => void
	saveChoices: (choices: ConsentChoices) => void
	/**
	 * Persist withdrawn/denied optional categories. When vendors were already
	 * initialized, callers should reload after this returns.
	 */
	withdrawOptional: () => void
	vendorsWereInitialized: boolean
	markVendorsInitialized: () => void
}

const ConsentContext = createContext<ConsentContextValue | null>(null)

function refreshState (): ConsentState {
	return readConsentState()
}

export function ConsentProvider ({ children }: { children: ReactNode }) {
	const [state, setState] = useState<ConsentState>({ status: 'unknown' })
	const [hydrated, setHydrated] = useState(false)
	const [preferencesOpen, setPreferencesOpen] = useState(false)
	const [vendorsWereInitialized, setVendorsWereInitialized] = useState(false)

	useEffect(() => {
		setState(refreshState())
		setHydrated(true)

		function onStorage (event: StorageEvent) {
			if (event.key !== null && event.key !== CONSENT_STORAGE_KEY) {
				return
			}
			setState(refreshState())
		}

		function onLocalChange () {
			setState(refreshState())
		}

		window.addEventListener('storage', onStorage)
		window.addEventListener(CONSENT_CHANGE_EVENT, onLocalChange)
		return () => {
			window.removeEventListener('storage', onStorage)
			window.removeEventListener(CONSENT_CHANGE_EVENT, onLocalChange)
		}
	}, [])

	const persist = useCallback((choices: ConsentChoices) => {
		writeConsentRecord(choices)
		setState(refreshState())
		setPreferencesOpen(false)
	}, [])

	const acceptAll = useCallback(() => {
		persist({ analytics: true, advertising: true })
	}, [persist])

	const rejectAll = useCallback(() => {
		persist({ analytics: false, advertising: false })
	}, [persist])

	const saveChoices = useCallback(
		(choices: ConsentChoices) => {
			persist(choices)
		},
		[persist],
	)

	const withdrawOptional = useCallback(() => {
		persist({ analytics: false, advertising: false })
	}, [persist])

	/* Stable identities so preference-dialog effects do not reset drafts. */
	const openPreferences = useCallback(() => {
		setPreferencesOpen(true)
	}, [])
	const closePreferences = useCallback(() => {
		setPreferencesOpen(false)
	}, [])
	const markVendorsInitialized = useCallback(() => {
		setVendorsWereInitialized(true)
	}, [])

	const value = useMemo<ConsentContextValue>(() => {
		const choices = resolveGrantedCategories(state)
		return {
			state,
			choices,
			showBanner: hydrated && needsConsentPrompt(state),
			preferencesOpen,
			openPreferences,
			closePreferences,
			acceptAll,
			rejectAll,
			saveChoices,
			withdrawOptional,
			vendorsWereInitialized,
			markVendorsInitialized,
		}
	}, [
		state,
		hydrated,
		preferencesOpen,
		openPreferences,
		closePreferences,
		acceptAll,
		rejectAll,
		saveChoices,
		withdrawOptional,
		vendorsWereInitialized,
		markVendorsInitialized,
	])

	return (
		<ConsentContext.Provider value={value}>{children}</ConsentContext.Provider>
	)
}

export function useConsent (): ConsentContextValue {
	const ctx = useContext(ConsentContext)
	if (!ctx) {
		throw new Error('useConsent must be used within ConsentProvider')
	}
	return ctx
}

/** Safe hook when the provider may be absent in tests. */
export function useConsentOptional (): ConsentContextValue | null {
	return useContext(ConsentContext)
}

export type { ConsentRecord }
