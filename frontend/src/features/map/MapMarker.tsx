import { useState } from 'react';

/** Accent bubble with a count, and a small card that rises on hover.
 * Used for both city clusters (zoomed out) and single museums (zoomed in). */
export function MapMarker({
  size,
  count,
  showCount,
  selected,
  title,
  sub,
  line,
  thumb,
  onClick,
}: {
  size: number;
  count: number;
  showCount: boolean;
  selected: boolean;
  title: string;
  sub: string;
  line: string;
  thumb: string | null;
  onClick: () => void;
}) {
  const [thumbOk, setThumbOk] = useState(true);
  return (
    <div className="map-pin">
      <button
        type="button"
        className={['map-pin-dot', selected && 'selected'].filter(Boolean).join(' ')}
        style={{ width: size, height: size }}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        aria-label={`${title}: ${line}`}
      >
        {showCount ? count : ''}
      </button>
      <div className="map-pin-card" aria-hidden>
        {thumb && thumbOk && (
          <div className="h-14 w-11 shrink-0 overflow-hidden rounded bg-bg-2">
            <img
              src={thumb}
              alt=""
              referrerPolicy="no-referrer"
              className="block h-full w-full object-cover"
              onError={() => setThumbOk(false)}
            />
          </div>
        )}
        <div className="min-w-0">
          <div className="font-display text-[15px] leading-tight text-ink">{title}</div>
          <div className="mt-[3px] text-meta text-ink-2">{sub}</div>
          <div className="mt-1.5 text-meta font-semibold text-accent">{line}</div>
        </div>
      </div>
    </div>
  );
}
