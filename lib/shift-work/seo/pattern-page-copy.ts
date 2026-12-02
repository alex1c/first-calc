/**
 * English SSR copy for verified pattern landings (Phase 3E.2A / 3E.2B).
 * Unique intent per page; annual figures stay example-bound via PatternLanding.
 */

import type { ShiftWorkPageId } from '@/lib/shift-work/seo'

export type PatternLandingCopy = {
	pageId: ShiftWorkPageId
	presetId: string
	slugPath: string
	h1: string
	definition: string
	useCases: readonly string[]
	limitations: readonly string[]
	faqs: readonly { question: string; answer: string }[]
	relatedIds: readonly ShiftWorkPageId[]
	dutyNotes?: readonly string[]
}

type OnOffSpec = {
	pageId: ShiftWorkPageId
	presetId: string
	slug: string
	label: string
	onDays: number
	offDays: number
	cycleDays: number
	intentHook: string
	extraFaq?: { question: string; answer: string }
}

function onOffCopy (spec: OnOffSpec): PatternLandingCopy {
	const relatedIds: ShiftWorkPageId[] = [
		'SW-SCH-INDEX',
		'SW-002',
		'SW-COMPARE-SCHEDULES',
		'SW-METHODOLOGY',
	]
	// Point to a nearby implemented sibling without claiming equivalence.
	if (spec.pageId !== 'SW-SCH-4-4') {
		relatedIds.splice(2, 0, 'SW-SCH-4-4')
	} else {
		relatedIds.splice(2, 0, 'SW-SCH-2-2')
	}
	// Reciprocal profession links for short on/off patterns nurses often reuse.
	if (
		spec.presetId === '2-on-2-off' ||
		spec.presetId === '3-on-3-off' ||
		spec.presetId === '5-on-2-off'
	) {
		relatedIds.splice(1, 0, 'SW-NU-HUB', 'SW-NU-TOOL')
	}
	// Reciprocal FIFO profession links for long even-time catalog swings.
	if (
		spec.presetId === '7-on-7-off' ||
		spec.presetId === '14-on-14-off' ||
		spec.presetId === '21-on-21-off' ||
		spec.presetId === '28-on-28-off'
	) {
		relatedIds.splice(1, 0, 'SW-FIFO-HUB', 'SW-FIFO-TOOL')
	}

	return {
		pageId: spec.pageId,
		presetId: spec.presetId,
		slugPath: `/shift-work/schedules/${spec.slug}`,
		h1: `${spec.label} shift schedule calendar`,
		definition: `A ${spec.label} schedule is a ${spec.cycleDays}-day rotating cycle with ${spec.onDays} consecutive work start${spec.onDays === 1 ? '' : 's'} followed by ${spec.offDays} position${spec.offDays === 1 ? '' : 's'} without a new start. ${spec.intentHook} In First Calc’s verified example, on-days are 12-hour duties starting at 08:00 unless you customize the cycle.`,
		dutyNotes: [
			'Assignment start: each on-day civil date where a 12-hour duty begins.',
			'Days with work: civil dates overlapped by a work interval (typically the same as starts for this daytime 12-hour example when duties fit inside one civil day).',
			'Full days off: civil dates with no work overlap — typically the off positions when duties do not carry overnight.',
		],
		useCases: [
			`Planning time off and appointments across a ${spec.cycleDays}-day rotation`,
			'Counting full days off in a stated year example for a chosen first day of cycle',
			'Explaining the repeating on/off pattern to a household or partner',
		],
		limitations: [
			'Local workplaces may use different lengths, start times, or crew offsets.',
			'This is not payroll, overtime, or labor-law advice.',
			'Annual statistics shown on this page are for the fixed public example only.',
			spec.presetId === '5-on-2-off'
				? 'This repeating 5-on/2-off cycle is not necessarily a Monday–Friday calendar week.'
				: 'Weekend overlap depends on the first day of cycle — it is not fixed for every person.',
		],
		faqs: [
			{
				question: `Is every ${spec.label} roster identical?`,
				answer:
					'No. Start times, duty length, and offsets vary by workplace. First Calc only ships this verified explicit cycle.',
			},
			...(spec.extraFaq ? [spec.extraFaq] : []),
		],
		relatedIds,
	}
}

export const PATTERN_PAGE_COPY: Record<string, PatternLandingCopy> = {
	'2-on-2-off': onOffCopy({
		pageId: 'SW-SCH-2-2',
		presetId: '2-on-2-off',
		slug: '2-on-2-off',
		label: '2 on 2 off',
		onDays: 2,
		offDays: 2,
		cycleDays: 4,
		intentHook:
			'It is useful when you need a short, fast-repeating on/off rhythm.',
	}),
	'3-on-3-off': onOffCopy({
		pageId: 'SW-SCH-3-3',
		presetId: '3-on-3-off',
		slug: '3-on-3-off',
		label: '3 on 3 off',
		onDays: 3,
		offDays: 3,
		cycleDays: 6,
		intentHook:
			'It balances three work days with three days without a new start.',
	}),
	'4-on-4-off': onOffCopy({
		pageId: 'SW-SCH-4-4',
		presetId: '4-on-4-off',
		slug: '4-on-4-off',
		label: '4 on 4 off',
		onDays: 4,
		offDays: 4,
		cycleDays: 8,
		intentHook:
			'It is a common life-planning rotation for households tracking an eight-day pattern.',
		extraFaq: {
			question: 'Is 4 on 4 off the same as a Panama or Pitman roster?',
			answer:
				'Not automatically. Named industrial rotations vary. First Calc only ships verified explicit cycles; Panama and Pitman are not offered until independently checked.',
		},
	}),
	'5-on-2-off': onOffCopy({
		pageId: 'SW-SCH-5-2',
		presetId: '5-on-2-off',
		slug: '5-on-2-off',
		label: '5 on 2 off',
		onDays: 5,
		offDays: 2,
		cycleDays: 7,
		intentHook:
			'It resembles a work-heavy week pattern but is still a free-running cycle — not a fixed Monday–Friday roster.',
	}),
	'7-on-7-off': (() => {
		const base = onOffCopy({
			pageId: 'SW-SCH-7-7',
			presetId: '7-on-7-off',
			slug: '7-on-7-off',
			label: '7 on 7 off',
			onDays: 7,
			offDays: 7,
			cycleDays: 14,
			intentHook:
				'It splits a fortnight into one week of work starts and one week without new starts — the same weeks-on / weeks-off spacing many FIFO rosters use for a short even-time swing.',
			extraFaq: {
				question: 'Is 7 on 7 off the same as an Australian FIFO roster?',
				answer:
					'Not automatically. This verified catalog page models civil on/off spacing with daytime 12-hour example duties. Australian FIFO roster planning often uses the same even-time lengths with on-site swing and home swing vocabulary, configurable on-site hours, and no travel-day inference — open the FIFO roster tools for that framing.',
			},
		})
		return {
			...base,
			definition: `${base.definition} International searchers often call this an even-time roster cycle; Australian FIFO workers may describe the same spacing as one week on-site and one week home.`,
			useCases: [
				...base.useCases,
				'Comparing a short even-time swing with longer FIFO roster cycles such as 14/14',
			],
			faqs: [
				...base.faqs,
				{
					question: 'Where can I plan this as a FIFO on-site / home swing?',
					answer:
						'Use the FIFO roster calendar for site/home vocabulary, editable 8/6 and 14/7 planning templates, and configurable hours per on-site day. This pattern page keeps the broader verified on/off catalog framing.',
				},
			],
		}
	})(),
	'14-on-14-off': (() => {
		const base = onOffCopy({
			pageId: 'SW-SCH-14-14',
			presetId: '14-on-14-off',
			slug: '14-on-14-off',
			label: '14 on 14 off',
			onDays: 14,
			offDays: 14,
			cycleDays: 28,
			intentHook:
				'Longer blocks match a common even-time FIFO roster length (two weeks on-site, two weeks home) without modeling travel or camp rules.',
			extraFaq: {
				question: 'Does 14/14 mean 24-hour work every on-site day?',
				answer:
					'No. First Calc’s verified example uses 12-hour daytime duties on on-days. FIFO tools keep on-site hours configurable and never equate on-site roster presence with continuous 24-hour work.',
			},
		})
		return {
			...base,
			definition: `${base.definition} In Australian FIFO language this is often a two-week on-site swing and a two-week home swing inside a 28-day roster cycle.`,
			useCases: [
				...base.useCases,
				'Planning partner free time across a 2:2 fly-in fly-out roster cycle',
			],
		}
	})(),
	'21-on-21-off': (() => {
		const base = onOffCopy({
			pageId: 'SW-SCH-21-21',
			presetId: '21-on-21-off',
			slug: '21-on-21-off',
			label: '21 on 21 off',
			onDays: 21,
			offDays: 21,
			cycleDays: 42,
			intentHook:
				'It suits planning around long on-site swings and equally long home swings in even-time FIFO-style roster cycles.',
		})
		return {
			...base,
			definition: `${base.definition} Treat on-days as assignment starts for the verified daytime example — not as proof of continuous on-site working time.`,
			faqs: [
				...base.faqs,
				{
					question: 'How do I compare 21/21 with 14/14 or 28/28?',
					answer:
						'Open Compare Schedules for public pattern examples, or the FIFO roster hub for engine-derived 2027 tables that keep shared assumptions fixed while you compare roster cycles.',
				},
			],
		}
	})(),
	'28-on-28-off': (() => {
		const base = onOffCopy({
			pageId: 'SW-SCH-28-28',
			presetId: '28-on-28-off',
			slug: '28-on-28-off',
			label: '28 on 28 off',
			onDays: 28,
			offDays: 28,
			cycleDays: 56,
			intentHook:
				'It is a long 56-day even-time roster cycle for extended on-site and home swings used in some fly-in fly-out planning conversations.',
		})
		return {
			...base,
			definition: `${base.definition} Keep broader international on/off search intent: this page remains a verified catalog pattern, while FIFO tools add site/home vocabulary without inventing travel days.`,
			useCases: [
				...base.useCases,
				'Scanning a long home swing against school terms or partner leave',
			],
		}
	})(),
	'24-48': {
		pageId: 'SW-SCH-24-48',
		presetId: '24-on-48-off',
		slugPath: '/shift-work/schedules/24-48',
		h1: '24/48 shift schedule calendar',
		definition:
			'A 24/48-style rotation is often described as a 24-hour duty followed by about 48 hours of nominal civil rest spacing. First Calc’s verified example uses a three-day cycle: one 24-hour duty start, then two cycle positions without a new start. Overnight carry and timezone rules decide which calendar dates contain work. Continuous elapsed rest (actual time between resolved duty end and next start) can differ from that nominal spacing across DST transitions. Treat this as a generic verified example — not an official department roster.',
		dutyNotes: [
			'Assignment start: the civil date when the 24-hour duty begins.',
			'Cycle position without a new assignment: no new duty starts on that cycle slot. It is not automatically a full day off if an overnight duty from the previous day is still running.',
			'Calendar date occupied by work (day with work): every civil date the duty interval overlaps, including carry past midnight.',
			'Fully free calendar date (full day off): a civil date with no work overlap.',
			'Nominal civil spacing: the scheduled wall-clock / civil-time separation named by “24/48” (about 48 hours off after a 24-hour duty).',
			'Continuous elapsed rest: actual time between resolved work-interval instants (duty end → next duty start). It is not guaranteed to equal nominal civil spacing when DST applies.',
			'Nominal hours: 24 hours for the duty position. Elapsed hours follow timezone resolution and can change with DST.',
		],
		useCases: [
			'Visualizing how a 24-hour duty can span two calendar dates',
			'Counting assignment starts versus days with work in a year example',
			'Explaining crew phasing with cycle offset (without claiming a specific agency roster)',
		],
		limitations: [
			'Not an official fire department, EMS, or municipal schedule.',
			'Does not encode leave banks, swaps, Kelly days, or overtime rules.',
			'No health or recovery claims are made about this rotation.',
		],
		faqs: [
			{
				question: 'Why can days with work exceed assignment starts?',
				answer:
					'A duty that starts on one civil date can continue past midnight and occupy the next calendar date. Statistics count assignment starts and days with work separately.',
			},
			{
				question: 'Are cycle “off” positions always full days off?',
				answer:
					'Not always. They mean no new start on that cycle slot. Check days with work and full days off for the calendar truth.',
			},
		],
		relatedIds: [
			'SW-SCH-INDEX',
			'SW-FF-HUB',
			'SW-FF-TOOL',
			'SW-SCH-48-96',
			'SW-SCH-24-72',
			'SW-COMPARE-SCHEDULES',
			'SW-METHODOLOGY',
		],
	},
	'48-96': {
		pageId: 'SW-SCH-48-96',
		presetId: '48-on-96-off',
		slugPath: '/shift-work/schedules/48-96',
		h1: '48/96 shift schedule calendar',
		definition:
			'In everyday language, a 48/96 schedule is a nominal 48-hour duty followed by about 96 hours of nominal civil rest spacing. First Calc’s verified example uses a six-day repeating cycle: one 48-hour duty start, then five cycle positions without a new start. Civil-time math, overnight carry, and daylight-saving rules decide which calendar dates actually contain work and how continuous elapsed rest compares to that nominal spacing. This is a generic planning example — not a certified platoon calendar for any agency.',
		dutyNotes: [
			'Assignment start: the civil date when the 48-hour duty begins.',
			'Cycle position without a new assignment: a slot in the repeating pattern where no new duty starts. That does not automatically mean the calendar date is a full day off — a long duty that started earlier can still occupy that date.',
			'Calendar date occupied by work (day with work): any civil date overlapped by a resolved work interval, including carry from a multi-day duty.',
			'Fully free calendar date (full day off): a civil date with no work interval overlap at all.',
			'Nominal civil spacing: the scheduled wall-clock / civil-time separation named by “48/96” (about 96 hours off after a 48-hour duty).',
			'Continuous elapsed rest: actual time between resolved work-interval instants (duty end → next duty start). In the UTC public example with this preset it is about 96 hours; across DST it may differ from nominal civil spacing. Start-to-start spacing is longer because it includes the duty itself.',
			'Nominal hours: 48 hours for the duty position in the verified preset. Elapsed hours follow timezone resolution and can differ across DST transitions.',
		],
		useCases: [
			'Seeing how a 48-hour duty occupies multiple calendar dates',
			'Comparing assignment starts with days that contain work for a stated 2027 example',
			'Teaching the difference between cycle positions without a new start and full days off',
		],
		limitations: [
			'Not an official fire, EMS, or industrial roster.',
			'Crew labels and platoon letters are illustrative offsets only.',
			'No medical or wellness claims about 48/96 rotations.',
		],
		faqs: [
			{
				question: 'Is every agency’s 48/96 identical?',
				answer:
					'No. Start times, platoon offsets, and local exceptions vary. First Calc only publishes the explicit verified cycle defined for this tool.',
			},
			{
				question:
					'Are the five “off” cycle positions always full days off?',
				answer:
					'No. They mean no new duty starts on those cycle slots. A 48-hour duty that began on an earlier day can still occupy the next calendar date(s). Use days with work and full days off in the statistics — not cycle off positions alone.',
			},
		],
		relatedIds: [
			'SW-SCH-INDEX',
			'SW-FF-HUB',
			'SW-FF-TOOL',
			'SW-SCH-24-48',
			'SW-SCH-24-72',
			'SW-COMPARE-SCHEDULES',
			'SW-METHODOLOGY',
		],
	},
	'24-72': {
		pageId: 'SW-SCH-24-72',
		presetId: '24-on-72-off',
		slugPath: '/shift-work/schedules/24-72',
		h1: '24/72 shift schedule calendar',
		definition:
			'A 24/72-style rotation is often described as a 24-hour duty followed by about 72 hours of nominal civil rest spacing. First Calc’s verified example uses a four-day cycle: one 24-hour duty start, then three cycle positions without a new start. Overnight carry and timezone rules decide which calendar dates contain work. Continuous elapsed rest can differ from that nominal spacing across DST transitions. This is a generic verified example — not an official department roster.',
		dutyNotes: [
			'Assignment start: the civil date when the 24-hour duty begins.',
			'Cycle position without a new assignment: no new duty starts on that cycle slot. It is not automatically a full day off if an overnight duty is still running.',
			'Days with work: every civil date overlapped by the duty interval, including carry past midnight.',
			'Full days off: civil dates with no work overlap.',
			'Nominal civil spacing: the scheduled wall-clock / civil-time separation named by “24/72” (about 72 hours off after a 24-hour duty).',
			'Continuous elapsed rest: actual time between resolved work-interval instants (duty end → next duty start). About 72 hours in the UTC public example; not guaranteed identical to nominal civil spacing when DST applies.',
			'Nominal hours: 24 hours for the duty position. Elapsed hours follow timezone resolution and can change with DST.',
		],
		useCases: [
			'Comparing 24/72 rest spacing with 24/48 under the same example assumptions',
			'Seeing how overnight duties create days with work beyond assignment starts',
			'Planning around a four-day repeating duty cycle',
		],
		limitations: [
			'Not an official fire, EMS, or municipal schedule.',
			'Does not encode leave banks, swaps, Kelly days, or overtime rules.',
			'No health or recovery claims are made about this rotation.',
		],
		faqs: [
			{
				question: 'How is 24/72 different from 24/48 in this tool?',
				answer:
					'Both use a 24-hour duty start. 24/72 adds three cycle positions without a new start (four-day cycle); 24/48 adds two (three-day cycle). Year totals still depend on the first day of cycle, offset, and timezone.',
			},
		],
		relatedIds: [
			'SW-SCH-INDEX',
			'SW-FF-HUB',
			'SW-FF-TOOL',
			'SW-SCH-24-48',
			'SW-SCH-48-96',
			'SW-COMPARE-SCHEDULES',
			'SW-METHODOLOGY',
		],
	},
}
