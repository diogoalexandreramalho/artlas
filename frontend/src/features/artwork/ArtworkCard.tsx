import { ArtworkTile } from '@/features/artwork/ArtworkTile';
import type { Artwork } from '@/features/search/types';

type Props = {
  artwork: Artwork;
  /** Pass a callback to render the heart toggle. Omit for read-only contexts. */
  onSave?: (id: number) => void;
  saved?: boolean;
};

/** Grid item wrapper around `ArtworkTile` for `<ul>` artwork grids.
 * Width comes from the parent grid; give grids `items-start` + a wide gap
 * (`gap-12`) so the frames have room to hang. */
export function ArtworkCard({ artwork, onSave, saved = false }: Props) {
  return (
    <li className="list-none">
      <ArtworkTile artwork={artwork} onSave={onSave} saved={saved} />
    </li>
  );
}
