/**
 * Shared night 20:00 × 12h / off planning cycle used by Days Off Together
 * UI templates and Phase 5E comparison regressions.
 */

import {
	defaultOffSlot,
	defaultWorkSlot,
	type CustomCycleDraft,
} from '@/lib/shift-work/ui-custom-cycle'

/** Audited night / off cycle (January 2027 comparison reproduction). */
export function createNightOffDraft (): CustomCycleDraft {
	return {
		slots: [
			{
				...defaultWorkSlot('night'),
				startTime: '20:00',
				durationHours: 12,
				breakMinutes: 0,
			},
			defaultOffSlot(),
		],
	}
}
