import type { LatLng } from './types';

/**
 * Great-circle math on the WGS84 sphere (mean radius). Accuracy is well
 * under 0.5 % at city scale — more than enough to walk back to a car.
 */

const EARTH_RADIUS_M = 6_371_008.8;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function toDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/** Haversine distance in meters. */
export function distanceM(a: LatLng, b: LatLng): number {
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * sinLng * sinLng;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Initial bearing from a to b, in degrees clockwise from true north [0, 360). */
export function bearingDeg(a: LatLng, b: LatLng): number {
  const φ1 = toRad(a.latitude);
  const φ2 = toRad(b.latitude);
  const Δλ = toRad(b.longitude - a.longitude);
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

export type Units = 'metric' | 'imperial';

const M_PER_FT = 0.3048;
const M_PER_MI = 1609.344;

/**
 * Human distance: metric "85 m" / "1.2 km", imperial "280 ft" / "0.8 mi".
 * `decimalComma` switches 1.2 → 1,2 for fr/de/es/nl display.
 */
export function formatDistance(
  meters: number,
  units: Units = 'metric',
  decimalComma: boolean = false,
): string {
  let value: string;
  if (units === 'imperial') {
    const feet = meters / M_PER_FT;
    if (feet < 1000) {
      value = `${Math.round(feet)} ft`;
    } else {
      const miles = meters / M_PER_MI;
      value = `${(Math.round(miles * 10) / 10).toFixed(1)} mi`;
    }
  } else if (meters < 1000) {
    value = `${Math.round(meters)} m`;
  } else {
    value = `${(Math.round(meters / 100) / 10).toFixed(1)} km`;
  }
  return decimalComma ? value.replace('.', ',') : value;
}

/** Compass point (N, NE, E, …) for a bearing — used in accessibility labels. */
export function compassPoint(bearing: number): string {
  const points = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return points[Math.round(((bearing % 360) + 360) % 360 / 45) % 8];
}

/**
 * Sort notes by distance from a position, decorating each with distance and
 * bearing. Pure: used by the Nearby screen and unit-tested directly.
 */
export function sortByDistance<T extends LatLng>(
  origin: LatLng,
  items: T[],
): (T & { distanceM: number; bearingDeg: number })[] {
  return items
    .map((item) => ({
      ...item,
      distanceM: distanceM(origin, item),
      bearingDeg: bearingDeg(origin, item),
    }))
    .sort((x, y) => x.distanceM - y.distanceM);
}
