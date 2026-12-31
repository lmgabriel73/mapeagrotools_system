import type { CoordPoint } from "@/store/types";

export function computeLineIntersectionPt8(
  a: CoordPoint,
  b: CoordPoint,
  c: CoordPoint,
  d: CoordPoint
): { x: number; y: number; z: number } | null {
  const dx1 = b.x - a.x;
  const dy1 = b.y - a.y;
  const dx2 = d.x - c.x;
  const dy2 = d.y - c.y;

  const denom = dx1 * dy2 - dy1 * dx2;
  if (Math.abs(denom) < 1e-9) return null;

  const t = ((c.x - a.x) * dy2 - (c.y - a.y) * dx2) / denom;
  const x = a.x + t * dx1;
  const y = a.y + t * dy1;
  const z = a.z + Math.min(Math.max(t, 0), 1) * (b.z - a.z);

  return {
    x: Number(x.toFixed(4)),
    y: Number(y.toFixed(4)),
    z: Number(z.toFixed(3)),
  };
}

export function computeParallelVertexPa2(
  a: CoordPoint,
  b: CoordPoint,
  ref: CoordPoint,
  offsetM: number
): { x: number; y: number; z: number } | null {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  if (len < 1e-6 || !Number.isFinite(offsetM)) return null;

  const nx = dy / len;
  const ny = -dx / len;
  const x = ref.x + nx * offsetM;
  const y = ref.y + ny * offsetM;

  return {
    x: Number(x.toFixed(4)),
    y: Number(y.toFixed(4)),
    z: Number(ref.z.toFixed(3)),
  };
}

export function computeExtendOrTrimVertex(
  a: CoordPoint,
  b: CoordPoint,
  c: CoordPoint,
  d: CoordPoint,
  mode: "extend" | "trim"
): { x: number; y: number; z: number } | null {
  const dx1 = b.x - a.x;
  const dy1 = b.y - a.y;
  const dx2 = d.x - c.x;
  const dy2 = d.y - c.y;

  const denom = dx1 * dy2 - dy1 * dx2;
  if (Math.abs(denom) < 1e-9) return null;

  const t = ((c.x - a.x) * dy2 - (c.y - a.y) * dx2) / denom;
  const u = ((c.x - a.x) * dy1 - (c.y - a.y) * dx1) / denom;

  if (mode === "extend" && t <= 1) return null;
  if (mode === "trim" && (t <= 0 || t >= 1 || u < 0 || u > 1)) return null;

  const x = a.x + t * dx1;
  const y = a.y + t * dy1;
  const z = a.z + Math.min(Math.max(t, 0), 1) * (b.z - a.z);

  return {
    x: Number(x.toFixed(4)),
    y: Number(y.toFixed(4)),
    z: Number(z.toFixed(3)),
  };
}