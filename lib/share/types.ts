/**
 * Site-wide share payload types (Architecture §10.4).
 * Independent of Shift Work domain math.
 */

export type SharePayload = {
	toolName: string
	summaryText: string
	sourceUrl: string
	attributionLine: string
	containsPersonalData: boolean
}

export type ShareResult =
	| { status: 'shared' }
	| { status: 'copied' }
	| { status: 'cancelled' }
	| { status: 'unsupported' }
	| { status: 'failed'; reason: string }
