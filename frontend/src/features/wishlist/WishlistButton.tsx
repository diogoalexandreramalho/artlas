import { Link, useLocation } from 'react-router-dom';

import { Icon } from '@/components/Icon';
import type { Artwork } from '@/features/search/types';
import { useWishlist } from '@/features/wishlist/useWishlist';

/** Save / unsave button on the artwork detail page.
 *
 * - Logged out → ghost "Log in to save" link with `?next=` return.
 * - Not saved → primary (ink) "Save to wishlist".
 * - Saved → ghost "Saved to wishlist". */
export function WishlistButton({ artwork }: { artwork: Artwork }) {
  const location = useLocation();
  const { user, authLoading, isSaved, toggle, isPending, isLoading } = useWishlist();

  if (authLoading) return null;

  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search);
    return (
      <Link to={`/login?next=${next}`} className="btn btn-ghost">
        <Icon.heart />
        Log in to save
      </Link>
    );
  }

  const saved = isSaved(artwork.id);
  return (
    <button
      type="button"
      onClick={() => toggle(artwork)}
      disabled={isPending || isLoading}
      className={['btn', saved ? 'btn-ghost' : 'btn-primary'].join(' ')}
      aria-pressed={saved}
    >
      <Icon.heart filled={saved} />
      {saved ? 'Saved to wishlist' : 'Save to wishlist'}
    </button>
  );
}
