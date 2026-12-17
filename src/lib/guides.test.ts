import { describe, expect, it } from 'vitest';
import { GUIDES, guidesForTrade } from './guides';
import { TRADES } from './trade-types';

const TRADE_NAMES = new Set(TRADES.map((t) => t.trade));

describe('guides', () => {
  it('has unique, URL-safe slugs', () => {
    const slugs = GUIDES.map((g) => g.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });
  it('keeps titles under 60 and Google summaries under 160 characters', () => {
    for (const g of GUIDES) {
      expect(g.title.length, g.slug).toBeLessThanOrEqual(60);
      expect(g.description.length, g.slug).toBeLessThanOrEqual(160);
      expect(g.description.length, g.slug).toBeGreaterThan(80);
    }
  });
  it('only links to trades that exist', () => {
    for (const g of GUIDES) {
      for (const t of [...g.relatedTrades, ...g.sections.flatMap((s) => s.trades ?? [])]) {
        expect(TRADE_NAMES.has(t), `${g.slug}: ${t}`).toBe(true);
      }
    }
  });
  it('uses real dates, updated on or after published', () => {
    for (const g of GUIDES) {
      expect(Number.isNaN(Date.parse(g.published)), g.slug).toBe(false);
      expect(g.updated >= g.published, g.slug).toBe(true);
    }
  });
  it('finds guides for a trade', () => {
    expect(guidesForTrade('Waterproofing & Roofing').map((g) => g.slug)).toContain('waterproofing-in-mumbai-when-to-book');
    expect(guidesForTrade('HVAC & Ventilation').map((g) => g.slug)).toContain('hvac-and-ventilation-in-mumbai-buildings');
  });
});
