/**
 * Design tokens. Indigo accent ("pin on a map" feel), generous whitespace,
 * system fonts — quiet chrome so locations and distances carry the weight.
 */
export const colors = {
  background: '#F5F6FA',
  surface: '#FFFFFF',
  border: '#E3E5EE',
  text: '#191B26',
  textMuted: '#6B6F82',
  accent: '#3D4DB7', // indigo — wayfinding, signage
  accentSoft: '#E7EAFB',
  danger: '#B3372F',
  warning: '#9A6B00',
  success: '#1E6B4F',
} as const;

export const spacing = {
  xs: 4,
  s: 8,
  m: 16,
  l: 24,
  xl: 32,
} as const;

export const radii = {
  s: 8,
  m: 12,
  l: 16,
} as const;

export const type = {
  title: { fontSize: 28, fontWeight: '700' as const, color: colors.text },
  h2: { fontSize: 18, fontWeight: '600' as const, color: colors.text },
  body: { fontSize: 16, color: colors.text },
  caption: { fontSize: 13, color: colors.textMuted },
  big: { fontSize: 34, fontWeight: '700' as const, color: colors.text },
} as const;
