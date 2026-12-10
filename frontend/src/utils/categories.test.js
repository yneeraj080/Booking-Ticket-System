import { describe, expect, it } from 'vitest';
import { CATEGORIES, categoryLabel, categoryStyle } from './categories.js';

describe('categories', () => {
  it('lists every category the API accepts, in display order', () => {
    expect(CATEGORIES.map((category) => category.value)).toEqual([
      'concert',
      'conference',
      'sports',
      'theatre',
      'comedy',
      'festival',
      'other',
    ]);
  });

  it('gives each category a human label', () => {
    expect(categoryLabel('theatre')).toBe('Theatre');
  });

  it('gives each category its own gradient strip and badge colours', () => {
    expect(categoryStyle('concert').strip).toContain('from-cat-concert-from');
    expect(categoryStyle('concert').badge).toContain('bg-cat-concert-bg');
    expect(categoryStyle('sports').strip).toContain('from-cat-sports-from');
  });

  it('falls back to the "other" style for unknown categories', () => {
    expect(categoryStyle('opera')).toEqual(categoryStyle('other'));
  });
});
