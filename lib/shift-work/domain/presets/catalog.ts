/**
 * Centralized shift preset registry (Phase 1B).
 *
 * Verification / applicability / releaseEligibility are separate fields.
 * Complex named rotations (Panama, Pitman, DuPont, Continental) are NOT
 * releasable until independent source verification — not invented here.
 *
 * Provenance: web catalog. Mobile presets @ b75d5cd… are RU-market seeds only
 * (2-2, 3-3, 5-2, day-night-48) — ADAPT into EN international ids.
 */

import {
	createOffShiftDefinition,
	createWorkShiftDefinition,
} from '../shift-definition'
import type { ShiftDefinition, ShiftPreset } from '../types'

const OFF = createOffShiftDefinition({ id: 'off', shortName: 'Off' })

function work12 (id: string, shortName: string, startTime: string) {
	return createWorkShiftDefinition({
		id,
		shortName,
		kind: 'day',
		startTime,
		nominalDurationMinutes: 12 * 60,
		colorToken: 'day',
	})
}

function workHours (
	id: string,
	shortName: string,
	startTime: string,
	hours: number,
	kind: ShiftDefinition['kind'] = 'work',
) {
	return createWorkShiftDefinition({
		id,
		shortName,
		kind,
		startTime,
		nominalDurationMinutes: hours * 60,
		colorToken: kind,
	})
}

function onOffPreset (input: {
	id: string
	onDays: number
	offDays: number
	work: ShiftDefinition
	assumptions: string[]
	testVectorIds: string[]
}): ShiftPreset {
	const cycle = [
		...Array.from({ length: input.onDays }, () => input.work.id),
		...Array.from({ length: input.offDays }, () => OFF.id),
	]
	return {
		id: input.id,
		cycle,
		shiftDefinitions: [input.work, OFF],
		cycleLength: cycle.length,
		assumptions: input.assumptions,
		sourceProvenance:
			'Phase 1B verified candidate: explicit on/off daily positions with stated nominal duration',
		verificationStatus: 'verified',
		applicability: 'universal',
		releaseEligibility: 'releasable',
		testVectorIds: input.testVectorIds,
	}
}

const work12at08 = work12('work-12-08', 'W', '08:00')

const STANDARD: ShiftPreset[] = [
	onOffPreset({
		id: '2-on-2-off',
		onDays: 2,
		offDays: 2,
		work: work12at08,
		assumptions: [
			'Each on-day is one 12h work assignment starting 08:00 local',
			'Off days create no work interval',
		],
		testVectorIds: ['preset-2-on-2-off-cycle'],
	}),
	onOffPreset({
		id: '3-on-3-off',
		onDays: 3,
		offDays: 3,
		work: work12at08,
		assumptions: ['12h on-days starting 08:00'],
		testVectorIds: ['preset-3-on-3-off-cycle'],
	}),
	onOffPreset({
		id: '4-on-4-off',
		onDays: 4,
		offDays: 4,
		work: work12at08,
		assumptions: ['12h on-days starting 08:00'],
		testVectorIds: ['preset-4-on-4-off-cycle'],
	}),
	onOffPreset({
		id: '5-on-2-off',
		onDays: 5,
		offDays: 2,
		work: work12at08,
		assumptions: [
			'Repeating 5-on/2-off cycle — not necessarily Mon–Fri calendar week',
		],
		testVectorIds: ['preset-5-on-2-off-cycle'],
	}),
	onOffPreset({
		id: '7-on-7-off',
		onDays: 7,
		offDays: 7,
		work: work12at08,
		assumptions: ['12h on-days starting 08:00'],
		testVectorIds: ['preset-7-on-7-off-cycle'],
	}),
	onOffPreset({
		id: '14-on-14-off',
		onDays: 14,
		offDays: 14,
		work: work12at08,
		assumptions: ['12h on-days; FIFO-like block length without travel rules'],
		testVectorIds: ['preset-14-on-14-off-cycle'],
	}),
	onOffPreset({
		id: '21-on-21-off',
		onDays: 21,
		offDays: 21,
		work: work12at08,
		assumptions: ['12h on-days'],
		testVectorIds: ['preset-21-on-21-off-cycle'],
	}),
	onOffPreset({
		id: '28-on-28-off',
		onDays: 28,
		offDays: 28,
		work: work12at08,
		assumptions: ['12h on-days; cycle length 56 (representable ≤ 366)'],
		testVectorIds: ['preset-28-on-28-off-cycle'],
	}),
]

function dutyPreset (input: {
	id: string
	onHours: number
	offDays: number
	startTime: string
	testVectorIds: string[]
	/**
	 * Planning crew letters → cycleOffset. Must match approved rotation
	 * semantics: index = positiveModulo(dayDiff + cycleOffset, cycleLength).
	 */
	crewOffsetByLabel: Record<string, number>
}): ShiftPreset {
	const work = workHours(
		`duty-${input.onHours}`,
		`${input.onHours}h`,
		input.startTime,
		input.onHours,
		'work',
	)
	const cycle = [work.id, ...Array.from({ length: input.offDays }, () => OFF.id)]
	const crewLabels = Object.keys(input.crewOffsetByLabel).sort().join('/')
	return {
		id: input.id,
		cycle,
		shiftDefinitions: [work, OFF],
		cycleLength: cycle.length,
		crewOffsetByLabel: { ...input.crewOffsetByLabel },
		assumptions: [
			`One ${input.onHours}h duty starting ${input.startTime} local, then ${input.offDays} off day(s)`,
			`Crew labels ${crewLabels} map to explicit cycleOffset values; not a department roster`,
		],
		sourceProvenance:
			'Phase 1B verified candidate: explicit multi-hour duty + off days',
		verificationStatus: 'verified',
		applicability: 'organization-specific',
		releaseEligibility: 'releasable',
		testVectorIds: input.testVectorIds,
	}
}

const EMERGENCY: ShiftPreset[] = [
	dutyPreset({
		// Three-day cycle → three planning crews (A/B/C).
		id: '24-on-48-off',
		onHours: 24,
		offDays: 2,
		startTime: '08:00',
		crewOffsetByLabel: { A: 0, B: 1, C: 2 },
		testVectorIds: ['preset-24-48-cycle', 'vector-b-like-48h'],
	}),
	dutyPreset({
		// Six civil-day cycle: 48h duty then five Off positions.
		// Jan 1 08:00 → Jan 3 08:00 work; next start Jan 7 08:00;
		// elapsed rest 96h; start-to-start 144h (UTC, no DST).
		// Three planning crews at offsets 0/2/4 so consecutive 48h duties
		// tile continuously (A→B→C handovers). Offsets 0/1/2 leave gaps.
		id: '48-on-96-off',
		onHours: 48,
		offDays: 5,
		startTime: '08:00',
		crewOffsetByLabel: { A: 0, B: 2, C: 4 },
		testVectorIds: ['preset-48-96-cycle'],
	}),
	dutyPreset({
		// Four-day cycle → four planning crews (A/B/C/D).
		id: '24-on-72-off',
		onHours: 24,
		offDays: 3,
		startTime: '08:00',
		crewOffsetByLabel: { A: 0, B: 1, C: 2, D: 3 },
		testVectorIds: ['preset-24-72-cycle'],
	}),
]

const COMPLEX_BLOCKED: ShiftPreset[] = [
	{
		id: 'panama',
		cycle: [],
		shiftDefinitions: [],
		cycleLength: 0,
		assumptions: [
			'Named Panama rotations vary; not invented in Phase 1B',
		],
		sourceProvenance: 'Unverified — requires independent domain validation',
		verificationStatus: 'requires-domain-validation',
		applicability: 'organization-specific',
		releaseEligibility: 'blocked',
		testVectorIds: [],
	},
	{
		id: 'pitman',
		cycle: [],
		shiftDefinitions: [],
		cycleLength: 0,
		assumptions: [
			'Pitman variants are not assumed equivalent to Panama without full compare',
		],
		sourceProvenance: 'Unverified — requires independent domain validation',
		verificationStatus: 'requires-domain-validation',
		applicability: 'organization-specific',
		releaseEligibility: 'blocked',
		testVectorIds: [],
	},
	{
		id: 'dupont',
		cycle: [],
		shiftDefinitions: [],
		cycleLength: 0,
		assumptions: ['DuPont multi-week rotation not specified here'],
		sourceProvenance: 'Unverified — deferred',
		verificationStatus: 'deferred',
		applicability: 'organization-specific',
		releaseEligibility: 'blocked',
		testVectorIds: [],
	},
	{
		id: 'continental',
		cycle: [],
		shiftDefinitions: [],
		cycleLength: 0,
		assumptions: ['Continental shift systems vary by region'],
		sourceProvenance: 'Unverified — deferred',
		verificationStatus: 'deferred',
		applicability: 'market-specific',
		releaseEligibility: 'blocked',
		testVectorIds: [],
	},
]

function deepFreezePreset (preset: ShiftPreset): ShiftPreset {
	for (const definition of preset.shiftDefinitions) {
		Object.freeze(definition)
	}
	Object.freeze(preset.shiftDefinitions)
	Object.freeze(preset.cycle)
	Object.freeze(preset.assumptions)
	Object.freeze(preset.testVectorIds)
	if (preset.crewOffsetByLabel) {
		Object.freeze(preset.crewOffsetByLabel)
	}
	return Object.freeze(preset)
}

function clonePreset (preset: ShiftPreset): ShiftPreset {
	return {
		...preset,
		cycle: [...preset.cycle],
		shiftDefinitions: preset.shiftDefinitions.map((item) => ({ ...item })),
		assumptions: [...preset.assumptions],
		testVectorIds: [...preset.testVectorIds],
		crewOffsetByLabel: preset.crewOffsetByLabel
			? { ...preset.crewOffsetByLabel }
			: undefined,
	}
}

const SHIFT_PRESETS_INTERNAL: ShiftPreset[] = [
	...STANDARD,
	...EMERGENCY,
	...COMPLEX_BLOCKED,
].map(deepFreezePreset)

/** Frozen canonical registry — callers receive defensive clones. */
export const SHIFT_PRESETS: readonly ShiftPreset[] = Object.freeze([
	...SHIFT_PRESETS_INTERNAL,
])

const BY_ID = new Map(
	SHIFT_PRESETS_INTERNAL.map((preset) => [preset.id, preset]),
)

export function getShiftPreset (id: string): ShiftPreset | undefined {
	const preset = BY_ID.get(id)
	return preset ? clonePreset(preset) : undefined
}

export function requireShiftPreset (id: string): ShiftPreset {
	const preset = getShiftPreset(id)
	if (!preset) {
		throw new Error(`Unknown shift preset: ${id}`)
	}
	return preset
}

export function listReleasablePresets (): ShiftPreset[] {
	return SHIFT_PRESETS_INTERNAL.filter(
		(preset) =>
			preset.releaseEligibility === 'releasable' &&
			preset.verificationStatus === 'verified' &&
			preset.cycleLength > 0,
	).map(clonePreset)
}
