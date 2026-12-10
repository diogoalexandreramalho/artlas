import { ArtworkTile } from '@/features/artwork/ArtworkTile';
import type { Artwork } from '@/features/search/types';
import { useSaveArtwork } from '@/features/wishlist/useSaveArtwork';

type Props = {
  artwork: Artwork;
  /** Override the heart. By default it saves to / removes from the wishlist,
   *  sending signed-out visitors to log in. */
  onSave?: (id: number) => void;
  saved?: boolean;
};

/** Grid item wrapper around `ArtworkTile` for `<ul>` artwork grids.
 * Width comes from the parent grid; give grids `items-start` + a wide gap
 * (`gap-12`) so the frames have room to hang. */
export function ArtworkCard({ artwork, onSave, saved }: Props) {
  const wishlist = useSaveArtwork();
  return (
    <li className="list-none">
      <ArtworkTile
        artwork={artwork}
        onSave={onSave ?? (() => wishlist.save(artwork))}
        saved={saved ?? wishlist.isSaved(artwork.id)}
      />
    </li>
  );
}
