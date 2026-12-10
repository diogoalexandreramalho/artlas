import { Link, useNavigate } from 'react-router-dom';

import { Icon } from '@/components/Icon';
import { SmartImg } from '@/components/SmartImg';
import type { MapMuseum } from '@/features/map/types';
import { toArtwork } from '@/features/map/types';
import { useWishlist } from '@/features/wishlist/useWishlist';

/** Right-hand panel for the selected museum: where it is, how to get there,
 * and the works it holds. When a spotlight or "My favourites" is on, the
 * matching works come first and the rest are dimmed. */
export function MuseumPanel({
  museum,
  filtered,
  onClose,
}: {
  museum: MapMuseum;
  /** True when a spotlight or trip mode narrows the works. */
  filtered: boolean;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const { user, isSaved, toggle } = useWishlist();
  const hitIds = new Set(museum.hits.map((w) => w.id));
  const works = filtered
    ? [...museum.hits, ...museum.artworks.filter((w) => !hitIds.has(w.id))]
    : museum.artworks;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${museum.lat},${museum.lon}`;

  return (
    <aside className="map-panel absolute bottom-5 right-5 top-5 z-20 flex w-[380px] flex-col overflow-hidden">
      <div className="border-b border-line-2 p-6">
        <div className="flex items-center justify-between">
          <div className="eyebrow">
            {museum.city}
            {museum.country && `, ${museum.country}`}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex text-ink-3 hover:text-ink"
            aria-label="Close museum panel"
          >
            <Icon.close />
          </button>
        </div>
        <h2 className="display mb-0 mt-2.5 text-[28px]" style={{ lineHeight: 1.05 }}>
          {museum.name}
        </h2>
        <div className="mt-[18px] flex gap-2">
          <a className="btn btn-primary btn-sm" href={directions} target="_blank" rel="noopener noreferrer">
            Directions <Icon.external />
          </a>
          <Link className="btn btn-ghost btn-sm" to={`/museums/${museum.wikidata_id}`}>
            Museum page <Icon.arrow />
          </Link>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="map-label mb-2.5 px-2">
          {filtered
            ? `${museum.hits.length} of ${museum.artworks.length} works match`
            : `${museum.artworks.length} ${museum.artworks.length === 1 ? 'work' : 'works'} catalogued`}
        </div>
        {works.map((w) => {
          const saved = isSaved(w.id);
          return (
            <Link
              key={w.id}
              to={`/artworks/${w.slug}`}
              className="flex items-center gap-3 rounded-md p-2 hover:bg-bg-2"
              style={{ opacity: filtered && !hitIds.has(w.id) ? 0.45 : 1 }}
            >
              <div className="h-[60px] w-12 shrink-0 overflow-hidden rounded-sm bg-bg">
                <SmartImg src={w.image_url} alt="" className="h-full w-full object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-display text-[15px] leading-tight text-ink">{w.title}</div>
                <div className="mt-0.5 text-[11px] text-ink-3">
                  {w.artist_name}
                  {w.year && ` · ${w.year}`}
                </div>
              </div>
              <button
                type="button"
                className={['heart-btn shrink-0', saved && 'active'].filter(Boolean).join(' ')}
                style={{ width: 30, height: 30 }}
                aria-label={saved ? 'Remove from favourites' : 'Save to favourites'}
                aria-pressed={saved}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (user) toggle(toArtwork(w, museum));
                  else navigate(`/login?next=${encodeURIComponent(`/map?museum=${museum.wikidata_id}`)}`);
                }}
              >
                <Icon.heart filled={saved} />
              </button>
            </Link>
          );
        })}
      </div>
    </aside>
  );
}
