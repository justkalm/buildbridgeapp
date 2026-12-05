import { describe, expect, it } from 'vitest';
import { safeReturnTo, withReturnTo } from './return-to';

describe('safeReturnTo', () => {
  it('accepts paths on this site', () => {
    expect(safeReturnTo('/contractors/heena-construction')).toBe('/contractors/heena-construction');
    expect(safeReturnTo('/browse?trade=Electrical')).toBe('/browse?trade=Electrical');
  });
  it('refuses other sites and tricks', () => {
    for (const bad of ['https://evil.example', '//evil.example', '/\\evil.example', 'evil', '/ x', '', null, undefined]) {
      expect(safeReturnTo(bad as string)).toBeNull();
    }
  });
  it('refuses the sign-in pages and the API', () => {
    expect(safeReturnTo('/login')).toBeNull();
    expect(safeReturnTo('/signup?next=/x')).toBeNull();
    expect(safeReturnTo('/api/contractors')).toBeNull();
  });
  it('builds links', () => {
    expect(withReturnTo('/login', '/contractors/a')).toBe('/login?next=%2Fcontractors%2Fa');
    expect(withReturnTo('/login', '//evil')).toBe('/login');
  });
});
