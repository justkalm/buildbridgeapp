import { describe, expect, it } from 'vitest';
import { joinList, profileSummary } from './profile-summary';

const base = {
  name: 'Heena Construction', city: 'Mumbai', area: 'Bandra', tradeTypes: ['Marble flooring', 'Granite flooring'],
  yearsInBusiness: 32, teamSizeMin: 20, teamSizeMax: 40, verified: true, projectCount: 4, workedWith: ['R Raheja', 'Ahluwalia'],
};

describe('profileSummary', () => {
  it('writes a factual summary from the data', () => {
    const s = profileSummary(base);
    expect(s[0]).toBe('Heena Construction is a verified Flooring & Tiling contractor based in Bandra, Mumbai, with 32+ years in business.');
    expect(s[1]).toBe('Their work includes Marble flooring and Granite flooring.');
    expect(s[2]).toBe('Their profile shows 4 completed projects, including work for R Raheja and Ahluwalia.');
    expect(s[3]).toBe('Their team is 20 to 40 people.');
    expect(s[4]).toContain('GSTIN has been checked');
  });
  it('leaves out what it does not know', () => {
    const s = profileSummary({ ...base, yearsInBusiness: null, teamSizeMin: null, teamSizeMax: null, projectCount: 0, workedWith: [], verified: false });
    expect(s).toHaveLength(2);
    expect(s[0]).toBe('Heena Construction is a Flooring & Tiling contractor based in Bandra, Mumbai.');
  });
  it('gives several trades their own sentence', () => {
    const s = profileSummary({ ...base, tradeTypes: ['RCC work', 'Terrace waterproofing', 'Aluminium windows', 'Marble flooring'] });
    expect(s[0]).toBe('Heena Construction is a verified contractor based in Bandra, Mumbai, with 32+ years in business.');
    expect(s[1]).toBe('They work across Civil & RCC, Waterproofing & Roofing, Doors & Windows and 1 more trade.');
  });
  it('joins lists naturally', () => {
    expect(joinList(['a'])).toBe('a');
    expect(joinList(['a', 'b', 'c'])).toBe('a, b and c');
  });
});
