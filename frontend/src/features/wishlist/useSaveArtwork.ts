import { useLocation, useNavigate } from 'react-router-dom';

import type { Artwork } from '@/features/search/types';
import { useWishlist } from '@/features/wishlist/useWishlist';

/** What every heart needs: whether a work is saved, and a toggle that sends
 *  signed-out visitors to /login and brings them back to this page after. */
export function useSaveArtwork() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isSaved, toggle } = useWishlist();

  const save = (artwork: Artwork) => {
    if (user) {
      toggle(artwork);
      return;
    }
    const here = location.pathname + location.search + location.hash;
    navigate(`/login?next=${encodeURIComponent(here)}`);
  };

  return { isSaved, save };
}
