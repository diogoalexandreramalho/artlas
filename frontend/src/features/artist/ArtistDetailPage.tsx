import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';

import { ApiError, request } from '@/lib/api';
import { BackLink } from '@/components/BackLink';
import { SectionHeader } from '@/components/sections';
import { ArtworkCard } from '@/features/artwork/ArtworkCard';
import { ArtworkFrame } from '@/features/artwork/ArtworkTile';
import type { ArtistDetail } from '@/features/artist/types';
import { MovementLink } from '@/features/movements/MovementLink';
import { useMovements } from '@/features/movements/useMovements';

export function ArtistDetailPage() {
  const { slug = '' } = useParams();
  const { data, isLoading, error } = useQuery<ArtistDetail, ApiError>({
    queryKey: ['artist', slug],
    queryFn: () => request<ArtistDetail>(`/artists/${encodeURIComponent(slug)}`, { auth: false }),
    enabled: slug.length > 0,
    retry: (n, err) => err.status !== 404 && n < 1,
  });
  const movements = useMovements();

  if (isLoading) return <p className="py-10 text-ink-3">Loading…</p>;
  if (error?.status === 404) return <NotFound slug={slug} />;
  if (error || !data) return <p className="py-10 text-ink-3">Failed to load. Please retry.</p>;

  const works = data.artworks;
  // No portraits in the catalogue yet, so the header hangs their first work.
  const featured = works.find((w) => w.image_url) ?? null;

  const movementKey = data.movement?.toLowerCase();
  const peers = movementKey
    ? (movements.data?.find((m) => m.name.toLowerCase() === movementKey)?.artworks ?? []).filter(
        (w) => w.artist.id !== data.id,
      )
    : [];

  return (
    <div className="pt-5">
      <BackLink />

      <section className="pb-10 pt-8">
        <div
          className="grid items-start gap-12 border-b border-line pb-8"
          style={{ gridTemplateColumns: featured ? '1fr 340px' : '1fr' }}
        >
          <div>
            {data.movement && (
              <MovementLink name={data.movement} className="mb-4 block text-xs font-semibold" />
            )}
            <h1 className="display m-0 text-accent" style={{ fontSize: 'clamp(48px, 7vw, 96px)' }}>
              {data.name}
            </h1>
            {lifeLine(data) && (
              <p className="font-display mb-0 mt-6 max-w-[600px] text-[22px] leading-[1.45] text-ink-2">
                {lifeLine(data)}
              </p>
            )}
          </div>
          {featured && (
            <Link to={`/artworks/${featured.slug}`} aria-label={featured.title}>
              <ArtworkFrame artwork={featured} isStatic loading="eager" />
            </Link>
          )}
        </div>
      </section>

      <section className="pb-15">
        <SectionHeader title="Catalogued works" size={32} />
        {works.length === 0 ? (
          <p className="mt-10 text-ink-3">No artworks indexed yet.</p>
        ) : (
          <ul className="m-0 mt-10 grid grid-cols-4 items-start gap-12 p-0">
            {works.map((w) => (
              <ArtworkCard key={w.id} artwork={w} />
            ))}
          </ul>
        )}
      </section>

      {peers.length > 0 && (
        <section className="pb-15">
          <SectionHeader title="More works of art from the same movement" />
          <ul className="m-0 mt-10 grid grid-cols-4 items-start gap-12 p-0">
            {peers.map((w) => (
              <ArtworkCard key={w.id} artwork={w} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

/** "1853–1890 (37 years)", "Born 1929", or null when we know neither year. */
function lifeLine({ birth_year: born, death_year: died }: ArtistDetail): string | null {
  if (born != null && died != null) return `${born}–${died} (${died - born} years)`;
  if (born != null) return `Born ${born}`;
  if (died != null) return `Died ${died}`;
  return null;
}

function NotFound({ slug }: { slug: string }) {
  return (
    <div className="space-y-2 py-10">
      <h1 className="display text-2xl">Artist not found</h1>
      <p className="text-ink-2">No artist matches "{slug}".</p>
      <Link to="/" className="link-quiet text-sm">
        ← Back to home
      </Link>
    </div>
  );
}
