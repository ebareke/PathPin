/**
 * Note categories. Keys are stable identifiers stored in the database;
 * display labels live in the i18n catalogs (categories.<key>).
 */
export const CATEGORY_KEYS = [
  'parking',
  'entrance',
  'transit',
  'wifi',
  'workspace',
  'food',
  'shopping',
  'home',
  'health',
  'other',
] as const;

export type CategoryKey = (typeof CATEGORY_KEYS)[number];

export const DEFAULT_CATEGORY: CategoryKey = 'other';

/** Emoji glyph per category, used as a lightweight icon. */
export const CATEGORY_GLYPHS: Record<CategoryKey, string> = {
  parking: '🅿️',
  entrance: '🚪',
  transit: '🚇',
  wifi: '📶',
  workspace: '💼',
  food: '🍽️',
  shopping: '🛍️',
  home: '🏠',
  health: '🏥',
  other: '📍',
};

/**
 * Keyword hints (lowercase, accent-stripped) for category auto-suggestion —
 * the PRD's "context recognition". English, French, Spanish, German, Dutch
 * and Chinese, matching the app's UI languages.
 */
const CATEGORY_HINTS: Record<CategoryKey, string[]> = {
  parking: [
    'parking', 'parked', 'car ', 'garage', 'lot ', 'level p', 'spot',
    'stationnement', 'gare ', 'voiture', 'etage p', 'place ',
    'aparcamiento', 'estacionamiento', 'coche', 'plaza ',
    'parkplatz', 'parkhaus', 'auto ', 'ebene',
    'parkeerplaats', 'parkeergarage',
    '停车', '车位', '停車',
  ],
  entrance: [
    'entrance', 'door', 'gate', 'buzzer', 'code', 'lobby', 'intercom',
    'entree', 'porte', 'portail', 'interphone',
    'entrada', 'puerta', 'portal', 'portero',
    'eingang', 'tur ', 'tor ', 'klingel',
    'ingang', 'deur', 'poort',
    '入口', '大门', '门禁', '门铃',
  ],
  transit: [
    'metro', 'subway', 'bus', 'train', 'tram', 'platform', 'exit', 'station',
    'sortie', 'quai', 'correspondance',
    'salida', 'anden', 'estacion',
    'bahn', 'ausgang', 'gleis', 'haltestelle',
    'uitgang', 'spoor', 'halte',
    '地铁', '出口', '站台', '公交', '车站',
  ],
  wifi: [
    'wifi', 'wi-fi', 'password', 'network', 'internet', 'ssid',
    'mot de passe', 'reseau',
    'contrasena', 'red ',
    'passwort', 'netzwerk', 'wlan',
    'wachtwoord', 'netwerk',
    '密码', '网络', '无线',
  ],
  workspace: [
    'desk', 'office', 'coworking', 'meeting', 'study', 'quiet', 'outlet', 'plug',
    'bureau', 'travail', 'prise', 'calme', 'bibliotheque',
    'oficina', 'trabajo', 'enchufe', 'tranquilo', 'biblioteca',
    'buro ', 'arbeitsplatz', 'steckdose', 'ruhig', 'bibliothek',
    'kantoor', 'werkplek', 'stopcontact', 'rustig', 'bibliotheek',
    '办公', '工位', '插座', '安静', '图书馆',
  ],
  food: [
    'restaurant', 'cafe', 'coffee', 'lunch', 'menu', 'food', 'bakery',
    'boulangerie', 'midi', 'terrasse',
    'comida', 'almuerzo', 'panaderia',
    'essen', 'mittag', 'backerei', 'imbiss',
    'eten', 'bakkerij', 'koffie',
    '餐厅', '咖啡', '午餐', '美食', '面包',
  ],
  shopping: [
    'shop', 'store', 'market', 'mall', 'sale', 'pharmacy', 'grocery',
    'magasin', 'marche', 'pharmacie', 'epicerie', 'solde',
    'tienda', 'mercado', 'farmacia', 'rebaja',
    'laden', 'geschaft', 'markt', 'apotheke', 'angebot',
    'winkel', 'markt', 'apotheek', 'korting',
    '商店', '超市', '药店', '打折', '市场',
  ],
  home: [
    'home', 'house', 'apartment', 'mailbox', 'key', 'storage', 'locker',
    'maison', 'appartement', 'boite aux lettres', 'cle', 'casier',
    'casa', 'apartamento', 'buzon', 'llave', 'trastero',
    'wohnung', 'zuhause', 'briefkasten', 'schlussel', 'keller',
    'huis', 'appartement', 'brievenbus', 'sleutel', 'berging',
    '家', '公寓', '钥匙', '信箱', '储物',
  ],
  health: [
    'doctor', 'clinic', 'hospital', 'dentist', 'appointment', 'gym',
    'medecin', 'clinique', 'hopital', 'dentiste', 'rendez-vous',
    'medico', 'clinica', 'dentista', 'cita', 'gimnasio',
    'arzt', 'klinik', 'krankenhaus', 'zahnarzt', 'termin',
    'dokter', 'kliniek', 'ziekenhuis', 'tandarts', 'afspraak',
    '医生', '医院', '诊所', '牙医', '预约', '健身',
  ],
  other: [],
};

/** Lowercase + strip combining accents; keeps CJK characters intact. */
function normalize(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Suggest a category from free text. Falls back to 'other'. */
export function suggestCategory(text: string): CategoryKey {
  const norm = ` ${normalize(text)} `;
  for (const key of CATEGORY_KEYS) {
    if (key === 'other') continue;
    for (const hint of CATEGORY_HINTS[key]) {
      if (norm.includes(hint)) return key;
    }
  }
  return DEFAULT_CATEGORY;
}
