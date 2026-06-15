import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { setLocale, systemLocale, systemUnits, usesDecimalComma, type UiLocale } from '../i18n';
import { loadSettings, saveSettings, DEFAULT_SETTINGS, type AppSettings } from '../services/settings';
import type { Units } from '../domain/geo';

interface AppContextValue {
  settings: AppSettings;
  /** Resolved UI locale after applying the 'system' setting. */
  locale: UiLocale;
  /** Resolved distance units after applying the 'system' setting. */
  units: Units;
  /** Whether the active locale formats decimals with a comma. */
  decimalComma: boolean;
  ready: boolean;
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
  /** Bumps when data changes so screens can refetch. */
  dataVersion: number;
  notifyDataChanged: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function resolveLocale(s: AppSettings): UiLocale {
  return s.language === 'system' ? systemLocale() : s.language;
}

function resolveUnits(s: AppSettings): Units {
  return s.units === 'system' ? systemUnits() : s.units;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);
  const [dataVersion, setDataVersion] = useState(0);

  useEffect(() => {
    loadSettings().then((s) => {
      setSettings(s);
      setLocale(resolveLocale(s));
      setReady(true);
    });
  }, []);

  const value = useMemo<AppContextValue>(() => {
    const locale = resolveLocale(settings);
    setLocale(locale);
    return {
      settings,
      locale,
      units: resolveUnits(settings),
      decimalComma: usesDecimalComma(locale),
      ready,
      dataVersion,
      notifyDataChanged: () => setDataVersion((v) => v + 1),
      updateSettings: async (patch) => {
        const next = { ...settings, ...patch };
        setSettings(next);
        await saveSettings(next);
      },
    };
  }, [settings, ready, dataVersion]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
