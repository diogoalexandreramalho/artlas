import { useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';

import { request } from '@/lib/api';
import { ArtworkCard } from '@/features/artwork/ArtworkCard';
import { placeMovements } from '@/features/movements/timeline';
import type { Movement } from '@/features/movements/types';
import type { Artwork } from '@/features/search/types';
import { useWishlist } from '@/features/wishlist/useWishlist';

// Timeline geometry (Artlas Design → Movements). The track is wider than the
// screen and scrolls sideways, so six centuries don't crush together.
const TRACK_W = 4400;
const LABEL_W = 156;
const LANE_H = 96;
const LANE_GAP = 14;
const LABEL_H = 44;
const BAR_GAP = 10;
const BAR_H = 4;
const AXIS_H = 36;
const THUMB_W = 220;
const THUMB_H = 150;
const TICK_EVERY = 50;

/** Scroll offset for in-page jumps: clears the sticky nav. */
const JUMP_OFFSET = 'calc(var(--nav-h) + 9px)';

function scrollToMovement(slug: string) {
  document.getElementById(slug)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function MovementsPage() {
  const { hash } = useLocation();
  const movements = useQuery<Movement[]>({
    queryKey: ['movements'],
    queryFn: () => request<Movement[]>('/movements', { auth: false }),
  });

  const chrono = useMemo(
    () => [...(movements.data ?? [])].sort((a, b) => a.start_year - b.start_year),
    [movements.data],
  );
  const alpha = useMemo(
    () => [...(movements.data ?? [])].sort((a, b) => a.name.localeCompare(b.name)),
    [movements.data],
  );

  // Deep link: /movements#cubism lands on that section once data is in.
  useEffect(() => {
    if (!hash || !movements.data) return;
    const t = window.setTimeout(() => scrollToMovement(decodeURIComponent(hash.slice(1))), 60);
    return () => window.clearTimeout(t);
  }, [hash, movements.data]);

  return (
    <div>
      <section className="mx-auto max-w-[1280px] px-10 pb-7 pt-10">
        <div className="eyebrow mb-3">Across six centuries</div>
        <h1 className="display m-0" style={{ fontSize: 'clamp(40px, 5vw, 64px)', lineHeight: 1.02 }}>
          Movements, in <span className="text-accent">order</span> and{' '}
          <span className="text-accent">after</span>.
        </h1>
        <p className="mt-3.5 max-w-[620px] font-display text-base leading-normal text-ink-2">
          Scroll the timeline to see what came when. Tap a movement to jump down to its artists
          and works.
        </p>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="overflow-x-auto overflow-y-hidden px-10 pb-6 pt-8">
          {chrono.length > 0 && <Timeline movements={chrono} />}
        </div>
        <div className="flex justify-between border-t border-line-2 px-10 py-2.5 text-kicker uppercase tracking-[0.06em] text-ink-3">
          <span>← Scroll the timeline · click a bar to jump</span>
          <span>{chrono.length} movements · alphabetical sections below</span>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-10 pb-2 pt-12">
        <div className="eyebrow mb-[18px]">Jump to a movement</div>
        <div className="flex flex-wrap gap-2">
          {alpha.map((m) => (
            <a
              key={m.slug}
              href={`#${m.slug}`}
              onClick={(e) => {
                e.preventDefault();
                window.history.replaceState(null, '', `#${m.slug}`);
                scrollToMovement(m.slug);
              }}
              className="mv-chip"
            >
              {m.name}
            </a>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-10 pb-20 pt-8">
        {alpha.map((m, i) => (
          <MovementSection key={m.slug} movement={m} first={i === 0} />
        ))}
      </section>
    </div>
  );
}

// ── Timeline ────────────────────────────────────────────────────────────────

function Timeline({ movements }: { movements: Movement[] }) {
  const { placed, lanes, minYear, maxYear } = placeMovements(
    movements,
    (LABEL_W / TRACK_W) * 100,
  );
  const span = Math.max(maxYear - minYear, 1);
  const trackH = lanes * LANE_H;
  const pct = (year: number) => ((year - minYear) / span) * 100;

  const ticks: number[] = [];
  for (let y = Math.ceil(minYear / TICK_EVERY) * TICK_EVERY; y <= maxYear; y += TICK_EVERY) {
    ticks.push(y);
  }

  return (
    <div className="relative" style={{ minWidth: TRACK_W, height: trackH + AXIS_H }}>
      {ticks.map((y) => (
        <div
          key={`grid-${y}`}
          className="absolute top-0 w-px bg-line-2"
          style={{ left: `${pct(y)}%`, bottom: AXIS_H }}
        />
      ))}

      {placed.map(({ movement: m, lane, startPct, endPct }) => {
        const top = lane * LANE_H + LANE_GAP;
        const barTop = top + LABEL_H + BAR_GAP;
        const label = `${m.name} · ${m.start_year}–${m.end_year}`;
        // The top lane has no room above it inside the scroller, so its
        // preview drops below the bar instead.
        const thumbTop = lane === 0 ? LABEL_H + BAR_GAP + BAR_H + 12 : -THUMB_H - 12;
        return (
          <div key={m.slug}>
            {/* Start marker: faint accent line from the top down to the bar. */}
            <div
              className="pointer-events-none absolute top-0 w-px bg-accent opacity-30"
              style={{ left: `${startPct}%`, height: barTop + BAR_H }}
            />
            <button
              type="button"
              className="mv-card absolute z-[2] text-left"
              style={{ left: `${startPct}%`, top, width: LABEL_W, height: LABEL_H }}
              onClick={() => scrollToMovement(m.slug)}
              title={label}
            >
              <span className="mv-card-label block leading-[1.2]">
                <span className="block truncate font-display text-base text-ink">{m.name}</span>
                <span className="mt-1 block text-kicker tracking-[0.02em] text-ink-3">
                  {m.start_year}–{m.end_year}
                </span>
              </span>
              {m.hero && (
                <span
                  className="mv-hover-thumb"
                  style={{ top: thumbTop, width: THUMB_W, height: THUMB_H }}
                >
                  {m.hero.image_url && (
                    <img
                      src={m.hero.image_url}
                      alt=""
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  )}
                  <span className="mv-hover-caption">{m.hero.title}</span>
                </span>
              )}
            </button>
            <button
              type="button"
              aria-label={label}
              title={label}
              onClick={() => scrollToMovement(m.slug)}
              className="absolute cursor-pointer rounded-sm bg-accent transition-colors hover:bg-accent-deep"
              style={{ left: `${startPct}%`, width: `${endPct - startPct}%`, top: barTop, height: BAR_H }}
            />
          </div>
        );
      })}

      <div className="absolute inset-x-0 h-px bg-line" style={{ top: trackH }} />
      {ticks.map((y) => (
        <div
          key={`label-${y}`}
          className="absolute -translate-x-1/2"
          style={{ left: `${pct(y)}%`, top: trackH }}
        >
          <div className="h-2 w-px bg-line" />
          <div className="mt-1.5 text-kicker tracking-[0.04em] text-ink-3">{y}</div>
        </div>
      ))}
    </div>
  );
}

// ── One movement ────────────────────────────────────────────────────────────

function MovementSection({ movement: m, first }: { movement: Movement; first: boolean }) {
  const navigate = useNavigate();
  const { user, isSaved, toggle } = useWishlist();
  const save = (w: Artwork) =>
    user
      ? toggle(w)
      : navigate(`/login?next=${encodeURIComponent(`/movements#${m.slug}`)}`);

  return (
    <div
      id={m.slug}
      className={['py-14', first ? '' : 'border-t border-line'].join(' ')}
      style={{ scrollMarginTop: JUMP_OFFSET }}
    >
      <div className="grid items-start gap-12" style={{ gridTemplateColumns: '280px 1fr' }}>
        <div className="sticky" style={{ top: JUMP_OFFSET }}>
          <div className="eyebrow mb-2.5">
            {m.start_year}–{m.end_year}
          </div>
          <h2 className="display m-0 text-[40px]" style={{ lineHeight: 1.05 }}>
            {m.name}
          </h2>
          <p className="mt-4 font-display text-[17px] leading-normal text-ink-2">{m.blurb}</p>
          <div className="mt-5 flex flex-col gap-1 text-meta uppercase tracking-[0.04em] text-ink-3">
            <span>
              {m.artwork_count} {m.artwork_count === 1 ? 'work' : 'works'} in Artlas
            </span>
            <span>
              {m.artists.length} {m.artists.length === 1 ? 'artist' : 'artists'}
            </span>
          </div>
        </div>

        <div>
          {m.artists.length > 0 && (
            <div className="mb-6 flex flex-wrap gap-1.5">
              {m.artists.map((a) => (
                <Link key={a.id} to={`/artists/${a.slug}`} className="mv-chip mv-chip-sm">
                  {a.name}
                  {a.birth_year && <span className="text-ink-3"> · {a.birth_year}</span>}
                </Link>
              ))}
            </div>
          )}

          {m.artworks.length > 0 ? (
            <ul
              className="m-0 grid items-start p-0"
              style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 40 }}
            >
              {m.artworks.map((w) => (
                <ArtworkCard
                  key={w.id}
                  artwork={w}
                  onSave={() => save(w)}
                  saved={isSaved(w.id)}
                />
              ))}
            </ul>
          ) : (
            <div className="rounded-md border border-dashed border-line p-6 font-display text-base text-ink-3">
              No works from this movement are catalogued in Artlas yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
