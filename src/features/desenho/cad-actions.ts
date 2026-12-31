import type { CoordPoint } from "@/store/types";
import { normalizePolygon } from "@/lib/geo/normalize-polygon";

export function clonePointsMap(
  map: Record<string, CoordPoint>
): Record<string, CoordPoint> {
  const out: Record<string, CoordPoint> = {};
  for (const [k, v] of Object.entries(map)) out[k] = { ...v };
  return out;
}

export function buildOffsetPa1Points(
  points: CoordPoint[],
  distanceM: number
): Record<string, CoordPoint> {
  const ordered = normalizePolygon(points);
  if (ordered.length < 3 || !Number.isFinite(distanceM) || distanceM === 0) {
    return {};
  }

  const out: Record<string, CoordPoint> = {};
  const n = ordered.length;

  for (let i = 0; i < n; i++) {
    const prev = ordered[(i - 1 + n) % n];
    const curr = ordered[i];
    const next = ordered[(i + 1) % n];

    const dx1 = curr.x - prev.x;
    const dy1 = curr.y - prev.y;
    const l1 = Math.hypot(dx1, dy1) || 1;
    const n1x = dy1 / l1;
    const n1y = -dx1 / l1;

    const dx2 = next.x - curr.x;
    const dy2 = next.y - curr.y;
    const l2 = Math.hypot(dx2, dy2) || 1;
    const n2x = dy2 / l2;
    const n2y = -dx2 / l2;

    let bx = n1x + n2x;
    let by = n1y + n2y;
    const bl = Math.hypot(bx, by);
    if (bl < 1e-6) {
      bx = n2x;
      by = n2y;
    } else {
      bx /= bl;
      by /= bl;
    }

    const denom = Math.max(Math.abs(bx * n2x + by * n2y), 0.25);
    const shift = distanceM / denom;
    const id = `pa1-${Date.now()}-${i + 1}`;
    const seq = String(i + 1).padStart(4, "0");

    out[id] = {
      id,
      code: `PA1-P-${seq}`,
      x: Number((curr.x + bx * shift).toFixed(4)),
      y: Number((curr.y + by * shift).toFixed(4)),
      z: Number(curr.z.toFixed(3)),
      method: "PA1",
      confrontante: curr.confrontante,
    };
  }

  return out;
}

export function buildRectanglePoints(
  cx: number,
  cy: number,
  z: number,
  widthM = 80,
  heightM = 50
): Record<string, CoordPoint> {
  const hw = widthM / 2;
  const hh = heightM / 2;
  const stamp = Date.now();
  const corners = [
    { x: cx - hw, y: cy + hh },
    { x: cx + hw, y: cy + hh },
    { x: cx + hw, y: cy - hh },
    { x: cx - hw, y: cy - hh },
  ];
  const out: Record<string, CoordPoint> = {};
  corners.forEach((c, idx) => {
    const id = `ret-${stamp}-${idx + 1}`;
    out[id] = {
      id,
      code: `RET-P-${String(idx + 1).padStart(4, "0")}`,
      x: Number(c.x.toFixed(4)),
      y: Number(c.y.toFixed(4)),
      z: Number(z.toFixed(3)),
      method: "PA1",
    };
  });
  return out;
}

export function buildCirclePoints(
  cx: number,
  cy: number,
  z: number,
  radiusM = 30,
  sides = 12
): Record<string, CoordPoint> {
  const stamp = Date.now();
  const out: Record<string, CoordPoint> = {};
  for (let i = 0; i < sides; i++) {
    const az = (i * 2 * Math.PI) / sides;
    const id = `cir-${stamp}-${i + 1}`;
    out[id] = {
      id,
      code: `CIR-P-${String(i + 1).padStart(4, "0")}`,
      x: Number((cx + Math.sin(az) * radiusM).toFixed(4)),
      y: Number((cy + Math.cos(az) * radiusM).toFixed(4)),
      z: Number(z.toFixed(3)),
      method: "PA1",
    };
  }
  return out;
}