import type { CoordPoint } from "@/store/types";
import { normalizePolygon } from "@/lib/geo/normalize-polygon";
import { formatXY, formatZ } from "@/lib/geo/format";

export function buildVerticesDelimited(
  points: CoordPoint[],
  separator: ";" | "," | "\t" = ";"
): string {
  const ordered = normalizePolygon(points);
  const header = ["ORDEM", "CODIGO", "X_E", "Y_N", "Z_H", "METODO", "CONFRONTANTE"].join(separator);
  const lines = ordered.map((pt, i) =>
    [
      i + 1,
      pt.code,
      formatXY(pt.x),
      formatXY(pt.y),
      formatZ(pt.z),
      pt.method ?? "",
      pt.confrontante ?? "",
    ].join(separator)
  );
  return [header, ...lines].join("\r\n");
}

export function downloadTextFile(filename: string, content: string, mime = "text/plain;charset=utf-8") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
