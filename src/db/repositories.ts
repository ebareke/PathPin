import { getDb } from './database';
import type { NewNote, Note } from '../domain/types';
import {
  isValidBackupPayload,
  type BackupPayload,
  type NoteBackupRow,
} from '../domain/backup';

export { isValidBackupPayload };
export type { BackupPayload };

function nowIso(): string {
  return new Date().toISOString();
}

interface NoteDbRow {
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

function toNote(r: NoteDbRow): Note {
  return {
    id: r.id,
    title: r.title,
    body: r.body,
    category: r.category,
    latitude: r.latitude,
    longitude: r.longitude,
    reminderRadiusM: r.reminder_radius_m,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export async function listNotes(): Promise<Note[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<NoteDbRow>('SELECT * FROM notes ORDER BY updated_at DESC');
  return rows.map(toNote);
}

export async function getNote(id: number): Promise<Note | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<NoteDbRow>('SELECT * FROM notes WHERE id = ?', id);
  return row ? toNote(row) : null;
}

export async function addNote(n: NewNote): Promise<number> {
  const db = await getDb();
  const now = nowIso();
  const res = await db.runAsync(
    `INSERT INTO notes (title, body, category, latitude, longitude, reminder_radius_m, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    n.title.trim(),
    n.body,
    n.category,
    n.latitude,
    n.longitude,
    n.reminderRadiusM,
    now,
    now,
  );
  return res.lastInsertRowId;
}

export async function updateNote(id: number, n: NewNote): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `UPDATE notes SET title = ?, body = ?, category = ?, latitude = ?, longitude = ?,
       reminder_radius_m = ?, updated_at = ? WHERE id = ?`,
    n.title.trim(),
    n.body,
    n.category,
    n.latitude,
    n.longitude,
    n.reminderRadiusM,
    nowIso(),
    id,
  );
}

export async function deleteNote(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM notes WHERE id = ?', id);
}

/** Notes that have an active geofence reminder. */
export async function listReminderNotes(): Promise<Note[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<NoteDbRow>(
    'SELECT * FROM notes WHERE reminder_radius_m IS NOT NULL',
  );
  return rows.map(toNote);
}

/**
 * The single "my parking" note — the PRD's parking memory is modeled as a
 * regular note with the 'parking' category and a fixed title marker, updated
 * in place by the one-tap action.
 */
export const PARKING_MARKER = '__pathpin_parking__';

export async function getParkingNote(): Promise<Note | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<NoteDbRow>(
    'SELECT * FROM notes WHERE body LIKE ? AND category = ? LIMIT 1',
    `%${PARKING_MARKER}%`,
    'parking',
  );
  return row ? toNote(row) : null;
}

// ---------------------------------------------------------------------------
// Backup support
// ---------------------------------------------------------------------------

export async function dumpAllData(): Promise<BackupPayload> {
  const db = await getDb();
  const notes = await db.getAllAsync<NoteBackupRow>('SELECT * FROM notes');
  return { app: 'pathpin', version: 1, exportedAt: nowIso(), notes };
}

/** Replace all local data with the payload (used by import). */
export async function restoreAllData(payload: BackupPayload): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.execAsync('DELETE FROM notes');
    for (const n of payload.notes) {
      await db.runAsync(
        `INSERT INTO notes (id, title, body, category, latitude, longitude, reminder_radius_m, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        n.id, n.title, n.body, n.category, n.latitude, n.longitude,
        n.reminder_radius_m, n.created_at, n.updated_at,
      );
    }
  });
}
