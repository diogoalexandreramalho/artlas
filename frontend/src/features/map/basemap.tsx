/** CARTO Positron: the light basemap behind every map in the app. */
export const BASEMAP = 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json';

/** Basemap credit, required by the OpenStreetMap and CARTO terms. Position it
 *  with `className` (it has no placement of its own). */
export function MapCredit({ className }: { className?: string }) {
  return (
    <div className={['z-10 text-[10px] text-ink-3', className].filter(Boolean).join(' ')}>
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
  );
}
