import { I18n } from 'i18n-js';
import en from '../src/i18n/en';
import fr from '../src/i18n/fr';
import es from '../src/i18n/es';
import de from '../src/i18n/de';
import nl from '../src/i18n/nl';
import zh from '../src/i18n/zh';
import { CATEGORY_KEYS } from '../src/domain/categories';

// Built directly (not via src/i18n/index.ts) to avoid the expo-localization
// native import; key parity across catalogs is enforced at compile time by
// `const xx: typeof en`.
const i18n = new I18n({ en, fr, es, de, nl, zh });
i18n.defaultLocale = 'en';
i18n.enableFallback = true;

const LOCALES = ['en', 'fr', 'es', 'de', 'nl', 'zh'] as const;

describe.each(LOCALES)('i18n catalog — %s', (locale) => {
  beforeAll(() => {
    i18n.locale = locale;
  });

  it('renders plain keys', () => {
    for (const key of ['tabs.nearby', 'settings.title', 'lock.unlock', 'edit.save']) {
      const value = i18n.t(key);
      expect(value).toBeTruthy();
      expect(value).not.toMatch(/missing/i);
    }
  });

  it('interpolates placeholders', () => {
    expect(i18n.t('nearby.away', { distance: '120 m' })).toContain('120 m');
    expect(i18n.t('settings.stats', { count: 7 })).toContain('7');
    expect(i18n.t('edit.locationSet', { lat: '45.5', lng: '-73.5' })).toContain('45.5');
  });

  it('has a label for every category key', () => {
    for (const key of CATEGORY_KEYS) {
      const value = i18n.t(`categories.${key}`);
      expect(value).toBeTruthy();
      expect(value).not.toMatch(/missing/i);
    }
  });
});

describe('locale differentiation', () => {
  it('translates the same key differently per language', () => {
    const values = LOCALES.map((l) => {
      i18n.locale = l;
      return i18n.t('tabs.settings');
    });
    // Settings / Réglages / Ajustes / Einstellungen / Instellingen / 设置
    expect(new Set(values).size).toBe(6);
  });
});
