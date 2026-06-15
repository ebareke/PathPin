/**
 * On-device geofence reminders (PRD §5/§6 "smart reminders").
 *
 * Entirely local: expo-location registers regions with the OS; when the user
 * enters one, the task below fires a local notification. Nothing leaves the
 * device. Background-location permission is requested only when the user
 * enables their first reminder (progressive disclosure — store-review
 * friendly), and everything degrades gracefully when denied.
 */
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import { listReminderNotes } from '../db/repositories';

const GEOFENCE_TASK = 'pathpin-geofence';

/** Module-level task definition — must run at import time (App.tsx imports this). */
TaskManager.defineTask(GEOFENCE_TASK, async ({ data, error }) => {
  if (error || !data) return;
  const { eventType, region } = data as {
    eventType: Location.GeofencingEventType;
    region: Location.LocationRegion;
  };
  if (eventType !== Location.GeofencingEventType.Enter || !region.identifier) return;

  const noteId = Number(region.identifier.replace('note-', ''));
  const notes = await listReminderNotes();
  const note = notes.find((n) => n.id === noteId);
  if (!note) return;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: note.title,
      body: note.body.slice(0, 120),
      data: { noteId: note.id },
    },
    trigger: null, // fire immediately
  });
});

/** Ask for everything geofencing needs. Returns false if anything is denied. */
export async function ensureGeofencePermissions(): Promise<boolean> {
  const fg = await Location.requestForegroundPermissionsAsync();
  if (fg.status !== 'granted') return false;
  const bg = await Location.requestBackgroundPermissionsAsync();
  if (bg.status !== 'granted') return false;
  const notif = await Notifications.requestPermissionsAsync();
  return notif.granted || notif.ios?.status === Notifications.IosAuthorizationStatus.AUTHORIZED;
}

/**
 * Re-register all geofences from the database. Called after any note with a
 * reminder is created, updated, or deleted. iOS caps regions at 20; we keep
 * the 20 most recently updated.
 */
export async function syncGeofences(): Promise<void> {
  try {
    const notes = (await listReminderNotes()).slice(0, 20);
    const started = await Location.hasStartedGeofencingAsync(GEOFENCE_TASK);
    if (notes.length === 0) {
      if (started) await Location.stopGeofencingAsync(GEOFENCE_TASK);
      return;
    }
    await Location.startGeofencingAsync(
      GEOFENCE_TASK,
      notes.map((n) => ({
        identifier: `note-${n.id}`,
        latitude: n.latitude,
        longitude: n.longitude,
        radius: n.reminderRadiusM ?? 100,
        notifyOnEnter: true,
        notifyOnExit: false,
      })),
    );
  } catch {
    // Geofencing unavailable (Expo Go, denied permission) — reminders are
    // simply inactive; the rest of the app is unaffected.
  }
}
