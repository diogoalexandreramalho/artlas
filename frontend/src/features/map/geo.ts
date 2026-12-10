/** Small geo helpers for Map B: distances, trip ordering, city clusters. */

export type LatLon = { lat: number; lon: number };

/** Great-circle distance in km (haversine). */
export function kmBetween(a: LatLon, b: LatLon): number {
  const R = 6371;
  const r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r;
  const dLon = (b.lon - a.lon) * r;
  const x =
    Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

/** Visit order for a day in one city: start at the first stop, then always
 * walk to the nearest one not yet visited. Not optimal, but good enough for a
 * handful of museums and easy to follow on the map. */
export function nearestNeighbourRoute<T extends LatLon>(stops: T[]): T[] {
  if (stops.length < 2) return [...stops];
  const rest = stops.slice(1);
  const out = [stops[0]];
  while (rest.length) {
    const last = out[out.length - 1];
    let best = 0;
    for (let i = 1; i < rest.length; i++) {
      if (kmBetween(last, rest[i]) < kmBetween(last, rest[best])) best = i;
    }
    out.push(rest.splice(best, 1)[0]);
  }
  return out;
}

/** Total length of a route, in km. */
export function routeKm(stops: LatLon[]): number {
  let km = 0;
  for (let i = 1; i < stops.length; i++) km += kmBetween(stops[i - 1], stops[i]);
  return km;
}

/** How to get between two stops: walkable under 6 km (at 5 km/h), else transit. */
export function legLabel(km: number): string {
  return km > 6 ? `${km.toFixed(0)} km · transit` : `${km.toFixed(1)} km · ${Math.round((km / 5) * 60)} min walk`;
}

export type CityCluster<T> = {
  city: string;
  country: string | null;
  lat: number;
  lon: number;
  museums: T[];
  /** Sum of `weight` over the museums (works shown on the marker). */
  count: number;
};

/** Group museums by city, centred on the average of their positions,
 * biggest first. */
export function groupByCity<T extends LatLon & { city: string; country: string | null }>(
  museums: T[],
  weight: (m: T) => number,
): CityCluster<T>[] {
  const byCity = new Map<string, T[]>();
  for (const m of museums) byCity.set(m.city, [...(byCity.get(m.city) ?? []), m]);
  return [...byCity.entries()]
    .map(([city, ms]) => ({
      city,
      country: ms[0].country,
      lat: ms.reduce((s, m) => s + m.lat, 0) / ms.length,
      lon: ms.reduce((s, m) => s + m.lon, 0) / ms.length,
      museums: ms,
      count: ms.reduce((s, m) => s + weight(m), 0),
    }))
    .sort((a, b) => b.count - a.count || a.city.localeCompare(b.city));
}
