import type { Movement } from '@/features/movements/types';

export type PlacedMovement = {
  movement: Movement;
  lane: number;
  /** Left edge (start year) and right edge (end year), as % of the timeline width. */
  startPct: number;
  endPct: number;
};

/** Greedy lane packing for the timeline: each movement takes the first lane
 * that is free at its start year. A label is wider than a short movement's
 * bar, so a lane stays busy until `max(end year, start + label width)`.
 * Input must be sorted by start year. */
export function placeMovements(
  movements: Movement[],
  labelWidthPct: number,
): { placed: PlacedMovement[]; lanes: number; minYear: number; maxYear: number } {
  if (!movements.length) return { placed: [], lanes: 0, minYear: 0, maxYear: 0 };
  const minYear = movements[0].start_year;
  const maxYear = Math.max(...movements.map((m) => m.end_year));
  const span = Math.max(maxYear - minYear, 1);
  const laneEnds: number[] = [];

  const placed = movements.map((movement) => {
    const startPct = ((movement.start_year - minYear) / span) * 100;
    const endPct = ((movement.end_year - minYear) / span) * 100;
    const busyUntil = Math.max(endPct, startPct + labelWidthPct);
    let lane = laneEnds.findIndex((end) => end <= startPct + 0.05);
    if (lane === -1) {
      lane = laneEnds.length;
      laneEnds.push(busyUntil);
    } else {
      laneEnds[lane] = busyUntil;
    }
    return { movement, lane, startPct, endPct };
  });

  return { placed, lanes: laneEnds.length, minYear, maxYear };
}
