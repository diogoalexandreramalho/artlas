import type { StyleSpecification } from 'maplibre-gl';

import { cssVar } from '@/lib/tokens';

/** Editorial country-fill MapLibre style.
 *
 * No raster tiles — just the natural-earth countries GeoJSON painted in the
 * design palette: surface "water", bg "land", hairline borders. MapLibre needs
 * literal colours, so the tokens are read from the CSS variables at call time. */
export function countryFillStyle(): StyleSpecification {
  const line = cssVar('line');
  return {
    version: 8,
    sources: {
      countries: {
        type: 'geojson',
        data: 'https://cdn.jsdelivr.net/gh/martynafford/natural-earth-geojson@master/110m/cultural/ne_110m_admin_0_countries.json',
      },
    },
    layers: [
      { id: 'water', type: 'background', paint: { 'background-color': cssVar('surface') } },
      {
        id: 'countries-fill',
        type: 'fill',
        source: 'countries',
        paint: { 'fill-color': cssVar('bg'), 'fill-outline-color': line },
      },
      {
        id: 'countries-line',
        type: 'line',
        source: 'countries',
        paint: { 'line-color': line, 'line-width': 0.6 },
      },
    ],
  };
}
