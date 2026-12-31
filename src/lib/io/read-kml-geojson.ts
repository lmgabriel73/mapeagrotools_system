import type { CoordPoint } from "@/store/types";
import { normalizePolygon } from "@/lib/geo/normalize-polygon";
import { latLonToUtmSirgas } from "@/lib/geo/latlon-to-utm";
import type { BrazilUtmZone } from "@/lib/geo/utm-to-latlon";

function stripClosingVertex(coords: number[][]): number[][] {
  if (coords.length < 2) return coords;
  const first = coords[0];
  const last = coords[coords.length - 1];
  const same = Math.abs(first[0] - last[0]) < 1e-9 && Math.abs(first[1] - last[1]) < 1e-9;
  return same ? coords.slice(0, -1) : coords;
}

export function parseGeoJsonVertices(raw: string, zone: BrazilUtmZone): CoordPoint[] {
  const data = JSON.parse(raw) as {
    features?: Array<{
      properties?: Record<string, unknown>;
      geometry?: { type?: string; coordinates?: unknown };
    }>;
  };
  const features = data.features ?? [];
  const pointFeats = features.filter((f) => f.geometry?.type === "Point");

  if (pointFeats.length >= 3) {
    const pts = pointFeats.map((f, idx) => {
      const c = f.geometry?.coordinates as number[];
      const { easting, northing } = latLonToUtmSirgas(Number(c[1]), Number(c[0]), zone);
      const props = f.properties ?? {};
      const seq = String(idx + 1).padStart(4, "0");
      return {
        id: `gj-${idx + 1}`,
        code: String(props.codigo || `GJ-P-${seq}`),
        x: Number(easting.toFixed(4)),
        y: Number(northing.toFixed(4)),
        z: Number((Number(c[2]) || 0).toFixed(3)),
        method: props.metodo ? String(props.metodo) : "PG9",
        confrontante: props.confrontante ? String(props.confrontante) : undefined,
      };
    });
    return normalizePolygon(pts);
  }

  const polyFeat = features.find((f) => f.geometry?.type === "Polygon");
  const rings = (polyFeat?.geometry?.coordinates as number[][][] | undefined) ?? [];
  const outer = stripClosingVertex(rings[0] ?? []);
  const pts = outer.map((c, idx) => {
    const { easting, northing } = latLonToUtmSirgas(Number(c[1]), Number(c[0]), zone);
    const seq = String(idx + 1).padStart(4, "0");
    return {
      id: `gj-${idx + 1}`,
      code: `GJ-P-${seq}`,
      x: Number(easting.toFixed(4)),
      y: Number(northing.toFixed(4)),
      z: Number((Number(c[2]) || 0).toFixed(3)),
      method: "PG9",
    };
  });
  return normalizePolygon(pts);
}

export function parseKmlVertices(raw: string, zone: BrazilUtmZone): CoordPoint[] {
  const match = raw.match(/<coordinates[^>]*>([\s\S]*?)<\/coordinates>/i);
  if (!match) return [];
  const tuples = match[1]
    .trim()
    .split(/\s+/)
    .map((item) => item.split(",").map(Number))
    .filter((nums) => nums.length >= 2 && Number.isFinite(nums[0]) && Number.isFinite(nums[1]));

  const outer = stripClosingVertex(tuples);
  const pts = outer.map((c, idx) => {
    const { easting, northing } = latLonToUtmSirgas(c[1], c[0], zone);
    const seq = String(idx + 1).padStart(4, "0");
    return {
      id: `kml-${idx + 1}`,
      code: `KML-P-${seq}`,
      x: Number(easting.toFixed(4)),
      y: Number(northing.toFixed(4)),
      z: Number((c[2] || 0).toFixed(3)),
      method: "PG9",
    };
  });
  return normalizePolygon(pts);
}
