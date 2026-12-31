import type { CoordPoint } from "@/store/types";
import { normalizePolygon } from "@/lib/geo/normalize-polygon";
import { formatXY, formatZ } from "@/lib/geo/format";

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function strCell(value: string): string {
  const safe = escapeXml(value);
  return `<table:table-cell office:value-type="string"><text:p>${safe}</text:p></table:table-cell>`;
}

export function buildSigefPerimeterTableXml(
  points: CoordPoint[],
  sheetName = "perimetro_1",
  defaultLado = "1"
): string {
  const ordered = normalizePolygon(points);
  const header = [
    "Vértice",
    "X / E",
    "Y / N",
    "Z / Altitude",
    "Método",
    "Confrontante",
    "Lado",
  ]
    .map(strCell)
    .join("");

  const dataRows = ordered.map((pt) => {
    const cells = [
      pt.code,
      formatXY(pt.x),
      formatXY(pt.y),
      formatZ(pt.z),
      pt.method ?? "",
      pt.confrontante ?? "",
      defaultLado,
    ]
      .map(strCell)
      .join("");
    return `  <table:table-row>${cells}</table:table-row>`;
  });

  return [
    `<table:table table:name="${escapeXml(sheetName)}">`,
    `  <table:table-row>${header}</table:table-row>`,
    ...dataRows,
    `</table:table>`,
  ].join("\r\n");
}
