/**
 * Phase 5E P2 — delayed repository load must not overwrite pre-hydration edits.
 */

import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ShiftCalendarApp } from '@/components/shift-work/shift-calendar-app'
import type {
	LoadResult,
	PersistedWorkspace,
	ShiftWorkStorage,
} from '@/lib/shift-work/persistence'

vi.mock('@/lib/i18n/useClientT', () => ({
	useClientT: () => (key: string) => key,
}))

function sampleWorkspace (): PersistedWorkspace {
	return {
		schemaVersion: 1,
		scheduleId: 'sch_late_load',
		config: {
			presetId: '2-on-2-off',
			anchorDate: '2027-01-01',
			cycleOffset: 0,
			startTime: '08:00',
			durationHours: 12,
			timezone: 'UTC',
		},
		customDraft: null,
		nurseTemplateId: null,
		fifoTemplateId: null,
		overrides: {},
		preferences: { view: 'month', year: 2027, month: 1 },
	}
}

afterEach(() => {
	cleanup()
})

describe('Phase 5E late-load hydration gate', () => {
	it('ignores early preset edits until hydrate completes, then applies saved workspace', async () => {
		let resolveLoad: (result: LoadResult) => void = () => undefined
		const saves: unknown[] = []
		const storage: ShiftWorkStorage = {
			loadWorkspace: () =>
				new Promise<LoadResult>((resolve) => {
					resolveLoad = resolve
				}),
			saveWorkspace: async (...args) => {
				saves.push(args)
				return { status: 'success', revision: 2 }
			},
			clearWorkspace: async () => ({ status: 'success', revision: 0 }),
		}

		render(
			<ShiftCalendarApp
				storage={storage}
				initialTimezone="UTC"
				initialYear={2027}
				initialMonth={1}
			/>,
		)

		const select = await screen.findByTestId('shift-work-preset-select')
		expect(select).toBeDisabled()
		expect((select as HTMLSelectElement).value).toBe('2-on-2-off')

		await act(async () => {
			fireEvent.change(select, { target: { value: '3-on-3-off' } })
		})
		// Handler + disabled control must keep the landing value until hydrate.
		expect((select as HTMLSelectElement).value).toBe('2-on-2-off')

		await act(async () => {
			resolveLoad({
				status: 'valid',
				workspace: sampleWorkspace(),
				revision: 1,
			})
			await Promise.resolve()
		})

		expect((select as HTMLSelectElement).value).toBe('2-on-2-off')
		expect(select).not.toBeDisabled()
		expect(saves.length).toBe(0)
	})

	it('keeps editing available after failed load recovery', async () => {
		let resolveLoad: (result: LoadResult) => void = () => undefined
		const storage: ShiftWorkStorage = {
			loadWorkspace: () =>
				new Promise<LoadResult>((resolve) => {
					resolveLoad = resolve
				}),
			saveWorkspace: async () => ({ status: 'success', revision: 1 }),
			clearWorkspace: async () => ({ status: 'success', revision: 0 }),
		}

		render(
			<ShiftCalendarApp
				storage={storage}
				initialTimezone="UTC"
				initialYear={2027}
				initialMonth={1}
			/>,
		)
		const select = await screen.findByTestId('shift-work-preset-select')
		await act(async () => {
			resolveLoad({ status: 'corrupt', rawPreserved: true })
			await Promise.resolve()
		})
		expect(select).not.toBeDisabled()
		await act(async () => {
			fireEvent.change(select, { target: { value: '3-on-3-off' } })
		})
		expect((select as HTMLSelectElement).value).toBe('3-on-3-off')
	})
})
