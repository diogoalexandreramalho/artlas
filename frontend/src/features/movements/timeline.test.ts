import { describe, expect, it } from 'vitest';

import { placeMovements } from '@/features/movements/timeline';
import type { Movement } from '@/features/movements/types';

const mv = (name: string, start_year: number, end_year: number): Movement => ({
  name,
  slug: name.toLowerCase(),
  start_year,
  end_year,
  blurb: '',
  hero: null,
  artists: [],
  artworks: [],
  artwork_count: 0,
});

describe('placeMovements', () => {
  it('stacks overlapping movements into separate lanes', () => {
    const { placed, lanes } = placeMovements([mv('A', 1600, 1750), mv('B', 1600, 1700)], 1);
    expect(placed.map((p) => p.lane)).toEqual([0, 1]);
    expect(lanes).toBe(2);
  });

  it('reuses a lane once the previous movement has ended', () => {
    const { placed } = placeMovements([mv('A', 1400, 1500), mv('B', 1500, 1600)], 1);
    expect(placed.map((p) => p.lane)).toEqual([0, 0]);
  });

  it('keeps a lane busy for the label width even when the bar is short', () => {
    // B starts 1% after A ends, but A's label spans 30% of the timeline.
    const { placed } = placeMovements([mv('A', 1000, 1010), mv('B', 1011, 2000)], 30);
    expect(placed.map((p) => p.lane)).toEqual([0, 1]);
  });

  it('places start and end as percentages of the full span', () => {
    const { placed } = placeMovements([mv('A', 1000, 1500), mv('B', 1500, 2000)], 1);
    expect(placed[1].startPct).toBe(50);
    expect(placed[1].endPct).toBe(100);
  });
});
