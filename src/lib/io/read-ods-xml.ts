import type { CoordPoint } from "@/store/types";
import { normalizePolygon } from "@/lib/geo/normalize-polygon";

function decodeXml(text: string): string {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .trim();
}

function parseRowCells(rowXml: string): string[] {
  const cells: string[] = [];
  const cellRegex = /<table:table-cell\b([^>]*)>([\s\S]*?)<\/table:table-cell>|<table:table-cell\b([^>]*)\/>/gi;

  for (const m of rowXml.matchAll(cellRegex)) {
    const attrs = m[1] ?? m[3] ?? "";
    const body = m[2] ?? "";
    const repeatMatch = attrs.match(/table:number-columns-repeated=["'](\d+)["']/i);
    const repeat = Math.min(Number(repeatMatch?.[1] ?? 1), 32);

    const pMatches = Array.from(body.matchAll(/<text:p[^>]*>([\s\S]*?)<\/text:p>/gi));
    const val = pMatches
      .map((pm) => decodeXml(pm[1].replace(/<[^>]+>/g, "")))
      .join(" ")
      .trim();

    for (let i = 0; i < repeat; i++) cells.push(val);
  }
  return cells;
}

export function parseOdsXmlVertices(raw: string): CoordPoint[] {
  const rowRegex = /<table:table-row\b[^>]*>([\s\S]*?)<\/table:table-row>/gi;
  const collected: CoordPoint[] = [];

  for (const rm of raw.matchAll(rowRegex)) {
    const cols = parseRowCells(rm[1]);
    if (cols.length < 4 || !cols[0]) continue;

    const x = Number(cols[1].replace(",", "."));
    const y = Number(cols[2].replace(",", "."));
    const z = Number(cols[3].replace(",", "."));
    if (![x, y, z].every(Number.isFinite)) continue;

    collected.push({
      id: `ods-${collected.length + 1}`,
      code: cols[0],
      x: Number(x.toFixed(4)),
      y: Number(y.toFixed(4)),
      z: Number(z.toFixed(3)),
      method: cols[4] || undefined,
      confrontante: cols[5] || undefined,
    });
  }

  return normalizePolygon(collected);
}
