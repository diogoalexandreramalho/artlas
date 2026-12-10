import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { Icon } from '@/components/Icon';
import { SmartImg } from '@/components/SmartImg';
import type { Artwork } from '@/features/search/types';

export type FrameStyle = 'gilt' | 'carved' | 'black';

// Full class names on purpose: Tailwind only keeps `@layer components` classes
// it can find spelled out in the source, so `frame-${style}` would be purged.
const FRAME_CLASS: Record<FrameStyle, string> = {
  gilt: 'frame-gilt',
  carved: 'frame-carved',
  black: 'frame-black',
};

/** Pick a frame the way a curator might: modern works (1915 on) and ukiyo-e
 * prints get a thin black frame; older paintings get gilt or carved, chosen
 * by a stable hash of the slug so a work always hangs in the same frame. */
export function artFrameFor(artwork: Pick<Artwork, 'slug' | 'year' | 'artist'>): FrameStyle {
  if (/ukiyo/i.test(artwork.artist.movement ?? '')) return 'black';
  if ((artwork.year ?? 1700) >= 1915) return 'black';
  const h = [...artwork.slug].reduce((s, ch) => s + ch.charCodeAt(0), 0);
  return h % 3 === 0 ? 'carved' : 'gilt';
}

type FrameProps = {
  artwork: Artwork;
  /** Static tiles don't lift or zoom on hover (artwork detail hero). */
  isStatic?: boolean;
  loading?: 'lazy' | 'eager';
  children?: ReactNode;
};

/** The artwork hung in its frame. Shared by the linked tile and the detail page. */
export function ArtworkFrame({ artwork, isStatic, loading, children }: FrameProps) {
  return (
    <div
      className={['art-tile', FRAME_CLASS[artFrameFor(artwork)], isStatic && 'art-tile-static']
        .filter(Boolean)
        .join(' ')}
    >
      <div className="art-tile-lip">
        <div className="art-tile-inner">
          {/* Linked tiles already caption the work on the shade, so their
              fallback is a plain dark canvas; the static hero keeps the
              typeset title card. */}
          <SmartImg
            src={artwork.image_url}
            alt={artwork.title}
            title={isStatic ? artwork.title : undefined}
            subtitle={isStatic ? artwork.artist.name : undefined}
            loading={loading}
            style={isStatic ? undefined : { background: 'linear-gradient(135deg, #3a3d52, #1c1d22)' }}
          />
          {children}
        </div>
      </div>
    </div>
  );
}

type TileProps = {
  artwork: Artwork;
  /** Pass a callback to render the heart toggle. Omit for read-only contexts. */
  onSave?: (id: number) => void;
  saved?: boolean;
};

/** Framed artwork tile with the caption on a dark shade (DESIGN.md → ArtworkTile).
 * Hover lifts the frame 4px and zooms the picture; the heart appears on hover
 * and stays once saved. */
export function ArtworkTile({ artwork, onSave, saved = false }: TileProps) {
  const place = artwork.museum
    ? [artwork.museum.name, artwork.museum.city].filter(Boolean).join(', ')
    : undefined;

  return (
    <Link to={`/artworks/${artwork.slug}`} className="block" aria-label={artwork.title}>
      <ArtworkFrame artwork={artwork}>
        <div className="art-tile-shade" />
        {onSave && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onSave(artwork.id);
            }}
            className={['heart-btn absolute right-2.5 top-2.5 z-[2]', saved && 'active']
              .filter(Boolean)
              .join(' ')}
            aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
            aria-pressed={saved}
          >
            <Icon.heart filled={saved} />
          </button>
        )}
        <div className="art-tile-caption">
          <div className="art-tile-title" title={artwork.title}>
            {artwork.title}
          </div>
          <div className="art-tile-meta" title={place}>
            {artwork.artist.name}
          </div>
        </div>
      </ArtworkFrame>
    </Link>
  );
}
