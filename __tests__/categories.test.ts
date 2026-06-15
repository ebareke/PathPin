import { suggestCategory, CATEGORY_KEYS, CATEGORY_GLYPHS } from '../src/domain/categories';

describe('suggestCategory', () => {
  it('detects parking in several languages', () => {
    expect(suggestCategory('Parked on level B2')).toBe('parking');
    expect(suggestCategory('Stationnement niveau 3')).toBe('parking');
    expect(suggestCategory('Parkhaus Ebene 2')).toBe('parking');
    expect(suggestCategory('停车场 B2')).toBe('parking');
  });

  it('detects entrance and door codes', () => {
    expect(suggestCategory('Door code 4471')).toBe('entrance');
    expect(suggestCategory("Code d'entrée porte arrière")).toBe('entrance');
  });

  it('detects transit exits', () => {
    expect(suggestCategory('Metro exit 2 toward the museum')).toBe('transit');
    expect(suggestCategory('Sortie 4 du métro')).toBe('transit');
  });

  it('detects wifi notes', () => {
    expect(suggestCategory('WiFi password: hunter2')).toBe('wifi');
    expect(suggestCategory('WLAN Passwort am Tresen')).toBe('wifi');
  });

  it('detects workspaces', () => {
    expect(suggestCategory('Quiet desk with an outlet near the window')).toBe('workspace');
  });

  it('falls back to other for unrelated text', () => {
    expect(suggestCategory('Met a friend here')).toBe('other');
    expect(suggestCategory('')).toBe('other');
  });

  it('has a glyph for every category', () => {
    for (const key of CATEGORY_KEYS) {
      expect(CATEGORY_GLYPHS[key]).toBeTruthy();
    }
  });
});
