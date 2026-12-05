// src/lib/return-to.ts
//
// "Bring me back here after I sign in" (5 Dec 2026). A developer who taps
// "Sign up to continue" or "Sign in" on a contractor's profile used to land
// on their dashboard and lose the contractor. Those links now carry
// ?next=/contractors/<slug>, and login and sign-up send a developer there
// afterwards.
//
// Only paths on this site are accepted (no other sites, no "//host" tricks,
// no backslashes), so the link can't be used to send someone elsewhere.

const MAX_LENGTH = 300;

export function safeReturnTo(value: string | null | undefined): string | null {
  if (!value || value.length > MAX_LENGTH) return null;
  if (!value.startsWith('/') || value.startsWith('//')) return null;
  if (/[\\\s]/.test(value)) return null;
  // Never back to the sign-in pages themselves, or to the API.
  if (/^\/(login|signup|api)(\/|\?|$)/.test(value)) return null;
  return value;
}

/** e.g. withReturnTo('/login', '/contractors/abc') -> '/login?next=%2Fcontractors%2Fabc' */
export function withReturnTo(path: string, returnTo: string | null | undefined): string {
  const safe = safeReturnTo(returnTo);
  return safe ? `${path}?next=${encodeURIComponent(safe)}` : path;
}

/** The ?next= of the current address, checked. Browser only. */
export function returnToFromLocation(): string | null {
  if (typeof window === 'undefined') return null;
  return safeReturnTo(new URLSearchParams(window.location.search).get('next'));
}
