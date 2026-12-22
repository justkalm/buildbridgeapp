// src/lib/auth-tokens.ts
//
// One-time tokens for email links: verify email, reset password, claim a
// listing and the admin "set your password" invite (22 Dec 2026).
//
// The raw token only ever goes into the emailed link. The database keeps a
// SHA-256 hash of it, in the same columns as before (emailVerifyToken,
// passwordResetToken), so a leaked database or backup holds no working
// links. A token is 32 random bytes, so a plain fast hash is enough: there
// is nothing to guess, unlike a password.
//
// Every lookup hashes what the browser sent and searches for the hash.

import crypto from 'crypto';

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/** A new random token for a link, and the hash to store for it. */
export function newLinkToken(): { token: string; hash: string } {
  const token = crypto.randomBytes(32).toString('hex');
  return { token, hash: hashToken(token) };
}
