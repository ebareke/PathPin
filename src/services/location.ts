import * as Location from 'expo-location';
import { Linking, Platform } from 'react-native';
import type { LatLng } from '../domain/types';

/** Ask for foreground location; returns false if denied. */
export async function ensureForegroundPermission(): Promise<boolean> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === 'granted';
}

/** Current position, balanced accuracy (fast fix, good enough for walking). */
export async function getCurrentPosition(): Promise<LatLng | null> {
  try {
    const pos = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
  } catch {
    return null;
  }
}

export type Unsubscribe = () => void;

/** Watch position changes (every ~2 s / 2 m) for the live Nearby list. */
export async function watchPosition(
  onChange: (pos: LatLng) => void,
): Promise<Unsubscribe> {
  const sub = await Location.watchPositionAsync(
    { accuracy: Location.Accuracy.Balanced, timeInterval: 2000, distanceInterval: 2 },
    (pos) => onChange({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
  );
  return () => sub.remove();
}

/** Watch the compass heading (degrees from true north when available). */
export async function watchHeading(
  onChange: (headingDeg: number) => void,
): Promise<Unsubscribe> {
  const sub = await Location.watchHeadingAsync((h) => {
    const heading = h.trueHeading >= 0 ? h.trueHeading : h.magHeading;
    onChange(heading);
  });
  return () => sub.remove();
}

/**
 * Hand off to the platform maps app — no API key, works offline-queued.
 * Apple Maps on iOS, the geo: handler (Google Maps or any) on Android.
 */
export function openInSystemMaps(target: LatLng, label: string): void {
  const lat = target.latitude.toFixed(6);
  const lng = target.longitude.toFixed(6);
  const name = encodeURIComponent(label || 'PathPin');
  const url =
    Platform.OS === 'ios'
      ? `maps:0,0?q=${name}@${lat},${lng}`
      : `geo:${lat},${lng}?q=${lat},${lng}(${name})`;
  Linking.openURL(url).catch(() => {
    // Last resort: a universal web link.
    Linking.openURL(`https://maps.apple.com/?ll=${lat},${lng}&q=${name}`);
  });
}
