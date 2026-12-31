import type { CoordPoint } from "@/store/types";
import { normalizePolygon } from "@/lib/geo/normalize-polygon";
import { latLonToUtmSirgas } from "@/lib/geo/latlon-to-utm";
import type { BrazilUtmZone } from "@/lib/geo/utm-to-latlon";

function stripClosing(pts: Array<{ lat: number; lon: number; ele: number; name?: string }>) {
  if (pts.length < 2) return pts;
  const first = pts[0];
  const last = pts[pts.length - 1];
  const same = Math.abs(first.lat - last.lat) < 1e-9 && Math.abs(first.lon - last.lon) < 1e-9;
  return same ? pts.slice(0, -1) : pts;
}

export function parseGpxVertices(raw: string, zone: BrazilUtmZone = "22S"): CoordPoint[] {
  const regex = /<(wpt|trkpt|rtept)\b([^>]*)>([\s\S]*?)<\/\1>|<(wpt|trkpt|rtept)\b([^>]*)\/>/gi;
  const found: Array<{ lat: number; lon: number; ele: number; name?: string }> = [];

  for (const match of raw.matchAll(regex)) {
    const attrs = match[2] ?? match[5] ?? "";
    const body = match[3] ?? "";
    const latMatch = attrs.match(/\blat=["']([^"']+)["']/i);
    const lonMatch = attrs.match(/\blon=["']([^"']+)["']/i);
    const lat = Number(latMatch?.[1]);
    const lon = Number(lonMatch?.[1]);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;

    const eleMatch = body.match(/<ele[^>]*>([^<]+)<\/ele>/i);
    const nameMatch = body.match(/<name[^>]*>([^<]+)<\/name>/i);
    const ele = Number(eleMatch?.[1]);

    found.push({
      lat,
      lon,
      ele: Number.isFinite(ele) ? ele : 0,
      name: nameMatch?.[1]?.trim() || undefined,
    });
  }

  const pts: CoordPoint[] = stripClosing(found).map((item, idx) => {
    const { easting, northing } = latLonToUtmSirgas(item.lat, item.lon, zone);
    const seq = String(idx + 1).padStart(4, "0");
    return {
      id: `gpx-${idx + 1}`,
      code: item.name || `GPX-P-${seq}`,
      x: Number(easting.toFixed(4)),
      y: Number(northing.toFixed(4)),
      z: Number(item.ele.toFixed(3)),
      method: "PG9",
    };
  });

  return normalizePolygon(pts);
}
