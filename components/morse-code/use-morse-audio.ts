'use client'

/**
 * Shared playback lifecycle for Morse tools.
 * Stops audio on unmount, page hide, and explicit stop.
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import {
	playMorseTimeline,
	stopMorsePlayback,
} from '@/lib/morse-code/audio-player'
import type { MorseAudioSettings } from '@/lib/morse-code/audio-settings'
import type { MorseTimeline } from '@/lib/morse-code/domain'

export function useMorseAudio () {
	const [isPlaying, setIsPlaying] = useState(false)
	const [playError, setPlayError] = useState(false)
	const playRequestId = useRef(0)

	const stop = useCallback(() => {
		playRequestId.current += 1
		stopMorsePlayback()
		setIsPlaying(false)
	}, [])

	useEffect(() => {
		const handleHide = () => {
			stop()
		}
		window.addEventListener('pagehide', handleHide)
		return () => {
			window.removeEventListener('pagehide', handleHide)
			stopMorsePlayback()
		}
	}, [stop])

	const play = useCallback(
		async (
			timeline: MorseTimeline,
			settings: Partial<MorseAudioSettings>,
		) => {
			const requestId = playRequestId.current + 1
			playRequestId.current = requestId
			setPlayError(false)
			setIsPlaying(true)
			try {
				await playMorseTimeline({ timeline, settings })
				if (playRequestId.current === requestId) {
					setIsPlaying(false)
				}
			} catch {
				stopMorsePlayback()
				if (playRequestId.current === requestId) {
					setIsPlaying(false)
					setPlayError(true)
				}
			}
		},
		[],
	)

	return { isPlaying, playError, play, stop }
}
