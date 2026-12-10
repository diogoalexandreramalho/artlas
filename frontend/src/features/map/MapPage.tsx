import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Map, { Layer, Marker, Source } from 'react-map-gl/maplibre';
import type { MapRef } from 'react-map-gl/maplibre';
import { LngLatBounds } from 'maplibre-gl';

import { request } from '@/lib/api';
import { cssVar } from '@/lib/tokens';
import { groupByCity, nearestNeighbourRoute } from '@/features/map/geo';
import { MapMarker } from '@/features/map/MapMarker';
import type { Mode, ResultGroup } from '@/features/map/MapSidebar';
import { MapSidebar } from '@/features/map/MapSidebar';
import { MuseumPanel } from '@/features/map/MuseumPanel';
import type { MapMuseum, MapResponse, Spotlight } from '@/features/map/types';
import { useWishlist } from '@/features/wishlist/useWishlist';

/** Light, quiet basemap so the accent markers carry the page (Artlas Design → Map B). */
const BASEMAP = 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json';
const HOME_VIEW = { longitude: 4, latitude: 46, zoom: 3.4 };
/** Below this zoom, museums merge into one bubble per city. */
const CLUSTER_ZOOM = 5.5;
const SIDEBAR_W = 420;
const PANEL_W = 440;

/** Map B: city clusters → museums, hover cards, a spotlight from search, and
 * "My favourites" trip mode with a walking route per city.
 *
 * URL: `?museum=<wikidata_id>` opens a museum; `?trip=1&city=Paris` opens the
 * trip planner on that city; `?city=Paris` alone frames the city. */
export function MapPage() {
  const [params] = useSearchParams();
  const mapRef = useRef<MapRef>(null);
  const { user, items, isSaved } = useWishlist();

  const [ready, setReady] = useState(false);
  const [clustered, setClustered] = useState(HOME_VIEW.zoom < CLUSTER_ZOOM);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<Mode>(params.get('trip') ? 'trip' : 'all');
  const [spot, setSpot] = useState<Spotlight | null>(null);
  const [tripCity, setTripCity] = useState<string | null>(null);

  // Whole catalogue in one go: small today, and search + clustering run
  // client-side on it. Revisit (bbox paging) once the Wikidata ETL lands.
  const data = useQuery<MapResponse>({
    queryKey: ['map', 'artworks', 'world'],
    queryFn: () => request<MapResponse>('/map/artworks?bbox=-180,-90,180,90', { auth: false }),
  });

  const museums: MapMuseum[] = useMemo(
    () =>
      (data.data?.museums ?? []).flatMap((m) =>
        m.latitude == null || m.longitude == null
          ? []
          : [
              {
                ...m,
                lat: m.latitude,
                lon: m.longitude,
                city: m.city ?? 'Elsewhere',
                hits: m.artworks,
              },
            ],
      ),
    [data.data],
  );

  // Which works count for each museum under the current mode + spotlight.
  const visible = useMemo(
    () =>
      museums
        .map((m) => {
          let hits = m.artworks;
          if (mode === 'trip') hits = hits.filter((w) => isSaved(w.id));
          if (spot) hits = hits.filter((w) => spot.ids.has(w.id));
          return { ...m, hits };
        })
        .filter((m) => m.hits.length > 0),
    [museums, mode, spot, isSaved],
  );
  const cities = useMemo(() => groupByCity(visible, (m) => m.hits.length), [visible]);
  const tripStops = useMemo(
    () =>
      mode === 'trip' && tripCity
        ? nearestNeighbourRoute(visible.filter((m) => m.city === tripCity))
        : [],
    [mode, tripCity, visible],
  );
  const selected = museums.find((m) => m.id === selectedId);
  const selectedView =
    selected && (visible.find((m) => m.id === selected.id) ?? { ...selected, hits: [] });

  // ── Camera ──────────────────────────────────────────────────────────────
  const fit = useCallback(
    (list: { lat: number; lon: number }[], maxZoom = 13) => {
      const map = mapRef.current;
      if (!map || !list.length) return;
      if (list.length === 1) {
        map.flyTo({ center: [list[0].lon, list[0].lat], zoom: maxZoom, duration: 900 });
        return;
      }
      const bounds = new LngLatBounds();
      list.forEach((m) => bounds.extend([m.lon, m.lat]));
      map.fitBounds(bounds, {
        padding: { top: 80, bottom: 80, left: SIDEBAR_W, right: selectedId ? PANEL_W : 80 },
        duration: 900,
        maxZoom,
      });
    },
    [selectedId],
  );

  useEffect(() => {
    if (!selected) return;
    const map = mapRef.current;
    if (!map) return;
    // No `padding` here: MapLibre keeps flyTo padding on the map afterwards,
    // and it would stack with fitBounds' padding until nothing fits. The
    // sidebar and the panel are about as wide, so centring is fine as is.
    map.flyTo({
      center: [selected.lon, selected.lat],
      zoom: Math.max(map.getZoom(), 13),
      duration: 900,
    });
  }, [selected]);

  // Deep links: apply ?museum / ?city once, after the map and data are in.
  const appliedParams = useRef(false);
  useEffect(() => {
    if (appliedParams.current || !ready || !museums.length) return;
    appliedParams.current = true;
    const museum = museums.find((m) => m.wikidata_id === params.get('museum'));
    if (museum) setSelectedId(museum.id);
    const city = params.get('city')?.toLowerCase();
    const inCity = city ? museums.filter((m) => m.city.toLowerCase() === city) : [];
    if (inCity.length) {
      if (params.get('trip')) setTripCity(inCity[0].city);
      fit(inCity, 14);
    }
  }, [ready, museums, params, fit]);

  // ── Actions ─────────────────────────────────────────────────────────────
  const changeMode = (m: Mode) => {
    setMode(m);
    setTripCity(null);
    if (m === 'trip') setSelectedId(null);
  };
  const openTripCity = (city: string | null) => {
    setTripCity(city);
    if (city) fit(visible.filter((m) => m.city === city), 14);
    else fit(visible, 6);
  };
  const showEverything = () => {
    setSelectedId(null);
    fit(visible, 6);
  };
  const resetView = () => {
    setSelectedId(null);
    setTripCity(null);
    mapRef.current?.flyTo({
      center: [HOME_VIEW.longitude, HOME_VIEW.latitude],
      zoom: HOME_VIEW.zoom,
      duration: 900,
    });
  };

  // ── Search (client-side over the loaded catalogue) ──────────────────────
  const results: ResultGroup[] | null = useMemo(() => {
    const s = query.trim().toLowerCase();
    if (!s) return null;
    const works = museums.flatMap((m) => m.artworks.map((w) => ({ w, m })));
    const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
    const clear = () => setQuery('');

    const cityNames = [...new Set(museums.map((m) => m.city))].filter((c) =>
      c.toLowerCase().includes(s),
    );
    // `Map` is the react-map-gl component in this file, hence globalThis.Map.
    const artists = new globalThis.Map<
      string,
      { name: string; ids: number[]; museumIds: Set<number> }
    >();
    for (const { w, m } of works) {
      if (!w.artist_name.toLowerCase().includes(s)) continue;
      const a = artists.get(w.artist_slug) ?? {
        name: w.artist_name,
        ids: [],
        museumIds: new Set<number>(),
      };
      a.ids.push(w.id);
      a.museumIds.add(m.id);
      artists.set(w.artist_slug, a);
    }

    const groups: ResultGroup[] = [
      {
        label: 'Cities',
        rows: cityNames.slice(0, 3).map((c) => {
          const inCity = museums.filter((m) => m.city === c);
          return {
            key: `city-${c}`,
            title: c,
            sub: plural(inCity.length, 'museum', 'museums'),
            onClick: () => {
              clear();
              fit(inCity, 13);
            },
          };
        }),
      },
      {
        label: 'Artists — spotlight on map',
        rows: [...artists.entries()].slice(0, 4).map(([slug, a]) => ({
          key: `artist-${slug}`,
          title: a.name,
          sub: `${plural(a.ids.length, 'work', 'works')} · ${plural(a.museumIds.size, 'museum', 'museums')}`,
          onClick: () => {
            clear();
            setSelectedId(null);
            setSpot({ label: a.name, ids: new Set(a.ids) });
            fit(
              museums.filter((m) => a.museumIds.has(m.id)),
              6,
            );
          },
        })),
      },
      {
        label: 'Artworks',
        rows: works
          .filter(({ w }) => w.title.toLowerCase().includes(s))
          .slice(0, 4)
          .map(({ w, m }) => ({
            key: `work-${w.id}`,
            title: w.title,
            sub: `${w.artist_name} · ${m.name}`,
            img: w.image_url,
            onClick: () => {
              clear();
              setSpot({ label: w.title, ids: new Set([w.id]) });
              setSelectedId(m.id);
            },
          })),
      },
      {
        label: 'Museums',
        rows: museums
          .filter((m) => m.name.toLowerCase().includes(s))
          .slice(0, 3)
          .map((m) => ({
            key: `museum-${m.id}`,
            title: m.name,
            sub: m.city,
            onClick: () => {
              clear();
              setSelectedId(m.id);
            },
          })),
      },
    ];
    return groups.filter((g) => g.rows.length);
  }, [query, museums, fit]);

  const routeData = useMemo(
    () => ({
      type: 'FeatureCollection' as const,
      features:
        tripStops.length > 1
          ? [
              {
                type: 'Feature' as const,
                properties: {},
                geometry: {
                  type: 'LineString' as const,
                  coordinates: tripStops.map((m) => [m.lon, m.lat]),
                },
              },
            ]
          : [],
    }),
    [tripStops],
  );

  const rightOffset = selectedView ? 420 : 20;

  return (
    <div
      className="relative overflow-hidden bg-[#eceef0]"
      style={{ height: 'calc(100vh - var(--nav-h))' }}
    >
      <Map
        ref={mapRef}
        initialViewState={HOME_VIEW}
        mapStyle={BASEMAP}
        attributionControl={false}
        style={{ position: 'absolute', inset: 0 }}
        onLoad={() => setReady(true)}
        onZoom={(e) => setClustered(e.viewState.zoom < CLUSTER_ZOOM)}
      >
        <Source id="trip-route" type="geojson" data={routeData}>
          <Layer
            id="trip-route"
            type="line"
            paint={{
              'line-color': cssVar('accent'),
              'line-width': 3,
              'line-dasharray': [1.5, 1.5],
            }}
          />
        </Source>

        {clustered
          ? cities.map((c) => (
              <Marker key={`city-${c.city}`} longitude={c.lon} latitude={c.lat} anchor="center">
                <MapMarker
                  size={Math.min(78, 34 + c.count * 5)}
                  count={c.count}
                  showCount
                  selected={false}
                  title={c.city}
                  sub={`${c.museums.length} ${c.museums.length === 1 ? 'museum' : 'museums'}`}
                  line={`${c.count} ${c.count === 1 ? 'work' : 'works'}`}
                  thumb={c.museums[0].hits[0]?.image_url ?? null}
                  onClick={() => fit(c.museums, 13)}
                />
              </Marker>
            ))
          : visible.map((m) => {
              const artists = [...new Set(m.hits.map((w) => w.artist_name))]
                .slice(0, 2)
                .join(', ');
              return (
                <Marker key={m.id} longitude={m.lon} latitude={m.lat} anchor="center">
                  <MapMarker
                    size={Math.min(64, 24 + m.hits.length * 8)}
                    count={m.hits.length}
                    showCount={m.hits.length > 1}
                    selected={m.id === selectedId}
                    title={m.name}
                    sub={m.city}
                    line={`${m.hits.length} ${m.hits.length === 1 ? 'work' : 'works'} · ${artists}`}
                    thumb={m.hits[0]?.image_url ?? null}
                    onClick={() => setSelectedId(m.id)}
                  />
                </Marker>
              );
            })}
      </Map>

      <MapSidebar
        query={query}
        onQuery={setQuery}
        mode={mode}
        onMode={changeMode}
        savedCount={items.length}
        signedIn={!!user}
        spot={spot}
        spotPlaces={visible.length}
        onClearSpot={() => setSpot(null)}
        results={results}
        tripCities={mode === 'trip' ? cities : []}
        tripCity={tripCity}
        tripStops={tripStops}
        onTripCity={openTripCity}
        onSelectMuseum={setSelectedId}
      />

      <div
        className="absolute top-5 z-10 transition-[right] duration-200"
        style={{ right: rightOffset }}
      >
        <div className="map-ctrl">
          <button
            type="button"
            onClick={showEverything}
            title="Show everything"
            aria-label="Show everything"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path d="M2 6V2h4M12 2h4v4M16 12v4h-4M6 16H2v-4" />
            </svg>
          </button>
        </div>
      </div>
      <div
        className="absolute bottom-5 z-10 transition-[right] duration-200"
        style={{ right: rightOffset }}
      >
        <div className="map-ctrl">
          <button
            type="button"
            onClick={() => mapRef.current?.zoomIn()}
            title="Zoom in"
            aria-label="Zoom in"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => mapRef.current?.zoomOut()}
            title="Zoom out"
            aria-label="Zoom out"
          >
            −
          </button>
          <button type="button" onClick={resetView} title="Reset map" aria-label="Reset map">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" />
            </svg>
          </button>
        </div>
      </div>

      <div className="absolute bottom-5 left-1/2 z-10 -translate-x-1/2 rounded-pill bg-white/90 px-3 py-1.5 text-meta text-ink-2 shadow-card">
        {clustered
          ? 'Showing cities · zoom in for museums'
          : `${visible.length} ${visible.length === 1 ? 'museum' : 'museums'} on the map`}
      </div>
      {/* Basemap credit (required by OSM / CARTO terms). */}
      <div className="absolute bottom-1 left-2 z-10 text-[10px] text-ink-3">
        ©{' '}
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          OpenStreetMap
        </a>{' '}
        ©{' '}
        <a
          href="https://carto.com/attributions"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          CARTO
        </a>
      </div>

      {selectedView && (
        <MuseumPanel
          museum={selectedView}
          filtered={!!spot || mode === 'trip'}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}
