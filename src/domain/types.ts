/** Core domain types. Coordinates are WGS84 decimal degrees. */

export interface Note {
  id: number;
  title: string;
  body: string;
  category: string;
  latitude: number;
  longitude: number;
  /** Geofence reminder radius in meters, or null when no reminder is set. */
  reminderRadiusM: number | null;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

export interface NewNote {
  title: string;
  body: string;
  category: string;
  latitude: number;
  longitude: number;
  reminderRadiusM: number | null;
}

/** A note decorated with live distance/bearing from the user's position. */
export interface NearbyNote extends Note {
  distanceM: number;
  bearingDeg: number;
}

export interface LatLng {
  latitude: number;
  longitude: number;
}
