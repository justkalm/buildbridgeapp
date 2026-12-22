import { describe, expect, it } from 'vitest';
import crypto from 'crypto';
import { hashToken, newLinkToken } from './auth-tokens';

// Email links carry a raw token; only its SHA-256 hash is stored (22 Dec 2026).
describe('email link tokens', () => {
  it('stores a hash that differs from the token in the link', () => {
    const { token, hash } = newLinkToken();
    expect(token).toMatch(/^[0-9a-f]{64}$/);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hash).not.toBe(token);
  });

  it('finds the stored hash again from the token in the link', () => {
    const { token, hash } = newLinkToken();
    expect(hashToken(token)).toBe(hash);
  });

  it('is plain SHA-256, so a database value can be checked by hand', () => {
    expect(hashToken('abc')).toBe(crypto.createHash('sha256').update('abc').digest('hex'));
  });

  it('makes a different token every time', () => {
    expect(newLinkToken().token).not.toBe(newLinkToken().token);
  });

  it('does not accept the stored hash itself as a link token', () => {
    const { hash } = newLinkToken();
    expect(hashToken(hash)).not.toBe(hash);
  });
});
