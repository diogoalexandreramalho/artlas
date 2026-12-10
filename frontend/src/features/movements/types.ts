import type { Artist, Artwork } from '@/features/search/types';

/** `GET /movements` row. `artworks` is capped server-side; `artwork_count` is the total. */
export type Movement = {
  name: string;
  slug: string;
  start_year: number;
  end_year: number;
  blurb: string;
  hero: Artwork | null;
  artists: Artist[];
  artworks: Artwork[];
  artwork_count: number;
};
