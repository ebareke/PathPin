import {
  bearingDeg,
  compassPoint,
  distanceM,
  formatDistance,
  sortByDistance,
} from '../src/domain/geo';

// Reference points around Longueuil / Montréal.
const A = { latitude: 45.5234, longitude: -73.5189 };
const B = { latitude: 45.5089, longitude: -73.554 }; // ~3 km SW of A

describe('distanceM (haversine)', () => {
  it('is zero for identical points', () => {
    expect(distanceM(A, A)).toBe(0);
  });

  it('matches a known short distance within 1%', () => {
    // 0.001° of latitude ≈ 111.2 m.
    const d = distanceM({ latitude: 0, longitude: 0 }, { latitude: 0.001, longitude: 0 });
    expect(d).toBeGreaterThan(110);
    expect(d).toBeLessThan(113);
  });

  it('is symmetric', () => {
    expect(distanceM(A, B)).toBeCloseTo(distanceM(B, A), 6);
  });

  it('computes a few-km distance in the expected range', () => {
    const d = distanceM(A, B);
    expect(d).toBeGreaterThan(2500);
    expect(d).toBeLessThan(4500);
  });
});

describe('bearingDeg', () => {
  it('points north when the target is due north', () => {
    expect(bearingDeg({ latitude: 0, longitude: 0 }, { latitude: 1, longitude: 0 })).toBeCloseTo(0, 1);
  });

  it('points east when the target is due east', () => {
    expect(bearingDeg({ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 1 })).toBeCloseTo(90, 1);
  });

  it('points south when the target is due south', () => {
    expect(bearingDeg({ latitude: 0, longitude: 0 }, { latitude: -1, longitude: 0 })).toBeCloseTo(180, 1);
  });

  it('returns a value in [0, 360)', () => {
    const b = bearingDeg(A, B);
    expect(b).toBeGreaterThanOrEqual(0);
    expect(b).toBeLessThan(360);
  });
});

describe('compassPoint', () => {
  it('maps cardinal bearings', () => {
    expect(compassPoint(0)).toBe('N');
    expect(compassPoint(90)).toBe('E');
    expect(compassPoint(180)).toBe('S');
    expect(compassPoint(270)).toBe('W');
    expect(compassPoint(360)).toBe('N');
  });
});

describe('formatDistance', () => {
  it('formats metric meters and kilometers', () => {
    expect(formatDistance(85)).toBe('85 m');
    expect(formatDistance(1234)).toBe('1.2 km');
  });

  it('formats imperial feet and miles', () => {
    expect(formatDistance(30, 'imperial')).toBe('98 ft');
    expect(formatDistance(3000, 'imperial')).toBe('1.9 mi');
  });

  it('applies a decimal comma when requested', () => {
    expect(formatDistance(1234, 'metric', true)).toBe('1,2 km');
  });
});

describe('sortByDistance', () => {
  it('orders items nearest-first and decorates them', () => {
    const items = [
      { id: 1, latitude: 45.53, longitude: -73.52 },
      { id: 2, latitude: 45.5235, longitude: -73.519 }, // basically at A
      { id: 3, latitude: 45.6, longitude: -73.4 },
    ];
    const sorted = sortByDistance(A, items);
    expect(sorted.map((s) => s.id)).toEqual([2, 1, 3]);
    expect(sorted[0]).toHaveProperty('distanceM');
    expect(sorted[0]).toHaveProperty('bearingDeg');
    expect(sorted[0].distanceM).toBeLessThan(sorted[1].distanceM);
  });
});
