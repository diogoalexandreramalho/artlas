import { describe, expect, it } from 'vitest';

import { relatedWorks } from '@/features/artwork/related';
import type { Movement } from '@/features/movements/types';
import type { Artwork } from '@/features/search/types';

const work = (id: number, artistId: number, year: number | null, movement: string | null) =>
  ({
    id,
    wikidata_id: `Q${id}`,
    title: `Work ${id}`,
    slug: `work-${id}`,
    year,
    kind: 'painting',
    image_url: null,
    artist: {
      id: artistId,
      wikidata_id: `Q${artistId}00`,
      name: `Artist ${artistId}`,
      slug: `artist-${artistId}`,
      birth_year: null,
      death_year: null,
      nationality: null,
      movement,
    },
    museum: null,
  }) satisfies Artwork as Artwork;

const movement = (name: string, artworks: Artwork[]): Movement => ({
  name,
  slug: name.toLowerCase(),
  start_year: 1500,
  end_year: 1600,
  blurb: '',
  hero: null,
  artists: [],
  artworks,
  artwork_count: artworks.length,
});

describe('relatedWorks', () => {
  const current = work(1, 10, 1889, 'Post-Impressionism');

  it('prefers other works by the same artist', () => {
    const other = work(2, 10, 1888, 'Post-Impressionism');
    const r = relatedWorks(current, [current, other], []);
    expect(r).toEqual({ kind: 'artist', works: [other] });
  });

  it('falls back to the same movement, matched case-insensitively', () => {
    const peer = work(3, 11, 1890, 'post-impressionism');
    const r = relatedWorks(current, [current], [
      movement('Post-Impressionism', [current, peer]),
      movement('Cubism', [work(4, 12, 1907, 'Cubism')]),
    ]);
    expect(r.kind).toBe('movement');
    expect(r.works.map((w) => w.id)).toEqual([3]);
  });

  it('falls back to the closest years, skipping the same artist and duplicates', () => {
    const lone = work(1, 10, 1900, null);
    const near = work(5, 13, 1905, 'Fauvism');
    const far = work(6, 14, 1500, 'High Renaissance');
    const mine = work(7, 10, 1901, 'Cubism');
    const r = relatedWorks(lone, [lone], [
      movement('High Renaissance', [far]),
      movement('Fauvism', [near, near]),
      movement('Cubism', [mine]),
    ]);
    expect(r.kind).toBe('era');
    expect(r.works.map((w) => w.id)).toEqual([5, 6]);
  });
});
