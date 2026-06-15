import { decryptEnvelope, encryptEnvelope, EnvelopeError } from '../src/services/envelope';
import { isValidBackupPayload } from '../src/domain/backup';

/** Deterministic pseudo-random bytes — fine for tests, never for production. */
function fakeRandom(n: number): Uint8Array {
  const out = new Uint8Array(n);
  for (let i = 0; i < n; i++) out[i] = (i * 37 + 11) % 256;
  return out;
}

const payload = JSON.stringify({
  app: 'pathpin',
  version: 1,
  notes: [{ id: 1, title: 'Parking B2', latitude: 45.5, longitude: -73.5 }],
});

describe('backup envelope crypto', () => {
  it('round-trips with the right passphrase', () => {
    const env = encryptEnvelope(payload, 'correct horse battery', fakeRandom);
    expect(decryptEnvelope(env, 'correct horse battery')).toBe(payload);
  });

  it('does not leak plaintext', () => {
    const env = encryptEnvelope(payload, 'secret-passphrase', fakeRandom);
    expect(env).not.toContain('Parking');
  });

  it('rejects a wrong passphrase via MAC check', () => {
    const env = encryptEnvelope(payload, 'right-pass', fakeRandom);
    try {
      decryptEnvelope(env, 'wrong-pass');
      throw new Error('should have thrown');
    } catch (e) {
      expect(e).toBeInstanceOf(EnvelopeError);
      expect((e as EnvelopeError).code).toBe('BAD_PASSPHRASE');
    }
  });

  it('rejects tampered ciphertext', () => {
    const env = JSON.parse(encryptEnvelope(payload, 'pass-12345', fakeRandom));
    const tampered = { ...env, ct: env.ct.slice(0, -4) + 'AAA=' };
    expect(() => decryptEnvelope(JSON.stringify(tampered), 'pass-12345')).toThrow(EnvelopeError);
  });

  it('rejects non-PathPin files', () => {
    expect(() => decryptEnvelope('{"foo":1}', 'x')).toThrow(EnvelopeError);
    expect(() => decryptEnvelope('not json', 'x')).toThrow(EnvelopeError);
  });
});

describe('isValidBackupPayload', () => {
  it('accepts a well-formed payload', () => {
    expect(
      isValidBackupPayload({
        app: 'pathpin',
        version: 1,
        notes: [{ title: 'x', latitude: 1, longitude: 2 }],
      }),
    ).toBe(true);
  });

  it('accepts an empty notes array', () => {
    expect(isValidBackupPayload({ app: 'pathpin', version: 1, notes: [] })).toBe(true);
  });

  it('rejects wrong app, version, or shape', () => {
    expect(isValidBackupPayload({ app: 'pricepulse', version: 1, notes: [] })).toBe(false);
    expect(isValidBackupPayload({ app: 'pathpin', version: 2, notes: [] })).toBe(false);
    expect(isValidBackupPayload({ app: 'pathpin', version: 1, notes: 'nope' })).toBe(false);
    expect(isValidBackupPayload(null)).toBe(false);
    expect(isValidBackupPayload({ app: 'pathpin', version: 1, notes: [{ title: 'x' }] })).toBe(false);
  });
});
