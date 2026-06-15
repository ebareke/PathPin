/**
 * Backup payload shape and validation — pure, no database import, so the
 * import/export round-trip stays unit-testable without a native SQLite.
 */

export interface NoteBackupRow {
  id: number;
  title: string;
  body: string;
  category: string;
  latitude: number;
  longitude: number;
  reminder_radius_m: number | null;
  created_at: string;
  updated_at: string;
}

export interface BackupPayload {
  app: 'pathpin';
  version: 1;
  exportedAt: string;
  notes: NoteBackupRow[];
}

/** Validate a parsed backup payload before it touches the database. */
export function isValidBackupPayload(payload: unknown): payload is BackupPayload {
  if (typeof payload !== 'object' || payload === null) return false;
  const p = payload as Record<string, unknown>;
  if (p.app !== 'pathpin' || p.version !== 1 || !Array.isArray(p.notes)) return false;
  return p.notes.every(
    (n) =>
      typeof n === 'object' &&
      n !== null &&
      typeof (n as NoteBackupRow).title === 'string' &&
      typeof (n as NoteBackupRow).latitude === 'number' &&
      typeof (n as NoteBackupRow).longitude === 'number',
  );
}
