/**
 * Phase 5A persistence public surface.
 *
 * Keeps storage / backup concerns out of the pure calculation domain.
 */

export {
	BACKUP_FORMAT_ID,
	BACKUP_FORMAT_VERSION,
	MAX_BACKUP_BYTES,
	MAX_BACKUP_NESTING_DEPTH,
	MAX_BACKUP_STRING_LENGTH,
	PREFS_STORAGE_KEY,
	STORAGE_ENVELOPE_VERSION,
	WORKSPACE_SCHEMA_VERSION,
	WORKSPACE_STORAGE_KEY,
} from './constants'

export type {
	BackupDocument,
	BackupParseResult,
	BackupPreview,
	ConflictStrategy,
	LoadResult,
	PersistedPreferences,
	PersistedWorkspace,
	SaveResult,
	ShiftWorkStorage,
	StorageEnvelope,
} from './types'

export {
	createLocalStorageAdapter,
	createMemoryStorage,
	type BrowserStorageLike,
} from './local-storage-adapter'

export {
	createBackupDocument,
	downloadBackupJson,
	parseBackupDocument,
	serializeBackupDocument,
} from './backup'

export {
	cloneWorkspace,
	parsePersistedWorkspace,
} from './validate-workspace'

export {
	createScheduleId,
	workspaceFromUiState,
	workspacesEqual,
	type CalendarPersistableState,
} from './workspace-from-ui'

export { sanitizeJsonValue, utf8ByteLength } from './sanitize'

export {
	fingerprintWorkspace,
	shouldApplyLoadResult,
	statusFromLoadResult,
	type PersistenceUiStatus,
} from './session'

export {
	formatRestorePatternLabel,
	isResolvedPresetLabel,
	type RestorePreviewLabelInput,
} from './preview-labels'

/** Documented conflict strategy — fail closed with a user-visible banner. */
export const CONFLICT_STRATEGY: import('./types').ConflictStrategy =
	'fail_closed_banner'
