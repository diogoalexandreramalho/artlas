import { Link, NavLink } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';

import { request } from '@/lib/api';
import { Icon } from '@/components/Icon';
import { useAuth } from '@/features/auth/AuthContext';
import { displayNameFromEmail } from '@/features/auth/displayName';
import type { WishlistItem } from '@/features/wishlist/types';

// The wordmark goes home and the heart goes to the wishlist, so the text nav
// only lists places to explore.
const NAV_ITEMS: { to: string; label: string }[] = [
  { to: '/map', label: 'Map' },
  { to: '/movements', label: 'Movements' },
];

/** Sticky top bar (DESIGN.md → Top nav): wordmark · Cal Sans nav · heart + avatar. */
export function TopNav() {
  const { user } = useAuth();

  // Wishlist count for the heart badge. Only fires when logged in.
  const wishlist = useQuery<WishlistItem[]>({
    queryKey: ['wishlist'],
    queryFn: () => request<WishlistItem[]>('/wishlist'),
    enabled: !!user,
  });
  const savedCount = wishlist.data?.length ?? 0;
  const name = user ? displayNameFromEmail(user.email) : '';

  return (
    <header
      className="sticky top-0 z-30 grid items-center border-b border-line-2 bg-bg px-10 py-5"
      style={{ gridTemplateColumns: 'auto 1fr auto', columnGap: 82 }}
    >
      <Link to="/" className="brand inline-flex items-baseline" aria-label="Artlas home">
        <span>Artlas</span>
        <span className="text-accent">.</span>
      </Link>

      <nav className="flex items-center gap-12" aria-label="Main">
        {NAV_ITEMS.map((it) => (
          <NavLink
            key={it.to}
            to={it.to}
            className="relative inline-flex items-center py-1 font-display text-[18px] leading-none tracking-[0.01em] text-ink"
          >
            {({ isActive }) => (
              <>
                {it.label}
                {isActive && (
                  <span
                    aria-hidden
                    className="absolute h-1.5 w-1.5 rounded-full bg-accent"
                    style={{ left: 'calc(100% + 3px)', bottom: 'calc(4px + 0.22em)' }}
                  />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="flex items-center justify-end gap-4">
        <Link
          to="/wishlist"
          data-tip="Saved artworks"
          aria-label={`Saved artworks${savedCount ? ` (${savedCount})` : ''}`}
          className="tip tip-below btn btn-ghost btn-sm h-10 w-10 !p-0"
        >
          <Icon.heart filled={savedCount > 0} />
          {savedCount > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-bg bg-accent px-[5px] text-[11px] font-bold text-on-accent">
              {savedCount}
            </span>
          )}
        </Link>

        {user ? (
          <Link
            to="/profile"
            data-tip={name}
            aria-label={`Profile: ${name}`}
            className="tip tip-below flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-[13px] font-semibold text-on-accent"
          >
            {name[0]?.toUpperCase()}
          </Link>
        ) : (
          <Link to="/login" className="btn btn-primary btn-sm">
            Sign in
          </Link>
        )}
      </div>
    </header>
  );
}
