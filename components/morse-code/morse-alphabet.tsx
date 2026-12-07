'use client'

/**
 * Interactive Morse alphabet tables.
 * Rows come from the domain catalog lists — no duplicated mappings.
 */

import { useMemo, useState } from 'react'
import { createT } from '@/lib/i18n'
import type { Dictionary } from '@/lib/i18n'
import { MorseAudioControls } from '@/components/morse-code/morse-audio-controls'
import { MorseShare } from '@/components/morse-code/morse-share'
import { useMorseAudio } from '@/components/morse-code/use-morse-audio'
import {
	MORSE_AUDIO_DEFAULTS,
	clampMorseAudioSettings,
	type MorseAudioSettings,
} from '@/lib/morse-code/audio-settings'
import {
	listDigits,
	listLatinLetters,
	listPunctuation,
	listRussianLetters,
	sequenceToPattern,
	type MorseSymbol,
} from '@/lib/morse-code/domain'
import type { MorseUiLocale } from '@/lib/morse-code/paths'
import { prepareMorsePlayback } from '@/lib/morse-code/prepare-playback'

type FamilyFilter = 'all' | 'LATIN' | 'RU' | 'DIGIT' | 'PUNCTUATION'

function familyLabel (
	family: MorseSymbol['family'],
	t: (key: string) => string,
): string {
	if (family === 'LATIN') return t('morse-code.ui.alphabet.familyLatin')
	if (family === 'RU') return t('morse-code.ui.alphabet.familyRu')
	if (family === 'DIGIT') return t('morse-code.ui.alphabet.familyDigit')
	return t('morse-code.ui.alphabet.familyPunct')
}

export function MorseAlphabet ({
	locale,
	dict,
}: {
	locale: MorseUiLocale
	dict: Dictionary
}) {
	const t = createT(dict)
	const [query, setQuery] = useState('')
	const [filter, setFilter] = useState<FamilyFilter>('all')
	const [selectedId, setSelectedId] = useState<string | null>(null)
	const [copied, setCopied] = useState<'char' | 'pattern' | null>(null)
	const audio = useMorseAudio()
	const [audioSettings, setAudioSettings] = useState<MorseAudioSettings>(
		clampMorseAudioSettings(MORSE_AUDIO_DEFAULTS),
	)

	const rows = useMemo(() => {
		const all = [
			...listLatinLetters(),
			...listRussianLetters(),
			...listDigits(),
			...listPunctuation(),
		]
		const needle = query.trim().toLowerCase()
		return all.filter((symbol) => {
			if (filter !== 'all' && symbol.family !== filter) {
				return false
			}
			if (!needle) return true
			const pattern = sequenceToPattern(symbol.code)
			return (
				symbol.character.toLowerCase().includes(needle) ||
				pattern.includes(needle) ||
				symbol.id.toLowerCase().includes(needle)
			)
		})
	}, [query, filter])

	const selected = rows.find((row) => row.id === selectedId) ?? null
	const playback = useMemo(
		() =>
			selected
				? prepareMorsePlayback(
						{ kind: 'code', code: selected.code },
						audioSettings,
				  )
				: null,
		[selected, audioSettings],
	)

	async function copyValue (value: string, kind: 'char' | 'pattern') {
		try {
			await navigator.clipboard.writeText(value)
			setCopied(kind)
		} catch {
			setCopied(null)
		}
	}

	return (
		<div className="space-y-6">
			<div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
				<div>
					<label
						htmlFor="morse-alphabet-search"
						className="block text-sm font-medium text-slate-800 mb-2"
					>
						{t('morse-code.ui.alphabet.searchLabel')}
					</label>
					<input
						id="morse-alphabet-search"
						type="search"
						value={query}
						onChange={(event) => setQuery(event.target.value)}
						placeholder={t('morse-code.ui.alphabet.searchPlaceholder')}
						className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
					/>
				</div>
				<fieldset>
					<legend className="text-sm font-medium text-slate-800 mb-2">
						{t('morse-code.ui.alphabet.filterLabel')}
					</legend>
					<div className="flex flex-wrap gap-2">
						{(
							[
								['all', 'filterAll'],
								['LATIN', 'filterLatin'],
								['RU', 'filterRu'],
								['DIGIT', 'filterDigits'],
								['PUNCTUATION', 'filterPunct'],
							] as const
						).map(([value, key]) => (
							<button
								key={value}
								type="button"
								aria-pressed={filter === value}
								onClick={() => setFilter(value)}
								className={`rounded-md border px-3 py-1.5 text-sm ${
									filter === value
										? 'border-slate-900 bg-slate-900 text-white'
										: 'border-slate-300 bg-white text-slate-800'
								}`}
							>
								{t(`morse-code.ui.alphabet.${key}`)}
							</button>
						))}
					</div>
				</fieldset>
			</div>

			<p className="text-sm text-slate-600">
				{t('morse-code.ui.alphabet.yoNote')}
			</p>

			<div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
				<table className="min-w-full text-left text-sm">
					<thead className="bg-slate-100 text-slate-700">
						<tr>
							<th className="px-3 py-2 font-semibold">
								{t('morse-code.ui.alphabet.colChar')}
							</th>
							<th className="px-3 py-2 font-semibold">
								{t('morse-code.ui.alphabet.colPattern')}
							</th>
							<th className="px-3 py-2 font-semibold">
								{t('morse-code.ui.alphabet.colFamily')}
							</th>
						</tr>
					</thead>
					<tbody>
						{rows.length === 0 ? (
							<tr>
								<td
									colSpan={3}
									className="px-3 py-6 text-slate-600"
								>
									{t('morse-code.ui.alphabet.noResults')}
								</td>
							</tr>
						) : (
							rows.map((symbol) => {
								const pattern = sequenceToPattern(symbol.code)
								const selectedRow = selectedId === symbol.id
								return (
									<tr
										key={symbol.id}
										className={`border-t border-slate-100 ${
											selectedRow ? 'bg-slate-50' : ''
										}`}
									>
										<td className="px-3 py-2">
											<button
												type="button"
												className="font-semibold text-slate-900 underline-offset-2 hover:underline"
												onClick={() => {
													setSelectedId(symbol.id)
													setCopied(null)
													audio.stop()
												}}
											>
												{symbol.character}
											</button>
										</td>
										<td className="px-3 py-2 font-mono text-base tracking-wider">
											{pattern}
										</td>
										<td className="px-3 py-2 text-slate-600">
											{familyLabel(symbol.family, t)}
										</td>
									</tr>
								)
							})
						)}
					</tbody>
				</table>
			</div>

			<section
				aria-labelledby="morse-selected-heading"
				className="rounded-lg border border-slate-200 bg-white p-4"
			>
				<h2
					id="morse-selected-heading"
					className="text-lg font-semibold text-slate-900 mb-2"
				>
					{t('morse-code.ui.alphabet.selected')}
				</h2>
				{selected ? (
					<div className="space-y-3">
						<p className="text-3xl font-semibold">{selected.character}</p>
						<p className="font-mono text-2xl tracking-[0.2em]">
							{sequenceToPattern(selected.code)}
						</p>
						<div className="flex flex-wrap gap-2">
							<button
								type="button"
								className="rounded-md border border-slate-300 px-3 py-2 text-sm"
								onClick={() =>
									copyValue(selected.character, 'char')
								}
							>
								{copied === 'char'
									? t('morse-code.ui.alphabet.copied')
									: t('morse-code.ui.alphabet.copyChar')}
							</button>
							<button
								type="button"
								className="rounded-md border border-slate-300 px-3 py-2 text-sm"
								onClick={() =>
									copyValue(
										sequenceToPattern(selected.code),
										'pattern',
									)
								}
							>
								{copied === 'pattern'
									? t('morse-code.ui.alphabet.copied')
									: t('morse-code.ui.alphabet.copyPattern')}
							</button>
						</div>
					</div>
				) : (
					<p className="text-sm text-slate-600">
						{t('morse-code.ui.alphabet.noneSelected')}
					</p>
				)}
			</section>

			<MorseAudioControls
				dict={dict}
				settings={audioSettings}
				onSettingsChange={(next) => {
					setAudioSettings(clampMorseAudioSettings(next))
					audio.stop()
				}}
				durationMs={
					playback?.ok ? playback.timeline.totalDurationMs : null
				}
				isPlaying={audio.isPlaying}
				canPlay={Boolean(playback?.ok)}
				onPlay={() => {
					if (!playback?.ok) return
					void audio.play(playback.timeline, playback.settings)
				}}
				onStop={audio.stop}
			/>
			{audio.playError ? (
				<p role="alert" className="text-sm text-red-700">
					{t('morse-code.ui.audio.playError')}
				</p>
			) : null}

			<MorseShare locale={locale} page="alphabet" dict={dict} />
		</div>
	)
}
