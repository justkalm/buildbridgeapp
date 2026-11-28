import { describe, expect, it } from 'vitest';
import { tradeTypesField } from './project-validation';
import { ALL_SPECIALITIES, MAX_OTHER_PER_CONTRACTOR, TRADES, makeOtherSpeciality } from './trade-types';

describe('tradeTypesField', () => {
  it('accepts every speciality in the list at once (no 80 limit)', () => {
    expect(ALL_SPECIALITIES.length).toBeGreaterThan(80);
    expect(tradeTypesField().safeParse(ALL_SPECIALITIES).success).toBe(true);
  });
  it('accepts every speciality plus the maximum of typed-in ones', () => {
    const own = Array.from({ length: MAX_OTHER_PER_CONTRACTOR }, (_, i) => makeOtherSpeciality(TRADES[0].trade, `Own work ${i + 1}`));
    expect(tradeTypesField().safeParse([...ALL_SPECIALITIES, ...own]).success).toBe(true);
  });
  it('still rejects values that are not in the list', () => {
    expect(tradeTypesField().safeParse(['Not a real speciality']).success).toBe(false);
  });
});
