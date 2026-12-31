import type { CoordPoint } from "@/store/types";
import { normalizePolygon } from "@/lib/geo/normalize-polygon";
import { utmToLatLonSirgas, type BrazilUtmZone } from "@/lib/geo/utm-to-latlon";
import { formatXY, formatZ } from "@/lib/geo/format";

export function buildPolygonGeoJson(
  points: CoordPoint[],
  zone: BrazilUtmZone = "22S"
): string {
  const ordered = normalizePolygon(points);
  if (ordered.length < 3) return "";

  const closed = [...ordered, ordered[0]];
  const ringCoords = closed.map((pt) => {
    const { lat, lon } = utmToLatLonSirgas(pt.x, pt.y, zone);
    return [Number(lon.toFixed(8)), Number(lat.toFixed(8)), Number(formatZ(pt.z))];
  });

  const vertexFeatures = ordered.map((pt, idx) => {
    const { lat, lon } = utmToLatLonSirgas(pt.x, pt.y, zone);
    return {
      type: "Feature",
      properties: {
        ordem: idx + 1,
        codigo: pt.code,
        x_e: formatXY(pt.x),
        y_n: formatXY(pt.y),
        z_h: formatZ(pt.z),
        metodo: pt.method ?? "",
        confrontante: pt.confrontante ?? "",
        fuso_utm: zone,
      },
      geometry: {
        type: "Point",
        coordinates: [Number(lon.toFixed(8)), Number(lat.toFixed(8)), Number(formatZ(pt.z))],
      },
    };
  });

  const collection = {
    type: "FeatureCollection",
    name: `MapeagroTools_SIRGAS2000_${zone}`,
    features: [
      {
        type: "Feature",
        properties: {
          tipo: "perimetro",
          crs_origem: `SIRGAS 2000 / UTM ${zone}`,
          vertice_inicial: ordered[0].code,
          total_vertices: ordered.length,
        },
        geometry: {
          type: "Polygon",
          coordinates: [ringCoords],
        },
      },
      ...vertexFeatures,
    ],
  };

  return JSON.stringify(collection, null, 2);
}
