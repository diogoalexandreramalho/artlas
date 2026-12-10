import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';

import { ApiError, request } from '@/lib/api';
import { BackLink } from '@/components/BackLink';
import { Icon } from '@/components/Icon';
import { ArtworkCard } from '@/features/artwork/ArtworkCard';
import { ArtworkFrame } from '@/features/artwork/ArtworkTile';
import { relatedWorks, type Related } from '@/features/artwork/related';
import type { ArtistDetail } from '@/features/artist/types';
import { MovementLink } from '@/features/movements/MovementLink';
import { useMovements } from '@/features/movements/useMovements';
import type { Artwork } from '@/features/search/types';
import { useSaveArtwork } from '@/features/wishlist/useSaveArtwork';

export function ArtworkDetailPage() {
  const { slug = '' } = useParams();

  const artwork = useQuery<Artwork, ApiError>({
    queryKey: ['artwork', slug],
    queryFn: () => request<Artwork>(`/artworks/${encodeURIComponent(slug)}`, { auth: false }),
    enabled: slug.length > 0,
    retry: (n, err) => err.status !== 404 && n < 1,
  });

  // Related works: the artist's other pieces first, then the movement or era.
  const artist = useQuery<ArtistDetail, ApiError>({
    queryKey: ['artist', artwork.data?.artist.slug],
    queryFn: () =>
      request<ArtistDetail>(`/artists/${encodeURIComponent(artwork.data!.artist.slug)}`, {
        auth: false,
      }),
    enabled: Boolean(artwork.data),
    retry: false,
  });
  const movements = useMovements();

  if (artwork.isLoading) return <p className="py-10 text-ink-3">Loading…</p>;
  if (artwork.error?.status === 404) return <NotFound slug={slug} />;
  if (artwork.error || !artwork.data) {
    return <p className="py-10 text-ink-3">Failed to load. Please retry.</p>;
  }

  const w = artwork.data;
  const related =
    artist.data && movements.data ? relatedWorks(w, artist.data.artworks, movements.data) : null;

  return (
    <div className="pt-5">
      <BackLink />

      <section className="grid gap-16 pb-15 pt-8" style={{ gridTemplateColumns: '1.2fr 1fr' }}>
        {/* Framed artwork */}
        <div>
          <ArtworkFrame artwork={w} isStatic loading="eager" />
        </div>

        {/* Info column */}
        <div>
          <div className="mb-3.5 flex items-center justify-between gap-4">
            {w.artist.movement ? <MovementLink name={w.artist.movement} /> : <span />}
            <ActionButtons artwork={w} />
          </div>
          <h1 className="display m-0" style={{ fontSize: 60 }}>
            {w.title}
          </h1>
          <div className="mt-3.5 text-lg text-ink-2">
            <Link
              to={`/artists/${w.artist.slug}`}
              className="border-b border-line text-ink transition hover:border-ink-3"
              style={{ textDecoration: 'none' }}
            >
              {w.artist.name}
            </Link>
            {w.year && <span className="text-ink-3"> · {w.year}</span>}
          </div>

          {/* Wall label */}
          <dl className="speclist my-8">
            <dt>Kind</dt>
            <dd>{capitalize(w.kind)}</dd>
            {w.year !== null && (
              <>
                <dt>Year</dt>
                <dd>{w.year}</dd>
              </>
            )}
            <dt>Source</dt>
            <dd>
              <a
                className="link-quiet inline-flex items-center gap-1.5"
                href={`https://www.wikidata.org/wiki/${w.wikidata_id}`}
                target="_blank"
                rel="noreferrer"
              >
                Wikidata <Icon.external />
              </a>
            </dd>
          </dl>

          {w.museum && <WhereItLives museum={w.museum} />}
        </div>
      </section>

      {related && related.works.length > 0 && <RelatedSection related={related} artwork={w} />}
    </div>
  );
}

/** Round heart + map buttons beside the movement kicker. */
function ActionButtons({ artwork }: { artwork: Artwork }) {
  const { isSaved, save } = useSaveArtwork();
  const saved = isSaved(artwork.id);
  const label = saved ? 'Saved to wishlist' : 'Save a favourite';

  return (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={() => save(artwork)}
        className={['tip icon-btn', saved ? 'text-accent' : 'text-ink'].join(' ')}
        data-tip={label}
        aria-label={label}
        aria-pressed={saved}
      >
        <Icon.heart filled={saved} />
      </button>
      {artwork.museum && (
        <Link
          to={`/map?museum=${artwork.museum.wikidata_id}`}
          className="tip icon-btn text-ink"
          data-tip="See on the map"
          aria-label="See on the map"
        >
          <Icon.map />
        </Link>
      )}
    </div>
  );
}

function WhereItLives({ museum }: { museum: NonNullable<Artwork['museum']> }) {
  return (
    <div className="flex items-center justify-between gap-6 border-t border-line pt-6">
      <div className="flex min-w-0 items-start gap-3.5">
        <svg
          width="28"
          height="28"
          viewBox="0 0 36 36"
          fill="none"
          className="flex-none"
          aria-hidden="true"
        >
          <path
            d="M18 32s10-8.6 10-16a10 10 0 0 0-20 0c0 7.4 10 16 10 16Z"
            fill="var(--accent)"
          />
          <circle cx="18" cy="16" r="3.4" fill="#ffffff" />
        </svg>
        <div className="min-w-0">
          <div className="eyebrow mb-1">Where it lives</div>
          <Link
            to={`/museums/${museum.wikidata_id}`}
            className="text-[17px] font-semibold text-ink"
            style={{ textDecoration: 'none' }}
          >
            {museum.name}
          </Link>
          <div className="mt-0.5 text-[13px] text-ink-3">
            {[museum.city, museum.country].filter(Boolean).join(', ')}
          </div>
        </div>
      </div>
      <Link to={`/museums/${museum.wikidata_id}`} className="btn btn-ghost btn-sm flex-none">
        See the museum <Icon.arrow />
      </Link>
    </div>
  );
}

function RelatedSection({ related, artwork: w }: { related: Related; artwork: Artwork }) {
  const title =
    related.kind === 'artist' ? (
      <>
        More by <span className="text-accent">{w.artist.name}</span>
      </>
    ) : related.kind === 'movement' ? (
      <>
        More from <span className="text-accent">{w.artist.movement}</span>
      </>
    ) : (
      <>
        More from the <span className="text-accent">same era</span>
      </>
    );

  return (
    <section className="pb-[110px] pt-10">
      <div className="mb-12 flex items-end justify-between gap-6 border-b border-line pb-4">
        <h2 className="display m-0 text-[32px]">{title}</h2>
        {related.kind === 'artist' && (
          <Link to={`/artists/${w.artist.slug}`} className="btn btn-ghost btn-sm">
            See the artist <Icon.arrow />
          </Link>
        )}
      </div>
      <ul className="m-0 grid grid-cols-3 items-start gap-[82px] p-0">
        {related.works.map((a) => (
          <ArtworkCard key={a.id} artwork={a} />
        ))}
      </ul>
    </section>
  );
}

function NotFound({ slug }: { slug: string }) {
  return (
    <div className="space-y-2 py-10">
      <h1 className="display text-2xl">Artwork not found</h1>
      <p className="text-ink-2">No artwork matches "{slug}".</p>
      <Link to="/" className="link-quiet text-sm">
        ← Back to home
      </Link>
    </div>
  );
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
