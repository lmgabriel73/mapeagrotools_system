import type { CoordPoint } from "@/store/types";
import { normalizePolygon } from "@/lib/geo/normalize-polygon";
import { formatXY, formatZ } from "@/lib/geo/format";

export interface SegmentMetric {
  from: string;
  to: string;
  distanceM: number;
  azimuthDeg: number;
  bearing: string;
  deltaZ: number;
  confrontante: string;
}

export function azimuthDegrees(a: CoordPoint, b: CoordPoint): number {
  const rad = Math.atan2(b.x - a.x, b.y - a.y);
  return ((rad * 180) / Math.PI + 360) % 360;
}

export function formatDms(deg: number): string {
  const d = Math.floor(deg);
  const mFull = (deg - d) * 60;
  const m = Math.floor(mFull);
  const s = (mFull - m) * 60;
  return `${String(d).padStart(3, "0")}°${String(m).padStart(2, "0")}'${s.toFixed(2).padStart(5, "0")}"`;
}

export function azimuthToBearing(azDeg: number): string {
  const az = ((azDeg % 360) + 360) % 360;
  if (az < 90) return `${formatDms(az)} NE`;
  if (az === 90) return `090°00'00.00" E`;
  if (az < 180) return `${formatDms(180 - az)} SE`;
  if (az === 180) return `000°00'00.00" S`;
  if (az < 270) return `${formatDms(az - 180)} SW`;
  if (az === 270) return `090°00'00.00" W`;
  return `${formatDms(360 - az)} NW`;
}

export function computePolygonMetrics(points: CoordPoint[]) {
  const ordered = normalizePolygon(points);
  if (ordered.length < 3) {
    return { ordered, areaM2: 0, areaHa: 0, perimeterM: 0, segments: [] as SegmentMetric[] };
  }

  let twiceArea = 0;
  let perimeterM = 0;
  const segments: SegmentMetric[] = [];

  for (let i = 0; i < ordered.length; i++) {
    const a = ordered[i];
    const b = ordered[(i + 1) % ordered.length];
    twiceArea += a.x * b.y - b.x * a.y;
    const distanceM = Math.hypot(b.x - a.x, b.y - a.y);
    const az = azimuthDegrees(a, b);
    perimeterM += distanceM;
    segments.push({
      from: `${a.code} (${formatXY(a.x)}, ${formatXY(a.y)}, ${formatZ(a.z)})`,
      to: b.code,
      distanceM,
      azimuthDeg: az,
      bearing: azimuthToBearing(az),
      deltaZ: b.z - a.z,
      confrontante: a.confrontante?.trim() || "",
    });
  }

  const areaM2 = Math.abs(twiceArea) / 2;
  return { ordered, areaM2, areaHa: areaM2 / 10000, perimeterM, segments };
}
