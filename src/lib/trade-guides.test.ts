import { describe, expect, it } from 'vitest';
import { TRADES, tradeSlug } from './trade-types';
import { TRADE_GUIDES } from './trade-guides';

describe('trade guides', () => {
  it('has a guide for every trade, and none for trades that do not exist', () => {
    const slugs = TRADES.map((t) => tradeSlug(t.trade)).sort();
    expect(Object.keys(TRADE_GUIDES).sort()).toEqual(slugs);
  });
  it('keeps every Google summary under 160 characters', () => {
    for (const [slug, g] of Object.entries(TRADE_GUIDES)) {
      expect(g.description.length, slug).toBeLessThanOrEqual(160);
      expect(g.description.length, slug).toBeGreaterThan(80);
    }
  });
  it('gives every trade the full set of sections', () => {
    for (const [slug, g] of Object.entries(TRADE_GUIDES)) {
      expect(g.intro.length, slug).toBeGreaterThan(80);
      expect(g.choose.length, slug).toBeGreaterThanOrEqual(3);
      expect(g.ask.length, slug).toBeGreaterThanOrEqual(3);
      expect(g.faqs.length, slug).toBeGreaterThanOrEqual(2);
    }
  });
});
