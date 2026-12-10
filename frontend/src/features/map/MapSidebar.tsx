import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { Icon } from '@/components/Icon';
import { SmartImg } from '@/components/SmartImg';
import type { CityCluster } from '@/features/map/geo';
import { kmBetween, legLabel, routeKm } from '@/features/map/geo';
import type { MapMuseum, Spotlight } from '@/features/map/types';

export type Mode = 'all' | 'trip';

/** One clickable line in a search-results or trip list. */
export type ResultRow = { key: string; title: string; sub: string; img?: string | null; onClick: () => void };
export type ResultGroup = { label: string; rows: ResultRow[] };

/** Left column of the map: search box, mode chips, spotlight bar, and either
 * search results or the trip planner. */
export function MapSidebar(props: {
  query: string;
  onQuery: (q: string) => void;
  mode: Mode;
  onMode: (m: Mode) => void;
  savedCount: number;
  signedIn: boolean;
  spot: Spotlight | null;
  spotPlaces: number;
  onClearSpot: () => void;
  results: ResultGroup[] | null;
  tripCities: CityCluster<MapMuseum>[];
  tripCity: string | null;
  tripStops: MapMuseum[];
  onTripCity: (city: string | null) => void;
  onSelectMuseum: (id: number) => void;
}) {
  const { query, mode, results } = props;
  return (
    <div className="absolute left-5 top-5 z-10 flex max-h-[calc(100%-40px)] w-[360px] flex-col gap-2.5">
      <div className="map-panel flex h-[50px] items-center gap-2.5 !rounded-pill px-[18px]">
        <Icon.search />
        <input
          value={query}
          onChange={(e) => props.onQuery(e.target.value)}
          placeholder="Search a city, artist, artwork…"
          aria-label="Search the map"
          className="flex-1 border-none bg-transparent text-sm text-ink outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => props.onQuery('')}
            className="flex text-ink-3"
            aria-label="Clear search"
          >
            <Icon.close />
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={['map-chip', mode === 'all' && 'on'].filter(Boolean).join(' ')}
          onClick={() => props.onMode('all')}
        >
          All museums
        </button>
        <button
          type="button"
          className={['map-chip', mode === 'trip' && 'on'].filter(Boolean).join(' ')}
          onClick={() => props.onMode('trip')}
        >
          <Icon.heart filled={mode === 'trip'} /> My favourites · {props.savedCount}
        </button>
      </div>

      {props.spot && (
        <div className="map-panel flex items-center gap-2.5 px-3.5 py-2.5">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-accent" />
          <div className="min-w-0 flex-1 text-[13px]">
            <span className="text-ink-3">Spotlight: </span>
            <strong className="font-semibold">{props.spot.label}</strong>{' '}
            <span className="text-ink-3">
              · {props.spotPlaces} {props.spotPlaces === 1 ? 'place' : 'places'}
            </span>
          </div>
          <button
            type="button"
            onClick={props.onClearSpot}
            className="flex text-ink-3"
            aria-label="Clear spotlight"
          >
            <Icon.close />
          </button>
        </div>
      )}

      {results && (
        <Panel>
          {results.map((g) => (
            <div key={g.label} className="py-1.5">
              <div className="map-label px-3 pb-1.5 pt-1">{g.label}</div>
              {g.rows.map((r) => (
                <RowButton key={r.key} onClick={r.onClick}>
                  {r.img !== undefined && (
                    <div className="h-10 w-8 shrink-0 overflow-hidden rounded-[3px] bg-bg">
                      <SmartImg src={r.img} alt="" className="h-full w-full object-cover" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-medium">{r.title}</div>
                    <div className="mt-0.5 text-meta text-ink-3">{r.sub}</div>
                  </div>
                </RowButton>
              ))}
            </div>
          ))}
          {!results.length && (
            <div className="p-3.5 text-[13px] text-ink-3">No matches for “{query}”.</div>
          )}
        </Panel>
      )}

      {!results && mode === 'trip' && <TripPanel {...props} />}
    </div>
  );
}

function TripPanel(props: Parameters<typeof MapSidebar>[0]) {
  const { signedIn, savedCount, tripCity, tripStops, tripCities } = props;

  if (!signedIn) {
    return (
      <Panel>
        <div className="p-4 text-sm leading-normal text-ink-2">
          Sign in and save works with the heart to build your trip. They&apos;ll appear here,
          grouped by city.
          <Link to="/login?next=%2Fmap%3Ftrip%3D1" className="btn btn-primary btn-sm mt-3">
            Sign in
          </Link>
        </div>
      </Panel>
    );
  }
  if (!savedCount) {
    return (
      <Panel>
        <div className="p-4 text-sm leading-normal text-ink-2">
          Save works with the heart to build your trip. They&apos;ll appear here, grouped by city.
        </div>
      </Panel>
    );
  }
  if (tripCity) {
    const km = routeKm(tripStops);
    return (
      <Panel>
        <RowButton onClick={() => props.onTripCity(null)}>
          <span className="flex items-center gap-2 text-[13px] text-ink-2">
            <Icon.arrowLeft /> All trip cities
          </span>
        </RowButton>
        <div className="px-3 pb-2.5 pt-1">
          <div className="display text-[26px]">{tripCity}</div>
          <div className="mt-1 text-meta text-ink-3">
            {tripStops.length} {tripStops.length === 1 ? 'stop' : 'stops'}
            {tripStops.length > 1 && ` · ${km.toFixed(1)} km total`}
          </div>
        </div>
        {tripStops.map((m, i) => (
          <div key={m.id}>
            {i > 0 && (
              <div className="flex items-center gap-3 px-3 py-0.5 text-meta text-ink-3">
                <div className="flex w-7 justify-center">
                  <div className="h-[22px] border-l-2 border-dashed border-accent opacity-50" />
                </div>
                {legLabel(kmBetween(tripStops[i - 1], m))}
              </div>
            )}
            <RowButton onClick={() => props.onSelectMuseum(m.id)}>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-meta font-semibold text-on-accent">
                {i + 1}
              </span>
              <div className="min-w-0">
                <div className="text-sm font-medium">{m.name}</div>
                <div className="mt-0.5 text-meta text-ink-3">{m.hits.length} saved</div>
              </div>
            </RowButton>
          </div>
        ))}
      </Panel>
    );
  }
  return (
    <Panel>
      <div className="map-label px-3 pb-1.5 pt-2.5">
        {savedCount} saved works · {tripCities.length} {tripCities.length === 1 ? 'city' : 'cities'}
      </div>
      {tripCities.map((c) => (
        <RowButton key={c.city} onClick={() => props.onTripCity(c.city)}>
          <div className="min-w-0 flex-1">
            <div className="text-[15px] font-medium">{c.city}</div>
            <div className="mt-0.5 text-meta text-ink-3">
              {c.museums.length} {c.museums.length === 1 ? 'museum' : 'museums'}
              {c.country && ` · ${c.country}`}
            </div>
          </div>
          <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-accent px-2 text-meta font-semibold text-on-accent">
            {c.count}
          </span>
          <Icon.arrow />
        </RowButton>
      ))}
      {!tripCities.length && (
        <div className="p-3.5 text-[13px] text-ink-3">No trip museums match the spotlight.</div>
      )}
    </Panel>
  );
}

function Panel({ children }: { children: ReactNode }) {
  return <div className="map-panel overflow-y-auto p-2">{children}</div>;
}

function RowButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left text-ink hover:bg-bg-2"
    >
      {children}
    </button>
  );
}
