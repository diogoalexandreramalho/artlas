import type { Movement } from '@/features/movements/types';
import type { Artwork } from '@/features/search/types';

export type RelatedKind = 'artist' | 'movement' | 'era';

export type Related = { kind: RelatedKind; works: Artwork[] };

const RELATED_COUNT = 3;
/** Undated works sort as if they were from 1700, like the design does. */
const UNDATED_YEAR = 1700;

/** "More like this" under an artwork, in the design's order of preference:
 *  1. other works by the same artist,
 *  2. else works from the same movement,
 *  3. else the works closest in date by other artists.
 *
 *  `movements` supplies the catalogue for 2 and 3 (each movement carries its
 *  works), so this needs no extra endpoint. */
export function relatedWorks(
  work: Artwork,
  artistWorks: Artwork[],
  movements: Movement[],
): Related {
  const byArtist = artistWorks.filter((w) => w.id !== work.id);
  if (byArtist.length > 0) return { kind: 'artist', works: byArtist.slice(0, RELATED_COUNT) };

  const catalogue = uniqueById(movements.flatMap((m) => m.artworks)).filter(
    (w) => w.id !== work.id,
  );

  const movement = work.artist.movement?.toLowerCase();
  if (movement) {
    const same = catalogue.filter((w) => w.artist.movement?.toLowerCase() === movement);
    if (same.length > 0) return { kind: 'movement', works: same.slice(0, RELATED_COUNT) };
  }

  const year = work.year ?? UNDATED_YEAR;
  const era = catalogue
    .filter((w) => w.artist.id !== work.artist.id)
    .sort(
      (a, b) =>
        Math.abs((a.year ?? UNDATED_YEAR) - year) - Math.abs((b.year ?? UNDATED_YEAR) - year),
    );
  return { kind: 'era', works: era.slice(0, RELATED_COUNT) };
}

function uniqueById(works: Artwork[]): Artwork[] {
  const seen = new Map<number, Artwork>();
  for (const w of works) if (!seen.has(w.id)) seen.set(w.id, w);
  return [...seen.values()];
}
