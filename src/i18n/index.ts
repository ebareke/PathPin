import { I18n } from 'i18n-js';
import { getLocales } from 'expo-localization';
import en from './en';
import fr from './fr';
import es from './es';
import de from './de';
import nl from './nl';
import zh from './zh';

export const i18n = new I18n({ en, fr, es, de, nl, zh });

// English is the default and the fallback for any unsupported device locale.
i18n.defaultLocale = 'en';
i18n.enableFallback = true;

export type UiLocale = 'en' | 'fr' | 'es' | 'de' | 'nl' | 'zh';

const SUPPORTED_LOCALES: readonly UiLocale[] = ['en', 'fr', 'es', 'de', 'nl', 'zh'];

/** Resolve the device language to a supported UI locale (en fallback). */
export function systemLocale(): UiLocale {
  const lang = getLocales()[0]?.languageCode?.toLowerCase();
  return SUPPORTED_LOCALES.includes(lang as UiLocale) ? (lang as UiLocale) : 'en';
}

/** Device-region distance convention: imperial in the US/Liberia/Myanmar. */
export function systemUnits(): 'metric' | 'imperial' {
  const region = getLocales()[0]?.regionCode?.toUpperCase();
  return region === 'US' || region === 'LR' || region === 'MM' ? 'imperial' : 'metric';
}

/** Whether the active locale writes decimals with a comma (fr/de/es/nl). */
export function usesDecimalComma(locale: UiLocale): boolean {
  return locale === 'fr' || locale === 'de' || locale === 'es' || locale === 'nl';
}

export function setLocale(locale: UiLocale): void {
  i18n.locale = locale;
}

export function t(key: string, options?: Record<string, unknown>): string {
  return i18n.t(key, options);
}
