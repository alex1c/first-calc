/**
 * Public JSON backup download / restore (Architecture §9.4).
 *
 * Distinct from the internal storage envelope. Import never merges —
 * callers must preview → confirm → replace the workspace.
 */

import {
	BACKUP_FORMAT_ID,
	BACKUP_FORMAT_VERSION,
	MAX_BACKUP_BYTES,
} from './constants'
import { sanitizeJsonValue, utf8ByteLength } from './sanitize'
import {
	cloneWorkspace,
	parsePersistedWorkspace,
} from './validate-workspace'
import type {
	BackupDocument,
	BackupParseResult,
	BackupPreview,
	PersistedWorkspace,
} from './types'

function buildPreview (
	workspace: PersistedWorkspace,
	exportedAt: string,
): BackupPreview {
	return {
		scheduleId: workspace.scheduleId,
		presetId: workspace.config.presetId,
		anchorDate: workspace.config.anchorDate,
		timezone: workspace.config.timezone,
		cycleOffset: workspace.config.cycleOffset,
		hasCustomDraft: workspace.customDraft !== null,
		customSlotCount: workspace.customDraft?.slots.length ?? 0,
		overrideCount: Object.keys(workspace.overrides).length,
		nurseTemplateId: workspace.nurseTemplateId,
		fifoTemplateId: workspace.fifoTemplateId,
		exportedAt,
	}
}

/** Serialize the current workspace into a downloadable backup document. */
export function createBackupDocument (
	workspace: PersistedWorkspace,
	exportedAt: string = new Date().toISOString(),
): BackupDocument {
	const cloned = cloneWorkspace(workspace)
	return {
		formatId: BACKUP_FORMAT_ID,
		formatVersion: BACKUP_FORMAT_VERSION,
		exportedAt,
		schedule: cloned,
		overrides: cloned.overrides,
	}
}

/** Pretty-print a backup document for download. */
export function serializeBackupDocument (document: BackupDocument): string {
	return `${JSON.stringify(document, null, 2)}\n`
}

/**
 * Parse and validate an untrusted backup string.
 * Rejects oversized payloads, unsupported versions, and malformed input.
 */
export function parseBackupDocument (rawText: string): BackupParseResult {
	if (typeof rawText !== 'string') {
		return { status: 'invalid', errors: ['Backup must be text'] }
	}
	if (utf8ByteLength(rawText) > MAX_BACKUP_BYTES) {
		return { status: 'too_large' }
	}

	let parsed: unknown
	try {
		parsed = JSON.parse(rawText)
	} catch {
		return { status: 'invalid', errors: ['Backup is not valid JSON'] }
	}

	const sanitized = sanitizeJsonValue(parsed)
	if (!sanitized.ok) {
		return { status: 'invalid', errors: sanitized.errors }
	}
	const value = sanitized.value
	if (!value || typeof value !== 'object' || Array.isArray(value)) {
		return { status: 'invalid', errors: ['Backup root must be an object'] }
	}
	const record = value as Record<string, unknown>

	if (record.formatId !== BACKUP_FORMAT_ID) {
		return {
			status: 'invalid',
			errors: [`Unknown backup formatId: ${String(record.formatId)}`],
		}
	}
	if (typeof record.formatVersion !== 'number') {
		return {
			status: 'invalid',
			errors: ['formatVersion must be a number'],
		}
	}
	if (record.formatVersion !== BACKUP_FORMAT_VERSION) {
		return {
			status: 'unsupported_version',
			version: record.formatVersion,
		}
	}
	if (typeof record.exportedAt !== 'string' || !record.exportedAt) {
		return {
			status: 'invalid',
			errors: ['exportedAt must be a non-empty string'],
		}
	}
	if (!record.schedule || typeof record.schedule !== 'object') {
		return {
			status: 'invalid',
			errors: ['schedule is required'],
		}
	}

	// Prefer nested schedule.overrides; top-level overrides may mirror them.
	const scheduleRaw = { ...(record.schedule as Record<string, unknown>) }
	if ('overrides' in record && record.overrides !== undefined) {
		const topLevel = record.overrides
		const topLevelIsMap =
			typeof topLevel === 'object' &&
			topLevel !== null &&
			!Array.isArray(topLevel)
		if (!topLevelIsMap) {
			// Do not ignore a malformed top-level overrides field — reject.
			return {
				status: 'invalid',
				errors: [
					'overrides must be a plain object map of assignment-date overrides',
				],
			}
		}
		// Explicit top-level overrides win when present (format contract).
		scheduleRaw.overrides = topLevel
	}

	const workspaceResult = parsePersistedWorkspace(scheduleRaw)
	if (!workspaceResult.ok) {
		return { status: 'invalid', errors: workspaceResult.errors }
	}

	const document: BackupDocument = {
		formatId: BACKUP_FORMAT_ID,
		formatVersion: BACKUP_FORMAT_VERSION,
		exportedAt: record.exportedAt,
		schedule: workspaceResult.workspace,
		overrides: workspaceResult.workspace.overrides,
	}
	return {
		status: 'ok',
		document,
		preview: buildPreview(document.schedule, document.exportedAt),
	}
}

/** Trigger a browser download of the backup JSON (client-only). */
export function downloadBackupJson (
	backup: BackupDocument,
	filename = 'first-calc-shift-work-backup.json',
): void {
	if (typeof window === 'undefined') {
		return
	}
	const text = serializeBackupDocument(backup)
	const blob = new Blob([text], { type: 'application/json;charset=utf-8' })
	const url = URL.createObjectURL(blob)
	const anchor = window.document.createElement('a')
	anchor.href = url
	anchor.download = filename
	anchor.rel = 'noopener'
	window.document.body.appendChild(anchor)
	anchor.click()
	anchor.remove()
	URL.revokeObjectURL(url)
}
