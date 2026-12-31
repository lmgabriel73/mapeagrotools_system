import type { CoordPoint } from "@/store/types";
import { normalizePolygon } from "@/lib/geo/normalize-polygon";
import { formatXY, formatZ } from "@/lib/geo/format";

export function buildPolygonDxf(points: CoordPoint[], layer = "PERIMETRO"): string {
  const ordered = normalizePolygon(points);
  if (ordered.length < 2) return "";

  const out: string[] = [
    "0", "SECTION",
    "2", "ENTITIES",
    "0", "POLYLINE",
    "8", layer,
    "66", "1",
    "70", "1",
  ];

  for (const pt of ordered) {
    out.push(
      "0", "VERTEX",
      "8", layer,
      "10", formatXY(pt.x),
      "20", formatXY(pt.y),
      "30", formatZ(pt.z)
    );
  }

  out.push("0", "SEQEND", "0", "ENDSEC", "0", "EOF");
  return out.join("\r\n");
}
