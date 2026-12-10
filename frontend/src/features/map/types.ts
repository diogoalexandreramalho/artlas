import type { Artwork } from '@/features/search/types';

export type MapArtwork = {
  id: number;
  slug: string;
  title: string;
  year: number | null;
  image_url: string | null;
  artist_name: string;
  artist_slug: string;
};

export type MapMuseumResult = {
  id: number;
  wikidata_id: string;
  name: string;
  city: string | null;
  country: string | null;
  latitude: number | null;
  longitude: number | null;
  website: string | null;
  artworks: MapArtwork[];
};

export type MapResponse = {
  museums: MapMuseumResult[];
};

/** A museum we can place on the map, plus the works that match the current
 * mode / spotlight (`hits`). */
export type MapMuseum = MapMuseumResult & {
  lat: number;
  lon: number;
  city: string;
  hits: MapArtwork[];
};

/** "Show me only these works": set from the map search (an artist or a work). */
export type Spotlight = { label: string; ids: Set<number> };

/** Widen a slim map artwork into the app-wide `Artwork` shape, so the shared
 * wishlist cache can show it straight away (the refetch fills in the rest). */
export function toArtwork(w: MapArtwork, m: MapMuseumResult): Artwork {
  return {
    id: w.id,
    wikidata_id: '',
    title: w.title,
    slug: w.slug,
    year: w.year,
    kind: 'painting',
    image_url: w.image_url,
    artist: {
      id: 0,
      wikidata_id: '',
      name: w.artist_name,
      slug: w.artist_slug,
      birth_year: null,
      death_year: null,
      nationality: null,
      movement: null,
    },
    museum: {
      id: m.id,
      wikidata_id: m.wikidata_id,
      name: m.name,
      city: m.city,
      country: m.country,
      latitude: m.latitude,
      longitude: m.longitude,
      website: m.website,
    },
  };
}
