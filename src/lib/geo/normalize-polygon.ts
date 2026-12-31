import type { CoordPoint } from "@/store/types";

const EPS = 1e-9;

function signedArea(pts: CoordPoint[]): number {
  let sum = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    sum += a.x * b.y - b.x * a.y;
  }
  return sum / 2;
}

function findNorthernmostIndex(pts: CoordPoint[]): number {
  let best = 0;
  for (let i = 1; i < pts.length; i++) {
    const c = pts[i];
    const r = pts[best];
    const moreNorth = c.y > r.y + EPS;
    const tieWest = Math.abs(c.y - r.y) <= EPS && c.x < r.x - EPS;
    if (moreNorth || tieWest) best = i;
  }
  return best;
}

export function normalizePolygon(input: CoordPoint[]): CoordPoint[] {
  if (input.length < 3) return [...input];
  const ordered = signedArea(input) > 0 ? [...input].reverse() : [...input];
  const start = findNorthernmostIndex(ordered);
  return [...ordered.slice(start), ...ordered.slice(0, start)];
}
