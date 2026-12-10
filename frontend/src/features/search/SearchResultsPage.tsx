import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';

import { request } from '@/lib/api';
import { Bucket } from '@/components/sections';
import { ArtworkCard } from '@/features/artwork/ArtworkCard';
import { SearchBar } from '@/features/search/SearchBar';
import type { SearchResults } from '@/features/search/types';

const PER_TYPE = 20;

/** Dedicated `/search?q=...` page. The SearchBar at top mirrors the home hero
 *  and updates the URL on submit. */
export function SearchResultsPage() {
  const [params] = useSearchParams();
  const q = params.get('q') ?? '';

  const search = useQuery<SearchResults>({
    queryKey: ['search', 'page', q, PER_TYPE],
    queryFn: () =>
      request<SearchResults>(
        `/search?q=${encodeURIComponent(q)}&limit_per_type=${PER_TYPE}`,
        { auth: false },
      ),
    enabled: q.length > 0,
  });

  const data = search.data;
  const total = data ? data.artworks.length + data.artists.length + data.museums.length : 0;

  return (
    <div className="pb-15 pt-8">
      <div className="mx-auto max-w-[620px]">
        <SearchBar autoFocus initialQuery={q} />
      </div>

      {total > 0 && (
        <div className="mt-6 flex items-baseline gap-3 border-b border-line pb-3">
          <h1 className="display m-0 text-[36px]">
            {total} result{total === 1 ? '' : 's'} for “<span className="text-accent">{q}</span>”
          </h1>
        </div>
      )}

      {q && data && total === 0 && <NoResults />}

      {data && data.artworks.length > 0 && (
        <Bucket title="Artworks" count={data.artworks.length}>
          <ul className="m-0 grid max-w-[1280px] grid-cols-3 items-start gap-[82px] p-0">
            {data.artworks.map((w) => (
              <ArtworkCard key={w.id} artwork={w} />
            ))}
          </ul>
        </Bucket>
      )}

      {data && data.artists.length > 0 && (
        <Bucket title="Artists" count={data.artists.length}>
          <div className="grid grid-cols-3 gap-4">
            {data.artists.map((a) => (
              <Link
                key={a.id}
                to={`/artists/${a.slug}`}
                className="card flex gap-4 p-5 transition hover:shadow-lift"
              >
                <div className="font-display flex h-14 w-14 flex-none items-center justify-center rounded-full bg-accent-soft text-2xl text-accent-deep">
                  {(a.name.split(' ').slice(-1)[0]?.[0] ?? '?').toUpperCase()}
                </div>
                <div>
                  <div className="font-display text-xl">{a.name}</div>
                  <div className="mt-0.5 text-xs text-ink-3">
                    {a.birth_year ?? '?'}–{a.death_year ?? 'present'}
                    {a.nationality && ` · ${a.nationality}`}
                  </div>
                  {a.movement && <div className="mt-2 text-xs text-ink-2">{a.movement}</div>}
                </div>
              </Link>
            ))}
          </div>
        </Bucket>
      )}

      {data && data.museums.length > 0 && (
        <Bucket title="Museums" count={data.museums.length}>
          <div className="museum-list">
            {data.museums.map((m) => (
              <Link key={m.id} to={`/museums/${m.wikidata_id}`} className="museum-row">
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="museum-row-name">{m.name}</span>
                  <span className="museum-row-meta">
                    {[m.city, m.country].filter(Boolean).join(', ')}
                  </span>
                </div>
                <span className="btn btn-ghost btn-sm self-center">See museum</span>
              </Link>
            ))}
          </div>
        </Bucket>
      )}
    </div>
  );
}

/** Empty state: an empty frame under a magnifying glass. */
function NoResults() {
  return (
    <div className="flex flex-col items-center gap-4 pb-[120px] pt-24 text-center">
      <svg
        width="96"
        height="96"
        viewBox="0 0 96 96"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-accent"
        aria-hidden="true"
      >
        <rect x="10" y="14" width="60" height="70" rx="2" />
        <rect x="20" y="24" width="40" height="50" strokeDasharray="4 5" />
        <circle cx="66" cy="60" r="14" fill="var(--bg)" />
        <path d="m76 70 12 12" />
      </svg>
      <p className="font-display m-0 mt-2 text-[40px] leading-[1.1] text-ink">
        We couldn't find that one.
      </p>
      <p className="m-0 max-w-[440px] text-[17px] leading-normal text-ink-2">
        Try an artist's last name, a movement, or a city.
      </p>
    </div>
  );
}
