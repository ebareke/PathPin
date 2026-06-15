/**
 * App settings, persisted in SecureStore (encrypted by the OS keystore).
 * Kept outside SQLite so the biometric gate can read the lock flag before
 * any database is touched.
 */
import * as SecureStore from 'expo-secure-store';

const KEY = 'pathpin.settings.v1';

export interface AppSettings {
  /** UI language. 'system' follows the device locale (en fallback). */
  language: 'system' | 'en' | 'fr' | 'es' | 'de' | 'nl' | 'zh';
  /** Distance units. 'system' = imperial in the US, metric elsewhere. */
  units: 'system' | 'metric' | 'imperial';
  /** Require Face ID / fingerprint / device credential on launch. */
  biometricLock: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'system',
  units: 'system',
  biometricLock: false,
};

export async function loadSettings(): Promise<AppSettings> {
  try {
    const raw = await SecureStore.getItemAsync(KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await SecureStore.setItemAsync(KEY, JSON.stringify(settings));
}
