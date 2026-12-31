import type { CoordPoint } from "@/store/types";
import { normalizePolygon } from "@/lib/geo/normalize-polygon";
import { utmToLatLonSirgas, type BrazilUtmZone } from "@/lib/geo/utm-to-latlon";
import { formatXY, formatZ } from "@/lib/geo/format";

export function buildPolygonKml(
  points: CoordPoint[],
  zone: BrazilUtmZone = "22S"
): string {
  const ordered = normalizePolygon(points);
  if (ordered.length < 3) return "";
  const closed = [...ordered, ordered[0]];
  const coords = closed
    .map((pt) => {
      const { lat, lon } = utmToLatLonSirgas(pt.x, pt.y, zone);
      return `${lon.toFixed(8)},${lat.toFixed(8)},${formatZ(pt.z)}`;
    })
    .join(" ");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<kml xmlns="http://opengis.net">',
    "  <Document>",
    `    <name>MapeagroTools SIRGAS 2000 ${zone}</name>`,
    "    <Placemark>",
    `      <description>Inicio: ${ordered[0].code} (${formatXY(ordered[0].x)}, ${formatXY(ordered[0].y)}, ${formatZ(ordered[0].z)})</description>`,
    `      <Polygon><outerBoundaryIs><LinearRing><coordinates>${coords}</coordinates></LinearRing></outerBoundaryIs></Polygon>`,
    "    </Placemark>",
    "  </Document>",
    "</kml>",
  ].join("\r\n");
}

export function buildSigRiDecimalPolygon(
  points: CoordPoint[],
  zone: BrazilUtmZone = "22S"
): string {
  const ordered = normalizePolygon(points);
  if (ordered.length < 3) return "";
  const closed = [...ordered, ordered[0]];
  return closed
    .map((pt) => {
      const { lat, lon } = utmToLatLonSirgas(pt.x, pt.y, zone);
      return `${lat.toFixed(8)}, ${lon.toFixed(8)}`;
    })
    .join("\r\n");
}


