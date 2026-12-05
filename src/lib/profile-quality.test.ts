import { describe, expect, it } from 'vitest';
import { profileIssues } from './profile-quality';

describe('profileIssues', () => {
  it('flags what is missing or messy', () => {
    const keys = profileIssues({ name: 'SCHACH ENGINEERS', bio: 'Aluminum formwork supplier', logoUrl: null, projects: [] }).map((i) => i.key);
    expect(keys).toEqual(['short-bio', 'supplier', 'no-projects', 'no-logo', 'name']);
  });
  it('is quiet for a complete profile', () => {
    const bio = Array.from({ length: 50 }, () => 'word').join(' ');
    expect(profileIssues({ name: 'Heena Construction', bio, logoUrl: 'x', projects: [{ imageUrls: ['a', 'b', 'c'] }] })).toEqual([]);
  });
});
