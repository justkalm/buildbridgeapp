import { describe, expect, it } from 'vitest';
import { formatLocation, normalizeLocation } from './location';

describe('formatLocation', () => {
  it('joins area and city', () => {
    expect(formatLocation('Bandra', 'Mumbai')).toBe('Bandra, Mumbai');
  });
  it('does not repeat the city when the area already names it', () => {
    expect(formatLocation('CSMT Mumbai', 'Mumbai')).toBe('CSMT Mumbai');
    expect(formatLocation('Navi Mumbai', 'mumbai')).toBe('Navi Mumbai');
  });
  it('copes with a blank part', () => {
    expect(formatLocation('', 'Mumbai')).toBe('Mumbai');
    expect(formatLocation('Worli', '')).toBe('Worli');
    expect(formatLocation('', '')).toBe('Location not set');
  });
});

describe('normalizeLocation', () => {
  it('folds common misspellings into one place', () => {
    expect(normalizeLocation('Mazgaon')).toBe('Mazagaon');
    expect(normalizeLocation(' andehri ')).toBe('Andheri');
    expect(normalizeLocation('Andehri east')).toBe('Andheri East');
    expect(normalizeLocation('Mumbai Andheri East')).toBe('Andheri East');
    expect(normalizeLocation('bombay')).toBe('Mumbai');
  });
  it('leaves real places alone', () => {
    expect(normalizeLocation('Mazagaon')).toBe('Mazagaon');
    expect(normalizeLocation('Bombay Central')).toBe('Bombay Central');
  });
});
