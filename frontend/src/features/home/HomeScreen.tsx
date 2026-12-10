import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { ApiError, request } from '@/lib/api';
import { Icon } from '@/components/Icon';
import { SmartImg } from '@/components/SmartImg';
import { displayNameFromEmail } from '@/features/auth/displayName';
import { ArtworkTile } from '@/features/artwork/ArtworkTile';
import { ART_FACTS } from '@/features/home/facts';
import type { CitySummary } from '@/features/home/types';
import { SearchBar } from '@/features/search/SearchBar';
import type { Artwork } from '@/features/search/types';
import { useWishlist } from '@/features/wishlist/useWishlist';
import type { WishlistItem } from '@/features/wishlist/types';

const SALON_SIZE = 12;

/** Home page (Artlas Design "Home B"): headline + search, a salon wall of
 * random framed works, a "Did you know?" band, then your trip (signed in) or
 * the top cities (signed out). Full-width route — sections set their own
 * padding and max width. */
export function HomeScreen() {
  const { user } = useWishlist();

  return (
    <div>
      <section className="px-10 py-[110px] text-center">
        <h1 className="display mx-auto my-0 text-display-hero" style={{ lineHeight: 1.1 }}>
          Find the <span className="text-accent">art</span> you love,
          <br />
          see where it <span className="text-accent">lives</span>.
        </h1>
        <div className="mx-auto mt-12 max-w-[620px] text-left">
          <SearchBar />
        </div>
      </section>

      <SalonWall />
      <FactSection />
      {user ? <TripSection /> : <CitiesSection />}
    </div>
  );
}

// ── Salon wall ──────────────────────────────────────────────────────────────

function SalonWall() {
  const navigate = useNavigate();
  const { user, isSaved, toggle } = useWishlist();

  // A fresh random hang on every page load; stable while you browse around.
  const works = useQuery<Artwork[]>({
    queryKey: ['artworks', 'random', SALON_SIZE],
    queryFn: () =>
      request<Artwork[]>(`/artworks/random?limit=${SALON_SIZE}`, { auth: false }),
    staleTime: Infinity,
  });

  const save = (artwork: Artwork) =>
    user ? toggle(artwork) : navigate(`/login?next=${encodeURIComponent('/')}`);

  return (
    <section className="px-10 pb-20">
      <div className="salon-wall mx-auto max-w-[1280px]">
        {works.data?.map((w) => (
          <ArtworkTile key={w.id} artwork={w} onSave={() => save(w)} saved={isSaved(w.id)} />
        ))}
      </div>
    </section>
  );
}

// ── Did you know? ───────────────────────────────────────────────────────────

function shuffled<T>(list: T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const factArtwork = (slug: string) => ({
  queryKey: ['artwork', slug],
  queryFn: () => request<Artwork>(`/artworks/${slug}`, { auth: false }),
  retry: false,
  staleTime: Infinity,
});

function FactSection() {
  const queryClient = useQueryClient();
  const [facts] = useState(() => shuffled(ART_FACTS));
  const [i, setI] = useState(0);
  const fact = facts[i % facts.length];
  const work = useQuery<Artwork, ApiError>(factArtwork(fact.slug));

  // Facts whose artwork isn't in the catalogue (404) are skipped. Stop after
  // one full lap so an empty catalogue can't loop forever.
  useEffect(() => {
    if (work.isError && i < facts.length * 2) setI((n) => n + 1);
  }, [work.isError, i, facts.length]);

  // Warm the next fact so "Another fact" swaps instantly.
  useEffect(() => {
    void queryClient.prefetchQuery(factArtwork(facts[(i + 1) % facts.length].slug));
  }, [i, facts, queryClient]);

  if (!work.data) return null;

  return (
    <section className="mb-[110px] flex h-[600px] items-center overflow-hidden bg-accent px-10 text-on-accent">
      <div
        className="mx-auto grid w-full max-w-[1280px] items-center gap-20"
        style={{ gridTemplateColumns: 'minmax(0, 7fr) minmax(0, 3fr)' }}
      >
        <div>
          <div className="mb-5 flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-on-accent" aria-hidden />
            <span className="eyebrow !text-on-accent">Did you know?</span>
          </div>
          <p
            key={fact.slug}
            className="fact-in m-0 max-w-[820px] font-display leading-[1.2] text-on-accent"
            style={{ fontSize: 'clamp(28px, 3vw, 40px)', textWrap: 'pretty' }}
          >
            {fact.text}
          </p>
          <div className="mt-8 flex gap-3">
            <Link
              to={`/artworks/${work.data.slug}`}
              className="btn btn-sm border-on-accent bg-on-accent text-accent"
            >
              See the painting
            </Link>
            <button
              type="button"
              onClick={() => setI((n) => n + 1)}
              className="btn btn-sm bg-transparent text-on-accent hover:bg-white/10"
            >
              <FactCardsIcon />
              Another fact
            </button>
          </div>
        </div>
        <div key={work.data.id} className="fact-in">
          <ArtworkTile artwork={work.data} />
        </div>
      </div>
    </section>
  );
}

function FactCardsIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="3" y="7" width="11" height="14" rx="2" transform="rotate(-12 8.5 14)" />
      <rect
        x="10"
        y="4"
        width="11"
        height="14"
        rx="2"
        transform="rotate(10 15.5 11)"
        fill="currentColor"
        fillOpacity="0.25"
      />
    </svg>
  );
}

// ── Your trip (signed in) ───────────────────────────────────────────────────

type TripCity = { city: string; country: string | null; works: Artwork[]; museums: Set<number> };

function groupByCity(items: WishlistItem[]): TripCity[] {
  const byCity = new Map<string, TripCity>();
  for (const { artwork } of items) {
    const m = artwork.museum;
    if (!m?.city) continue;
    const c = byCity.get(m.city) ?? {
      city: m.city,
      country: m.country,
      works: [],
      museums: new Set<number>(),
    };
    c.works.push(artwork);
    c.museums.add(m.id);
    byCity.set(m.city, c);
  }
  return [...byCity.values()].sort((a, b) => b.works.length - a.works.length);
}

function TripSection() {
  const { user, items } = useWishlist();
  const cities = useMemo(() => groupByCity(items), [items]);
  const firstName = user ? displayNameFromEmail(user.email).split(' ')[0] : '';
  const n = items.length;

  return (
    <section className="bg-surface px-10 pb-[110px] pt-24">
      <div
        className="mx-auto grid max-w-[1280px] items-start gap-16"
        style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.4fr)' }}
      >
        <div>
          <div className="eyebrow mb-3.5">Your trip, {firstName}</div>
          {n ? (
            <h2 className="display m-0 text-display-l" style={{ lineHeight: 1.05 }}>
              You&apos;ve saved{' '}
              <span className="text-accent">
                {n} {n === 1 ? 'work' : 'works'}
              </span>{' '}
              across{' '}
              <span className="text-accent">
                {cities.length} {cities.length === 1 ? 'city' : 'cities'}
              </span>
              .
            </h2>
          ) : (
            <h2 className="display m-0 text-display-l" style={{ lineHeight: 1.05 }}>
              Save the works you love to <span className="text-accent">plan a trip</span>.
            </h2>
          )}
          <p className="mb-7 mt-5 max-w-[420px] text-base leading-relaxed text-ink-2">
            {n
              ? 'Your itinerary groups them by city, so you can see which museums to visit together.'
              : 'Tap the heart on any work to save it. Artlas groups your saves by city so you can plan where to go.'}
          </p>
          <Link to={n ? '/wishlist' : '/map'} className="btn btn-primary">
            {n ? 'See your itinerary' : 'Open the map'} <Icon.arrow />
          </Link>
        </div>

        {n > 0 && (
          <div className="museum-list">
            {cities.map((c) => (
              <Link key={c.city} to="/wishlist" className="museum-row">
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="museum-row-name">{c.city}</span>
                  <span className="museum-row-meta">
                    {c.museums.size} {c.museums.size === 1 ? 'museum' : 'museums'}
                    {c.country && ` · ${c.country}`}
                  </span>
                </div>
                <div className="flex">
                  {c.works.slice(0, 4).map((w, idx) => (
                    <div
                      key={w.id}
                      className="h-[50px] w-10 overflow-hidden rounded-[3px] border-2 border-bg bg-bg"
                      style={{ marginLeft: idx ? -10 : 0 }}
                    >
                      <SmartImg src={w.image_url} alt="" className="h-full w-full object-cover" />
                    </div>
                  ))}
                </div>
                <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-accent px-2 text-meta font-semibold text-on-accent">
                  {c.works.length}
                </span>
                <Icon.arrow />
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// ── Explore by city (signed out) ────────────────────────────────────────────

function CitiesSection() {
  const cities = useQuery<CitySummary[]>({
    queryKey: ['cities', 4],
    queryFn: () => request<CitySummary[]>('/cities?limit=4', { auth: false }),
  });

  return (
    <section className="px-10 pb-[110px] pt-10">
      <div className="mx-auto max-w-[1280px]">
        <div className="mb-8 flex items-end justify-between gap-6">
          <h2 className="display m-0 text-display-l" style={{ lineHeight: 1.05 }}>
            Explore by <span className="text-accent">city</span>
          </h2>
          <Link to="/map" className="btn btn-ghost btn-sm">
            Open the map <Icon.arrow />
          </Link>
        </div>
        <div className="grid grid-cols-4 gap-6">
          {cities.data?.map((c) => (
            <Link
              key={c.city}
              to={`/search?q=${encodeURIComponent(c.city)}`}
              className="city-card"
            >
              <div className="city-card-img">
                <CityImg urls={c.image_urls} />
              </div>
              <div className="flex items-baseline justify-between gap-3 px-1 pt-4">
                <div>
                  <div className="font-display text-2xl text-ink">{c.city}</div>
                  <div className="mt-1 text-[13px] text-ink-3">
                    {c.museum_count} {c.museum_count === 1 ? 'museum' : 'museums'} ·{' '}
                    {c.artwork_count} {c.artwork_count === 1 ? 'work' : 'works'}
                  </div>
                </div>
                <Icon.arrow />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/** First city picture that loads; moves to the next URL when one fails. */
function CityImg({ urls }: { urls: string[] }) {
  const [i, setI] = useState(0);
  const src = urls[i];
  if (!src) return null;
  return (
    <img
      key={src}
      src={src}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setI((n) => n + 1)}
    />
  );
}
